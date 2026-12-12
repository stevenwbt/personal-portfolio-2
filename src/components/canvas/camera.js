/*
  The canvas camera: one source of truth for where the wall is seen from.

  Two numbers describe it. The zoom is a CSS variable on the world
  (--zoom), which scales the world's own unit, so every object, caption
  and grid line scales together and stays laid out by the browser. The
  translation is the scroller's native scroll position, so trackpads,
  momentum and keyboard scrolling stay the browser's own. Everything else
  (ruler, minimap, overlays, the inspector) reads the camera's geometry
  from the world's real box rather than keeping its own copy, so none of
  them can drift out of step.

  Spaces:
    world   design units (u): the Figma frame's pixels, 0…right × 0…height.
            Object positions, sizes and measurements are always in these.
    screen  viewport pixels, as pointer events report them.

  Every change dispatches `canvas:camera` on window.
*/

export const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5]
const MIN = 0.1
const MAX = 2

const clamp = (v, a, b) => Math.min(Math.max(v, a), b)
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const lodFor = (z) => (z >= 0.9 ? 'detail' : z >= 0.45 ? 'explore' : 'overview')

export function createCamera({ scrollerRef, worldRef, mainRef, right, height }) {
  const scroller = () => scrollerRef.current
  const world = () => worldRef.current
  const main = () => mainRef.current
  let zoom = 1
  let raf = 0

  const emit = () => window.dispatchEvent(new CustomEvent('canvas:camera', { detail: zoom }))

  /* Screen pixels per world unit, right now. */
  const u = () => {
    const w = world()
    return w ? w.offsetWidth / right : 1
  }
  const rect = () => world().getBoundingClientRect()
  const toWorld = (sx, sy) => {
    const r = rect()
    const k = r.width / right
    return [(sx - r.left) / k, (sy - r.top) / k]
  }
  const toScreen = (wx, wy) => {
    const r = rect()
    const k = r.width / right
    return [r.left + wx * k, r.top + wy * k]
  }

  /* Set the zoom so that world point (wx, wy) lands on screen point
     (sx, sy). Synchronous: layout is read back at once. */
  const place = (z, wx, wy, sx, sy) => {
    const s = scroller()
    const w = world()
    if (!s || !w) return
    zoom = clamp(z, MIN, MAX)
    w.style.setProperty('--zoom', String(zoom))
    const m = main()
    if (m) m.dataset.lod = lodFor(zoom)
    const [x, y] = toScreen(wx, wy)
    s.scrollLeft += x - sx
    s.scrollTop += y - sy
    emit()
  }

  const view = () => {
    const s = scroller()
    return { w: s.clientWidth, h: s.clientHeight }
  }
  const centre = () => {
    const { w, h } = view()
    return [w / 2, h * 0.48]
  }

  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  /* Glide to a zoom, carrying world point (wx, wy) from wherever it is on
     screen to (sx, sy). The zoom moves geometrically, so each step feels
     the same size; a new move interrupts the last. */
  const glide = (z, wx, wy, sx, sy, ms = 260) => {
    stop()
    const z0 = zoom
    const z1 = clamp(z, MIN, MAX)
    const [x0, y0] = toScreen(wx, wy)
    if (reducedMotion() || ms === 0) return place(z1, wx, wy, sx, sy)
    const t0 = performance.now()
    const step = (now) => {
      const t = Math.min((now - t0) / ms, 1)
      const e = 1 - (1 - t) ** 3
      place(z0 * (z1 / z0) ** e, wx, wy, x0 + (sx - x0) * e, y0 + (sy - y0) * e)
      raf = t < 1 ? requestAnimationFrame(step) : 0
    }
    raf = requestAnimationFrame(step)
  }

  /* Zoom about a screen point, keeping what's under it under it. */
  const zoomAt = (z, sx, sy, ms) => {
    const [wx, wy] = toWorld(sx, sy)
    if (ms === undefined) {
      stop()
      place(z, wx, wy, sx, sy)
    } else glide(z, wx, wy, sx, sy, ms)
  }

  /* Bring a world box to the middle of the window, at zoom z (or the
     zoom it needs to sit comfortably there). */
  const frame = (box, z, ms) => {
    const { w, h } = view()
    const fit = Math.min((w * 0.62) / ((box.w * u()) / zoom), (h * 0.58) / ((box.h * u()) / zoom))
    const target = z ?? clamp(fit, 0.75, 1.25)
    const [sx, sy] = centre()
    glide(target, box.x + box.w / 2, box.y + box.h / 2, sx, sy, ms)
  }

  /* The whole collection in view, from its real bounds. */
  const fitZoom = (bounds) => {
    const { w, h } = view()
    const base = u() / zoom
    return clamp(Math.min((w - 120) / (bounds.w * base), (h - 220) / (bounds.h * base)), MIN, MAX)
  }
  const fit = (bounds, ms) => {
    const [sx, sy] = centre()
    glide(fitZoom(bounds), bounds.x + bounds.w / 2, bounds.y + bounds.h / 2, sx, sy, ms)
  }

  return {
    get zoom() {
      return zoom
    },
    right,
    height,
    u,
    rect,
    view,
    centre,
    toWorld,
    toScreen,
    zoomAt,
    frame,
    fit,
    fitZoom,
    stop,
  }
}
