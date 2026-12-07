import { useEffect, useRef } from 'react'

/*
  A grey dithered picture that the pointer paints colour into.

  The colour version sits on a canvas over the grey <img>, and only shows where
  the pointer has been. Each dab of the trail fades over FADE_MS, so the
  picture is never coloured in wholesale: you leave a stroke, and it dries
  back to grey behind you.

  Kept dithered all the way: the trail isn't a soft alpha blend (which would
  smear the two dot patterns together). Each frame the brush strength is
  thresholded against a Bayer matrix, so every pixel is either fully colour or
  fully grey, and a fading stroke thins out dot by dot.

  Everything runs at the art's native 489×359 and is scaled up pixelated,
  matching the grey image. The loop only runs while a trail exists.
*/

const FADE_MS = 2000
// Brush radius and dab spacing, in image pixels (the art is 489 wide).
const RADIUS = 50
const SPACING = 9
// Oldest dabs drop first past this, so a long scribble can't stall the frame.
const MAX_DABS = 700

// 4×4 Bayer thresholds, normalised to (0, 1).
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

export default function DitherReveal({ grey, color, width, height, alt, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    // The brush is drawn here as soft alpha, then read back and dithered.
    const mask = document.createElement('canvas')
    mask.width = width
    mask.height = height
    const maskCtx = mask.getContext('2d', { willReadFrequently: true })

    let colorPixels = null
    const out = ctx.createImageData(width, height)
    const dabs = [] // { x, y, t }
    let last = null
    let raf = 0

    const img = new Image()
    img.src = color
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = width
      c.height = height
      const cc = c.getContext('2d')
      cc.drawImage(img, 0, 0, width, height)
      colorPixels = cc.getImageData(0, 0, width, height).data
    }

    const frame = () => {
      const now = performance.now()
      while (dabs.length && now - dabs[0].t > FADE_MS) dabs.shift()

      maskCtx.clearRect(0, 0, width, height)
      for (const d of dabs) {
        // Ease out, so a stroke holds a moment before it starts to thin.
        const life = 1 - (now - d.t) / FADE_MS
        const a = life * life * (3 - 2 * life)
        const g = maskCtx.createRadialGradient(d.x, d.y, 0, d.x, d.y, RADIUS)
        g.addColorStop(0, `rgba(0,0,0,${a})`)
        g.addColorStop(0.6, `rgba(0,0,0,${a * 0.8})`)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        maskCtx.fillStyle = g
        maskCtx.fillRect(d.x - RADIUS, d.y - RADIUS, RADIUS * 2, RADIUS * 2)
      }

      const m = maskCtx.getImageData(0, 0, width, height).data
      const o = out.data
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4
          const on = m[i + 3] / 255 > BAYER[((y & 3) << 2) | (x & 3)]
          o[i] = colorPixels[i]
          o[i + 1] = colorPixels[i + 1]
          o[i + 2] = colorPixels[i + 2]
          o[i + 3] = on ? colorPixels[i + 3] : 0
        }
      }
      ctx.putImageData(out, 0, 0)

      raf = dabs.length ? requestAnimationFrame(frame) : 0
      if (!raf) ctx.clearRect(0, 0, width, height)
    }

    // Pointer position in image pixels. The box may be scaled (layout, and the
    // hero's scroll parallax), which getBoundingClientRect already accounts for.
    const toImage = (e) => {
      const r = canvas.getBoundingClientRect()
      return {
        x: ((e.clientX - r.left) / r.width) * width,
        y: ((e.clientY - r.top) / r.height) * height,
      }
    }

    const onMove = (e) => {
      if (!colorPixels) return
      const p = toImage(e)
      const t = performance.now()
      // Fill the gap since the last event, so a quick flick is a stroke
      // rather than a row of separate dots.
      if (last) {
        const dist = Math.hypot(p.x - last.x, p.y - last.y)
        const steps = Math.min(Math.floor(dist / SPACING), 60)
        for (let s = 1; s < steps; s++) {
          dabs.push({ x: last.x + ((p.x - last.x) * s) / steps, y: last.y + ((p.y - last.y) * s) / steps, t })
        }
      }
      dabs.push({ ...p, t })
      if (dabs.length > MAX_DABS) dabs.splice(0, dabs.length - MAX_DABS)
      last = p
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const onLeave = () => {
      last = null
    }

    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [color, width, height])

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <img
        src={grey}
        alt={alt}
        width={width}
        height={height}
        className="block size-full object-cover [image-rendering:pixelated]"
      />
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        aria-hidden="true"
        className="absolute inset-0 size-full [image-rendering:pixelated]"
      />
    </div>
  )
}
