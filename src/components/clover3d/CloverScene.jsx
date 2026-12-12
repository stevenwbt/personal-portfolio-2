/* three.js objects (materials, uniforms, the renderer's canvas) are mutated
   in place every frame: that is R3F's model, and it keeps the animation out
   of React renders. */
/* oxlint-disable react/immutability */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, PerformanceMonitor } from '@react-three/drei'
import {
  BackSide,
  BoxGeometry,
  BufferGeometry,
  EdgesGeometry,
  Euler,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  Quaternion,
  REVISION,
  ShaderMaterial,
  Vector3,
} from 'three'
import { createCloverGeometry } from './cloverGeometry'
import { SETTINGS, announceFormed, cloverStore, takeNudge } from './store'
import { inspectStore, useInspectMode } from '../../inspect/store'

/*
  The metallic clover, as a real-time scene (lazy-loaded by MetallicClover).

  · Geometry: an inflated solid built from the traced outline
    (cloverGeometry.js), about 12.6k vertices and 25k triangles.
  · Surface: MeshPhysicalMaterial does the chrome (metalness, roughness,
    clearcoat, thin-film iridescence) lit by a studio environment of drei
    Lightformers, so the reflections are real reflections of a scene, not a
    painted gradient. Two small shader patches go in through onBeforeCompile,
    keeping all of three's PBR lighting:
      – vertex: the press dent, the squash and a faint breathing swell,
        driven by springs below;
      – fragment: chromatic dispersion, a spectral split of the reflection
        toward grazing angles that fades to a dark rim at the silhouette,
        as in the reference render.
  · Motion: everything per-frame lives in useFrame and refs, never React
    state. Drag rotates about the screen's axes (so it turns the way the hand
    moves, at any orientation) and the clover coasts to a stop on release.
  · Intro: on load the clover arrives as its construction study (the
    wireframe in its bounding box, as Inspect shows it) spinning about its
    upright axis. The spin eases down to its resting angle while the chrome
    forms over the mesh. Skipped under reduced motion.
*/

const DEG = Math.PI / 180
const MAX_DPR = 1.75

/* The intro, in seconds from the first finished frame. */
const INTRO = {
  spin: 3.6, // how long the spin takes to ease to rest
  turns: 2.25, // how far it spins in that time
  formFrom: 1.5, // chrome starts forming over the mesh…
  formTo: 3.6, // …and has fully replaced it
  reveal: 2.9, // the page fades in around it from here
}
const easeOutCubic = (x) => 1 - (1 - x) ** 3

/* Shared by both materials, so the wireframe deforms with the surface. */
const makeUniforms = () => ({
  uTime: { value: 0 },
  uPress: { value: new Vector3(0, 0, 10) },
  uPressDepth: { value: 0 },
  uPressRadius: { value: 0.45 },
  uSquash: { value: new Vector3(1, 1, 1) },
  uBreath: { value: 0 },
  uDispersion: { value: 0.6 },
})

const VERTEX_UNIFORMS = /* glsl */ `
uniform float uTime;
uniform vec3 uPress;
uniform float uPressDepth;
uniform float uPressRadius;
uniform vec3 uSquash;
uniform float uBreath;
`

const VERTEX_DEFORM = /* glsl */ `
#include <begin_vertex>
{
  vec3 pd = position - uPress;
  float pf = exp(-dot(pd, pd) / (uPressRadius * uPressRadius));
  transformed -= normal * pf * uPressDepth;
  transformed += normal * sin(uTime * 1.1 + position.x * 2.6 + position.y * 1.9) * uBreath;
  transformed *= uSquash;
}
`

/*
  Dispersion. normal and vViewPosition are both view space here, so their
  dot product is the facing ratio. Toward grazing angles the reflection is
  split into a spectral band (a cosine palette stepping through red, yellow,
  cyan, blue as the angle steepens), keeping the reflection's own brightness
  so it reads as refraction of the highlight rather than paint. At the very
  edge it falls to a dark rim, the outline the reference has.
*/
const FRAGMENT_DISPERSION = /* glsl */ `
{
  float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
  float rim = 1.0 - facing;
  float band = smoothstep(0.3, 0.62, rim) * (1.0 - smoothstep(0.78, 0.9, rim));
  vec3 spectrum = 0.5 + 0.5 * cos(6.2831853 * (rim * 3.2 + vec3(0.0, 0.33, 0.67)));
  float lum = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
  outgoingLight = mix(outgoingLight, spectrum * (0.25 + lum * 1.35), band * uDispersion);
  outgoingLight *= 1.0 - 0.8 * smoothstep(0.8, 0.95, rim) * min(1.0, uDispersion * 2.0 + 0.5);
}
#include <opaque_fragment>
`

const patchVertex = (shader, uniforms) => {
  Object.assign(shader.uniforms, uniforms)
  shader.vertexShader = VERTEX_UNIFORMS + shader.vertexShader.replace('#include <begin_vertex>', VERTEX_DEFORM)
}

function useMaterials(uniforms) {
  return useMemo(() => {
    const solid = new MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 1,
      roughness: 0.06,
      clearcoat: 0.5,
      clearcoatRoughness: 0.05,
      iridescence: 0.25,
      iridescenceIOR: 1.6,
      iridescenceThicknessMinimum: 140,
      iridescenceThicknessMaximum: 420,
      // Always blended, so fading into the wireframe never has to recompile.
      transparent: true,
    })
    solid.onBeforeCompile = (shader) => {
      patchVertex(shader, uniforms)
      shader.fragmentShader =
        'uniform float uDispersion;\n' +
        shader.fragmentShader.replace('#include <opaque_fragment>', FRAGMENT_DISPERSION)
    }
    solid.customProgramCacheKey = () => 'clover-chrome'

    const wire = new MeshBasicMaterial({
      color: '#111111',
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    wire.onBeforeCompile = (shader) => patchVertex(shader, uniforms)
    wire.customProgramCacheKey = () => 'clover-wire'
    return { solid, wire }
  }, [uniforms])
}

/* A damped spring, integrated per frame: underdamped, so a release overshoots
   a little and settles instead of snapping back. */
const step = (s, target, k, c, dt) => {
  const a = -k * (s.x - target) - c * s.v
  s.v += a * dt
  s.x += s.v * dt
}

const qa = new Quaternion()
const qb = new Quaternion()
const AXIS_X = new Vector3(1, 0, 0)
const AXIS_Y = new Vector3(0, 1, 0)
const euler = new Euler()
const tmp = new Vector3()

/* Turn q about the screen's (world) axes: drag right turns it right, drag up
   tips it back, whatever its current orientation. */
const turn = (q, yaw, pitch) => {
  qa.setFromAxisAngle(AXIS_Y, yaw)
  qb.setFromAxisAngle(AXIS_X, pitch)
  q.premultiply(qa).premultiply(qb)
}

/*
  Inspect's overlays in 3D, measured from the geometry: its bounding box
  (lime, the selection colour) and the object's centre axes (grey). Drawn
  over the surface (no depth test) so they read as guides, not parts.
*/
const AXIS = 1.3
function useHelpers(geometry) {
  return useMemo(() => {
    geometry.computeBoundingBox()
    const box = geometry.boundingBox
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    const cube = new BoxGeometry(size.x, size.y, size.z)
    const edges = new EdgesGeometry(cube)
    cube.dispose()
    const boxMat = new LineBasicMaterial({ color: '#77cf10', transparent: true, opacity: 0, depthTest: false })
    const axesGeo = new BufferGeometry()
    axesGeo.setAttribute(
      'position',
      new Float32BufferAttribute([-AXIS, 0, 0, AXIS, 0, 0, 0, -AXIS, 0, 0, AXIS, 0, 0, 0, -0.8, 0, 0, 0.8], 3),
    )
    const axesMat = new LineBasicMaterial({ color: '#8a8a8a', transparent: true, opacity: 0, depthTest: false })

    const group = new Group()
    group.visible = false
    const boxLines = new LineSegments(edges, boxMat)
    boxLines.position.copy(center)
    group.add(boxLines, new LineSegments(axesGeo, axesMat))
    group.traverse((o) => {
      o.renderOrder = 10
      o.raycast = () => null
    })
    return {
      group,
      boxMat,
      axesMat,
      size,
      center,
      dispose() {
        edges.dispose()
        axesGeo.dispose()
        boxMat.dispose()
        axesMat.dispose()
      },
    }
  }, [geometry])
}

const LABEL = 'pointer-events-none font-mono text-[10px] leading-none whitespace-nowrap select-none inspect-fade'

/* The annotations: the object's name and its measured size on the box,
   and the axis names at their ends. Real DOM text, pinned to 3D points. */
function Annotations({ helpers: { size, center } }) {
  const top = center.y + size.y / 2
  const front = center.z + size.z / 2
  const label = (position, text, className = 'text-[#8a8a8a]') => (
    <Html position={position} center pointerEvents="none" zIndexRange={[5, 0]}>
      <span className={`${LABEL} ${className}`}>{text}</span>
    </Html>
  )
  return (
    <>
      {label(
        [center.x - size.x / 2, top + 0.1, front],
        'Clover',
        'rounded-[3px] bg-[#77cf10] px-[5px] py-[3px] text-black',
      )}
      {label(
        [center.x + size.x / 2, top + 0.1, front],
        `${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)}`,
        'text-[#5a5a5a] tabular-nums',
      )}
      {label([AXIS + 0.1, 0, 0], 'X')}
      {label([0, AXIS + 0.1, 0], 'Y')}
      {label([0, 0, 0.92], 'Z')}
    </>
  )
}

function Clover({ still }) {
  const geometry = useMemo(() => createCloverGeometry(), [])
  const uniforms = useMemo(() => makeUniforms(), [])
  const { solid, wire } = useMaterials(uniforms)
  const helpers = useHelpers(geometry)
  const { scene, gl } = useThree()
  const inspecting = useInspectMode() === 'inspect'

  const spin = useRef(null) // the intro's spin, outermost (about the screen's upright)
  const outer = useRef(null) // the user's rotation
  const inner = useRef(null) // idle drift, layered on top
  const solidMesh = useRef(null)
  const wireMesh = useRef(null)
  const light = useRef(null)

  const q = useRef(
    new Quaternion().setFromEuler(
      new Euler(SETTINGS.rotation.x * DEG, SETTINGS.rotation.y * DEG, SETTINGS.rotation.z * DEG, 'XYZ'),
    ),
  )
  const omega = useRef({ yaw: 0, pitch: 0 }) // rad/s
  const drag = useRef(null)
  const motion = useRef({
    press: { x: 0, v: 0 },
    squash: { x: 0, v: 0 },
    pressTarget: 0,
    squashTarget: 0,
    idle: 1,
    wire: 0,
    cursor: { x: 0, y: 0 },
    look: { x: 0, y: 0 },
    lastWrite: 0,
    introStart: null,
  })

  /*
    The look is fixed, so it's set once here rather than every frame, and
    then published for Inspect read back from the objects themselves: what the
    panel shows is what the renderer is using.
  */
  useEffect(() => {
    solid.metalness = SETTINGS.metalness
    solid.roughness = SETTINGS.roughness
    solid.clearcoatRoughness = Math.max(0.03, SETTINGS.roughness * 0.8)
    solid.iridescence = 0.42 * SETTINGS.dispersion
    uniforms.uDispersion.value = SETTINGS.dispersion
    scene.environmentIntensity = SETTINGS.envIntensity
    cloverStore.set({
      info: {
        name: solidMesh.current.name,
        renderer: `${gl.capabilities.isWebGL2 ? 'WebGL 2' : 'WebGL'} · r${REVISION}`,
        geometry: geometry.type,
        material: solid.type,
        vertices: geometry.attributes.position.count,
        triangles: geometry.index.count / 3,
        metalness: solid.metalness,
        roughness: solid.roughness,
        envIntensity: scene.environmentIntensity,
      },
    })
    return () => {
      geometry.dispose()
      solid.dispose()
      wire.dispose()
      helpers.dispose()
    }
  }, [geometry, solid, wire, helpers, uniforms, scene, gl])

  // The cursor anywhere on the page steers the light and the reflections,
  // relative to the clover's own box.
  useEffect(() => {
    const el = gl.domElement
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const c = motion.current.cursor
      c.x = MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -2, 2)
      c.y = MathUtils.clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -2, 2)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [gl])

  // Drag: started on the mesh (a real raycast hit), followed on the window so
  // it survives leaving the canvas.
  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.stopPropagation()
    const m = motion.current
    uniforms.uPress.value.copy(e.object.worldToLocal(tmp.copy(e.point)))
    m.pressTarget = 0.09
    omega.current.yaw = omega.current.pitch = 0
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }
    gl.domElement.style.cursor = 'grabbing'

    const onMove = (ev) => {
      const d = drag.current
      if (!d) return
      const now = performance.now()
      const dt = Math.max(1, now - d.t) / 1000
      const dx = ev.clientX - d.x
      const dy = ev.clientY - d.y
      const yaw = dx * 0.0085
      const pitch = dy * 0.0085
      turn(q.current, yaw, pitch)
      // Velocity, smoothed, for the throw.
      omega.current.yaw = MathUtils.lerp(omega.current.yaw, yaw / dt, 0.5)
      omega.current.pitch = MathUtils.lerp(omega.current.pitch, pitch / dt, 0.5)
      // Faster drags pull the clover flatter.
      m.squashTarget = Math.min(0.07, Math.hypot(dx, dy) / dt / 9000)
      d.moved += Math.abs(dx) + Math.abs(dy)
      d.x = ev.clientX
      d.y = ev.clientY
      d.t = now
    }
    const onUp = () => {
      const d = drag.current
      drag.current = null
      m.pressTarget = 0
      m.squashTarget = 0
      // A still release lets go of the throw; a tap gives a little jiggle.
      if (d && performance.now() - d.t > 80) omega.current.yaw = omega.current.pitch = 0
      if (d && d.moved < 4) m.squash.v += 1.4
      gl.domElement.style.cursor = 'grab'
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const t = state.clock.elapsedTime
    const m = motion.current
    const w = omega.current
    const dragging = !!drag.current

    // Keyboard nudges from the wrapper.
    const n = takeNudge()
    if (n) {
      w.yaw += n.yaw
      w.pitch += n.pitch
    }

    // Inertia: coast, then stop. No perpetual spin.
    if (!dragging && (Math.abs(w.yaw) > 1e-4 || Math.abs(w.pitch) > 1e-4)) {
      turn(q.current, w.yaw * dt, w.pitch * dt)
      const decay = Math.exp(-2.4 * dt)
      w.yaw *= decay
      w.pitch *= decay
    }
    outer.current.quaternion.copy(q.current)

    // Report the orientation to the inspector while it changes, ~30 times a second.
    const turning = dragging || Math.abs(w.yaw) > 1e-4 || Math.abs(w.pitch) > 1e-4
    if (turning && t - m.lastWrite > 1 / 30) {
      m.lastWrite = t
      euler.setFromQuaternion(q.current, 'XYZ')
      cloverStore.set({ rotation: { x: euler.x / DEG, y: euler.y / DEG, z: euler.z / DEG } })
    }

    // Springs: the dent under the pointer, and the squash.
    step(m.press, m.pressTarget, 220, 13, dt)
    step(m.squash, m.squashTarget, 160, 7, dt)
    uniforms.uPressDepth.value = m.press.x
    const sq = m.squash.x
    uniforms.uSquash.value.set(1 + sq, 1 + sq, 1 - 1.8 * sq)

    // Idle drift: a slow sway and bob, never a spin. Off while held, and
    // under reduced motion.
    m.idle = MathUtils.damp(m.idle, dragging || still ? 0 : 1, 2, dt)
    inner.current.rotation.set(
      Math.sin(t * 0.5) * 0.05 * m.idle,
      Math.sin(t * 0.37 + 1) * 0.07 * m.idle,
      Math.sin(t * 0.29 + 2) * 0.02 * m.idle,
    )
    inner.current.position.y = Math.sin(t * 0.8) * 0.03 * m.idle
    uniforms.uBreath.value = 0.0045 * m.idle
    uniforms.uTime.value = t

    // Light: its set position, swung by the cursor.
    const L = SETTINGS.light
    m.look.x = MathUtils.damp(m.look.x, m.cursor.x, 4, dt)
    m.look.y = MathUtils.damp(m.look.y, m.cursor.y, 4, dt)
    light.current.position.set(L.x + m.look.x * 2.2, L.y + m.look.y * 1.6, L.z)
    // And the studio turns a little with it, so the reflections slide.
    scene.environmentRotation.set(-m.look.y * 0.16, m.look.x * 0.42, 0)

    // The intro: a spin easing to rest, and how much is still wireframe
    // (1 = all mesh, 0 = all chrome). Its clock starts on the first frame.
    if (m.introStart === null) m.introStart = t
    const it = still ? Infinity : t - m.introStart
    const spinLeft = 1 - easeOutCubic(Math.min(1, it / INTRO.spin))
    spin.current.rotation.y = -spinLeft * INTRO.turns * Math.PI * 2
    spin.current.scale.setScalar(1 - 0.08 * spinLeft)
    const introWire = 1 - MathUtils.smoothstep(it, INTRO.formFrom, INTRO.formTo)
    if (it >= INTRO.reveal) announceFormed()

    // Inspect: chrome ↔ the actual wireframe, with bounds and axes, as a
    // ~250ms cross-fade. The intro uses the same cross-fade, slowed down.
    m.wire = MathUtils.damp(m.wire, inspectStore.get() === 'inspect' ? 1 : 0, 12, dt)
    const mix = Math.max(m.wire, introWire)
    solid.opacity = 1 - 0.95 * mix
    // The chrome's spectral edge arrives last, as the surface finishes forming.
    uniforms.uDispersion.value = SETTINGS.dispersion * (1 - introWire)
    wire.opacity = 0.5 * mix
    helpers.boxMat.opacity = 0.9 * mix
    helpers.axesMat.opacity = 0.6 * mix
    solidMesh.current.visible = solid.opacity > 0.001
    wireMesh.current.visible = wire.opacity > 0.001
    helpers.group.visible = mix > 0.001
  })

  return (
    <>
      <directionalLight ref={light} intensity={1.6} />
      <group ref={spin}>
      <group ref={outer}>
        <group ref={inner}>
          <mesh
            ref={solidMesh}
            name="Clover"
            geometry={geometry}
            material={solid}
            // The shader moves vertices; keep it from being culled on stale bounds.
            frustumCulled={false}
            onPointerDown={onPointerDown}
            onPointerOver={() => !drag.current && (gl.domElement.style.cursor = 'grab')}
            onPointerOut={() => !drag.current && (gl.domElement.style.cursor = '')}
          />
          <mesh ref={wireMesh} geometry={geometry} material={wire} frustumCulled={false} raycast={() => null} />
          <primitive object={helpers.group} />
          {inspecting && <Annotations helpers={helpers} />}
        </group>
      </group>
      </group>
    </>
  )
}

/*
  The studio, after the reference. Its walls are one smooth gradient, slate
  up and to the right fading to white down and to the left: a gradient, not
  panels, so the dark sweeps across the body without hard edges. A broad soft
  box low left lifts the white faces and one small hot ring makes the
  specular dot. Baked once (frames={1}); the cursor then turns the baked
  studio rather than rebaking it.
*/
const SKY_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`
const SKY_FRAGMENT = /* glsl */ `
varying vec3 vDir;
void main() {
  float t = dot(normalize(vDir), normalize(vec3(0.6, 0.7, -0.15)));
  vec3 slate = vec3(0.045, 0.06, 0.085);
  vec3 white = vec3(1.25);
  gl_FragColor = vec4(mix(white, slate, smoothstep(-0.45, 0.75, t)), 1.0);
}
`

function Studio() {
  const sky = useMemo(
    () => new ShaderMaterial({ vertexShader: SKY_VERTEX, fragmentShader: SKY_FRAGMENT, side: BackSide, depthWrite: false }),
    [],
  )
  useEffect(() => () => sky.dispose(), [sky])
  return (
    <Environment resolution={256} frames={1} environmentIntensity={SETTINGS.envIntensity}>
      <mesh scale={30} material={sky}>
        <sphereGeometry args={[1, 48, 24]} />
      </mesh>
      <Lightformer form="rect" intensity={2.2} position={[-4, -3, 5]} scale={[9, 7, 1]} />
      <Lightformer form="ring" intensity={6} position={[0.8, 0.4, 6]} scale={0.45} />
    </Environment>
  )
}

/* Tells the wrapper once the studio is baked and a couple of frames are up,
   so the still image can fade out under a finished render. */
function Ready({ onReady }) {
  const frames = useRef(0)
  useFrame(() => {
    frames.current++
    if (frames.current === 3) onReady?.()
  })
  return null
}

export default function CloverScene({ active, still, onReady }) {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, MAX_DPR))
  return (
    <Canvas
      dpr={dpr}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 6], fov: 30, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      // Vertical swipes still scroll the page on touch; horizontal ones turn it.
      style={{ touchAction: 'pan-y' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, MAX_DPR))}
      />
      <Studio />
      <Clover still={still} />
      <Ready onReady={onReady} />
    </Canvas>
  )
}
