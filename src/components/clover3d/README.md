# Metallic clover

The landing page's centrepiece (`/`, `src/pages/HomeLanding.jsx`). It is a real
three.js object, not a gradient laid over an SVG or a rotated image.

| File | What it does |
| --- | --- |
| `cloverProfile.js` | Holds the silhouette as 360 radii, traced from `assets/canvas/chrome-clover.png`. |
| `cloverGeometry.js` | Builds the inflated, closed `BufferGeometry` from that outline: 12,642 vertices and 25,280 triangles. |
| `CloverScene.jsx` | The React Three Fiber scene: material, studio, interaction and springs. It is lazy-loaded. |
| `MetallicClover.jsx` | The wrapper: still image fallback, lazy load, pause when off screen, keyboard turning. |
| `store.js` | Fixed settings, plus the live facts the scene publishes for Inspect (`src/inspect`). |

Stack: three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7.

## Agent skills consulted

I read the docs below and followed their guidance. I didn't install any of
them into `.claude/skills`, because that means running third-party code from
the web, so they were used as reference only.

- **CloudAI-X/threejs-skills**: https://github.com/CloudAI-X/threejs-skills
  - `threejs-react-three-fiber` (scene architecture, useFrame, events): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-react-three-fiber/SKILL.md
  - `threejs-geometry` (custom BufferGeometry, normals, bounds): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-geometry/SKILL.md
  - `threejs-materials` (MeshPhysicalMaterial, iridescence, environment intensity): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-materials/SKILL.md
  - `threejs-lighting` (Environment, Lightformer): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-lighting/SKILL.md
  - `threejs-shaders` (onBeforeCompile, view-space consistency): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-shaders/SKILL.md
  - `threejs-interaction` (raycasting, pointer capture): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-interaction/SKILL.md
  - `threejs-animation` (frame-rate-independent damping): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-animation/SKILL.md
  - `threejs-performance` (DPR caps, frameloop, culling with displacement): https://github.com/CloudAI-X/threejs-skills/blob/main/skills/threejs-performance/SKILL.md
- **emalorenzo/three-agent-skills**, `r3f-best-practices`: https://github.com/emalorenzo/three-agent-skills/blob/main/skills/r3f-best-practices/SKILL.md
- **EnzeD/r3f-skills**, `r3f-shaders`: https://github.com/EnzeD/r3f-skills/blob/main/skills/r3f-shaders/SKILL.md

None of these skills cover spring physics, so the springs are written by hand
(see below).

## Decisions

**Geometry.** The traced outline is star-shaped about its centre, so the solid
is built as a deformed sphere. Every latitude ring is the outline, scaled.

- The cross-section is a superellipse (n = 3.2), which gives full, rounded
  rims like a balloon rather than a lens edge.
- The lobes appear only near the rim. Toward the poles each ring relaxes to a
  circle, so the face is one smooth puff with no creases running in from the
  notches.
- The fold on the upper-left lobe is a groove pressed along a Bézier curve.
- The grid wraps in θ and closes on one vertex per pole, so
  `computeVertexNormals()` leaves no seams.

**Material.** `MeshPhysicalMaterial` handles the chrome (metalness, roughness,
clearcoat) and the thin-film iridescence. Custom GLSL is used only where the
standard material can't produce the look, injected through
`onBeforeCompile` so three's PBR lighting stays intact:

- **Vertex:** the press dent, the squash and a faint breathing swell. The
  wireframe material shares these uniforms, so it deforms with the surface.
- **Fragment:** chromatic dispersion. Toward grazing angles the reflection
  splits into a spectral band, then falls to the dark rim the reference has.
  Both vectors are in view space, as the shader skill warns.

**Studio.** A drei `<Environment>` is baked once (`frames={1}`) from two parts:

- A gradient sphere: slate up and to the right, fading to white down and to
  the left.
- One soft-box Lightformer and one hot ring for the specular dot.

My first try used rect panels. They reflected as hard-edged blots, which is
why I switched to the gradient. The cursor turns `scene.environmentRotation`
and swings the key light, so reflections slide without re-baking.

**Motion.** Everything per-frame lives in `useFrame` and refs, with no React
state per frame:

- Drag turns the clover about the screen's axes (quaternion premultiply), so
  it follows the hand at any orientation.
- On release, the throw decays exponentially and stops. Nothing spins forever.
- The dent and the squash are damped springs, integrated per frame and a
  little underdamped, so they wobble once and settle.
- Idle movement is a slow sway and bob. It fades out while the clover is held
  and under reduced motion.
- Chrome and wireframe cross-fade over about 250 ms when Inspect toggles.

**Inspect.** The clover's part of the site-wide Inspect tool (`src/inspect`).
In Inspect the surface cross-fades to its real wireframe, and lime bounds,
grey centre axes and DOM labels (name, measured size, axis names) appear in
3D. The panel is read-only:

- The scene publishes its renderer, geometry and material types, vertex and
  triangle counts, metalness, roughness and environment intensity, read
  back from the live objects once mounted.
- Rotation is written back about 30 times a second while it turns.
- Nothing on the page edits the object; the settings live in `store.js`.

**Performance and loading.**

- The still image paints first. three.js loads in its own chunk, only after
  the browser is idle, the clover is on screen and WebGL 2 is available.
- The still fades out under the third rendered frame.
- `frameloop` is `never` while the clover is off screen.
- DPR is capped at 1.75, and drei's `PerformanceMonitor` drops it to 1 on
  slow devices.
- If the scene fails to load or throws an error, the still image simply stays.
- The headline and the work grid never wait on WebGL.
