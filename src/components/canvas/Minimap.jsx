import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/*
  The ruler's expanded state: the whole wall in miniature.

  Nothing here is drawn by hand. It measures the real wall: every object
  marked [data-obj], and inside it the parts marked [data-shape] (a
  picture, or a line of text). Pictures become grey silhouettes at their
  true size and place; text becomes thin bars. It re-measures whenever an
  object moves or the camera zooms, so it is always the wall as it stands.

  Over them, an outlined rectangle is the window, taken from the camera:
  it shrinks as you zoom in and grows as you zoom out. Drag it (or press
  anywhere and drag) to pan; click bare map to go there; click a
  silhouette to bring its object to the middle. The selected object is
  drawn in ink.
*/

const measure = (world, objects) => {
  const wr = world.getBoundingClientRect()
  const k = 1 / wr.width // normalise: the map is independent of the zoom
  const items = []
  for (const o of objects) {
    const el = world.querySelector(`[data-obj="${CSS.escape(o.key)}"]`)
    if (!el) continue
    const shapes = el.querySelectorAll('[data-shape]')
    const parts = (shapes.length ? [...shapes] : [el]).map((s) => {
      const r = s.getBoundingClientRect()
      return {
        text: s.dataset.shape === 'text',
        x: (r.left - wr.left) * k,
        y: (r.top - wr.top) * k,
        w: r.width * k,
        h: r.height * k,
      }
    })
    items.push({
      key: o.key,
      label: o.tag ? `${o.tag} / ${o.name}` : o.name,
      parts,
    })
  }
  return { aspect: wr.height / wr.width, items }
}

export default function Minimap({ open, width, scrollerRef, worldRef, objects, onPick }) {
  const [map, setMap] = useState(null)
  const [selected, setSelected] = useState(null)
  const viewRef = useRef(null)
  const draggedRef = useRef(false)

  // Measure the real wall while open, and keep it current.
  useLayoutEffect(() => {
    if (!open) return
    const world = worldRef.current
    if (!world) return
    let raf = 0
    const update = () => {
      raf = 0
      setMap(measure(world, objects))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('resize', schedule)
    window.addEventListener('canvas:moved', schedule)
    window.addEventListener('canvas:camera', schedule)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('canvas:moved', schedule)
      window.removeEventListener('canvas:camera', schedule)
    }
  }, [open, worldRef, objects])

  useEffect(() => {
    const on = (e) => setSelected(e.detail)
    window.addEventListener('canvas:select', on)
    return () => window.removeEventListener('canvas:select', on)
  }, [])

  const height = map ? map.aspect * width : 0

  // The window's rectangle, from the camera, every frame it moves.
  useEffect(() => {
    if (!open || !map) return
    const scroller = scrollerRef.current
    const world = worldRef.current
    if (!scroller || !world) return
    let raf = 0
    const paint = () => {
      raf = 0
      const wr = world.getBoundingClientRect()
      const k = width / wr.width
      const x0 = Math.max(0, -wr.left * k)
      const y0 = Math.max(0, -wr.top * k)
      const x1 = Math.min(width, (scroller.clientWidth - wr.left) * k)
      const y1 = Math.min(height, (scroller.clientHeight - wr.top) * k)
      const v = viewRef.current
      if (!v) return
      v.style.transform = `translate(${x0}px, ${y0}px)`
      v.style.width = `${Math.max(x1 - x0, 4)}px`
      v.style.height = `${Math.max(y1 - y0, 4)}px`
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    scroller.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('canvas:camera', schedule)
    return () => {
      scroller.removeEventListener('scroll', schedule)
      window.removeEventListener('canvas:camera', schedule)
      cancelAnimationFrame(raf)
    }
  }, [open, map, width, height, scrollerRef, worldRef])

  /* Press and drag anywhere to pan. Pressed inside the window's rectangle,
     it is held where it was taken; pressed outside, the rectangle centres
     on the pointer first. A press that moves is a drag, and its click
     doesn't also pick the silhouette under it. */
  const onPointerDown = (e) => {
    if (e.button !== 0 || !map) return
    const scroller = scrollerRef.current
    const world = worldRef.current
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    const wr = world.getBoundingClientRect()
    const k = width / wr.width
    const vx = -wr.left * k
    const vy = -wr.top * k
    const vw = scroller.clientWidth * k
    const vh = scroller.clientHeight * k
    const ax = e.clientX - box.left
    const ay = e.clientY - box.top
    const inside = ax >= vx && ax <= vx + vw && ay >= vy && ay <= vy + vh
    const grab = inside ? [ax - vx, ay - vy] : [vw / 2, vh / 2]
    const start = [e.clientX, e.clientY]
    draggedRef.current = false

    // Put the window's top-left at map point (mx, my).
    const pan = (mx, my, behavior) => {
      const r = world.getBoundingClientRect()
      const kk = width / r.width
      scroller.scrollTo({
        left: scroller.scrollLeft + r.left + mx / kk,
        top: scroller.scrollTop + r.top + my / kk,
        behavior,
      })
    }
    const move = (ev) => {
      if (!draggedRef.current && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) < 3)
        return
      if (!draggedRef.current) {
        draggedRef.current = true
        el.dataset.panning = ''
      }
      pan(ev.clientX - box.left - grab[0], ev.clientY - box.top - grab[1], 'instant')
    }
    const up = () => {
      delete el.dataset.panning
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (!draggedRef.current && !e.target.closest('button'))
        pan(ax - vw / 2, ay - vh / 2, 'smooth')
    }
    e.preventDefault()
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  return (
    <div
      role="group"
      aria-label="Map of the canvas"
      className="group/map relative cursor-pointer touch-none select-none data-[panning]:cursor-grabbing"
      style={{ width, height }}
      onPointerDown={onPointerDown}
    >
      {map?.items.map((it) => {
        const on = it.key === selected
        return (
          <button
            key={it.key}
            type="button"
            tabIndex={open ? 0 : -1}
            aria-label={`Go to ${it.label}`}
            onClick={(e) => {
              if (draggedRef.current) {
                e.preventDefault()
                return
              }
              onPick(it.key)
            }}
            className="group/item absolute inset-0 cursor-pointer outline-none [pointer-events:none]"
          >
            {it.parts.map((p, i) => (
              <span
                key={i}
                className={`absolute [pointer-events:auto] transition-colors duration-150 ${
                  p.text
                    ? on
                      ? 'bg-[#111]'
                      : 'bg-[#cfcfcf] group-hover/item:bg-[#111] group-focus-visible/item:bg-[#111]'
                    : on
                      ? 'rounded-[1px] border border-[#111] bg-[#dcdcdc]'
                      : 'rounded-[1px] border border-[#d3d3d3] bg-[#efefef] group-hover/item:border-[#111] group-focus-visible/item:border-[#111]'
                }`}
                style={{
                  left: p.x * width,
                  top: (p.text ? p.y + p.h * 0.3 : p.y) * width,
                  width: Math.max(p.w * width, 2),
                  height: Math.max((p.text ? p.h * 0.4 : p.h) * width, p.text ? 1 : 2),
                }}
              />
            ))}
            <span
              className="pointer-events-none absolute bottom-[calc(100%+12px)] z-10 rounded-[4px] bg-[#111] px-[6px] py-[4px] font-mono text-[10px] leading-none whitespace-nowrap text-white uppercase opacity-0 transition-opacity duration-150 group-hover/item:opacity-100 group-focus-visible/item:opacity-100 motion-reduce:transition-none"
              style={{
                left: Math.min(it.parts[0].x * width, width - 8),
                translate: it.parts[0].x > 0.55 ? '-70% 0' : undefined,
              }}
            >
              {it.label}
            </span>
          </button>
        )
      })}

      {/* The window. */}
      <div
        ref={viewRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 rounded-[1px] border border-[#111] bg-[#111]/[0.04]"
      />
    </div>
  )
}
