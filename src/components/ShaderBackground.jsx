import { useEffect, useRef, useState } from 'react'

/*
  A slow WebGL wash behind the homepage hero: soft clover-green light drifting
  across white, leaning a little toward the pointer.

  The shader paints only translucent green (alpha at most `strength`), so
  the paper grain underneath shows through everywhere, green parts
  included.

  It behaves like a background should: half resolution (it's all soft
  gradients), the loop stops off screen and in a hidden tab, and under
  reduced motion one still frame is drawn. If WebGL is missing, the context
  is lost or the shader fails, the canvas just stays hidden (the page is
  plain paper) and the compile log goes to the console.
*/

const FRAGMENT = `
precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform vec3 u_green;
uniform float u_strength;

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  vec2 p = uv * 2.0 - 1.0;
  float aspect = u_resolution.x / u_resolution.y;
  p.x *= aspect;
  vec2 m = (u_pointer * 2.0 - 1.0) * vec2(aspect, 1.0);
  float t = u_time * 0.12;

  // Two slow, overlapping swells plus a faint pull toward the pointer.
  float wave = sin(p.x * 1.6 + t * 2.0 + sin(p.y * 2.2 - t * 1.3) * 0.9) * 0.5 + 0.5;
  float wave2 = sin(p.y * 1.4 - t * 1.6 + sin(p.x * 1.8 + t) * 0.7) * 0.5 + 0.5;
  float glow = 0.4 / (0.4 + dot(p - m, p - m) * 1.2);
  float band = smoothstep(0.25, 1.0, wave * 0.55 + wave2 * 0.35 + glow * 0.35 - uv.y * 0.25);

  gl_FragColor = vec4(u_green, band * u_strength);
}
`

const VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`

const hexToRgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export default function ShaderBackground({
  color = '#b5e640',
  strength = 0.14,
  resolution = 0.5,
  stillTime = 6,
  className = '',
  style,
  ...rest
}) {
  const canvasRef = useRef(null)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, alpha: true })
    if (!gl) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const compile = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('[ShaderBackground]', gl.getShaderInfoLog(shader))
        gl.deleteShader(shader)
        return null
      }
      return shader
    }
    const vertex = compile(gl.VERTEX_SHADER, VERTEX)
    const pixel = vertex && compile(gl.FRAGMENT_SHADER, FRAGMENT)
    if (!vertex || !pixel) return
    const program = gl.createProgram()
    gl.attachShader(program, vertex)
    gl.attachShader(program, pixel)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[ShaderBackground]', gl.getProgramInfoLog(program))
      return
    }
    gl.useProgram(program)

    // One triangle covering the viewport; the fragment shader does the rest.
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(program, 'u_time')
    const uResolution = gl.getUniformLocation(program, 'u_resolution')
    const uPointer = gl.getUniformLocation(program, 'u_pointer')
    gl.uniform3fv(gl.getUniformLocation(program, 'u_green'), hexToRgb(color))
    gl.uniform1f(gl.getUniformLocation(program, 'u_strength'), strength)

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let frame = 0
    let visible = true
    let elapsed = 0
    let last = 0
    let lost = false

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(2, window.devicePixelRatio || 1) * resolution
      canvas.width = Math.max(1, Math.round(rect.width * ratio))
      canvas.height = Math.max(1, Math.round(rect.height * ratio))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    const render = (time) => {
      if (lost) return
      gl.uniform1f(uTime, time)
      gl.uniform2f(uResolution, canvas.width, canvas.height)
      gl.uniform2f(uPointer, pointer.x, pointer.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const loop = (now) => {
      if (last) elapsed += Math.min(0.1, (now - last) / 1000)
      last = now
      pointer.x += (pointer.tx - pointer.x) * 0.03
      pointer.y += (pointer.ty - pointer.y) * 0.03
      render(elapsed)
      frame = requestAnimationFrame(loop)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      last = 0
    }
    const start = () => {
      stop()
      if (reduced) render(stillTime)
      else if (visible && !document.hidden) frame = requestAnimationFrame(loop)
    }

    resize()
    render(reduced ? stillTime : 0)
    setRunning(true)
    start()

    const resizeObserver = new ResizeObserver(() => {
      resize()
      render(reduced ? stillTime : elapsed)
    })
    resizeObserver.observe(canvas)

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) start()
      else stop()
    })
    io.observe(canvas)

    const onVisibility = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVisibility)

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
      pointer.ty = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height))
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onLost = (e) => {
      e.preventDefault()
      lost = true
      stop()
      setRunning(false)
    }
    canvas.addEventListener('webglcontextlost', onLost)

    return () => {
      stop()
      resizeObserver.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(pixel)
      gl.deleteBuffer(buffer)
    }
  }, [color, strength, resolution, stillTime])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={style}
      {...rest}
      className={`pointer-events-none block transition-opacity duration-[1200ms] ${running ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  )
}
