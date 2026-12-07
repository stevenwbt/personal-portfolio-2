import { useEffect, useMemo, useRef } from 'react'

/*
  Photos dropped behind the cursor, fading as it moves on.

  Shared by the About section's TrailBox and the new homepage hero. It draws
  into its own absolutely positioned layer (pointer-events off, so whatever is
  underneath still gets hovered) and listens on `targetRef`, the area the
  trail should respond to.

  A fixed pool of <img>, cycled rather than mounted and unmounted: the photos
  repeated (at least three times, and enough to hold twice the tail), so by the
  time a slot comes round again it has long since faded. Positions are written straight to the elements; nothing goes through
  React state, so a sweep costs a handful of style writes, not a render per
  photo.

  - `gap`: the cursor must cross 1/gap of the viewport width before the next
    photo drops. Higher is denser.
  - `tail`: how many stay up behind the cursor before the oldest is taken down.
  - `life`: ms before a photo fades on its own.
  - `enabled(event)`: optional check run on every move; return false to skip.
  - `sizeClass`: the photos' width; they're 3:4.
*/
export default function ImageTrail({
  targetRef,
  photos,
  gap = 40,
  tail = 9,
  life = 1000,
  enabled,
  sizeClass = 'w-[clamp(120px,13vw,180px)]',
  className = '',
}) {
  const layerRef = useRef(null)
  const imgRefs = useRef([])
  const pool = useMemo(() => {
    const repeat = Math.max(3, Math.ceil((tail * 2) / photos.length))
    return Array.from({ length: repeat }, () => photos).flat()
  }, [photos, tail])

  useEffect(() => {
    const target = targetRef.current
    const layer = layerRef.current
    if (!target || !layer) return

    const timers = []
    let index = 0
    let last = { x: -1e4, y: -1e4 }

    const drop = (e) => {
      if (enabled && !enabled(e)) return
      const { clientX: x, clientY: y } = e
      if (Math.hypot(x - last.x, y - last.y) < window.innerWidth / gap) return
      last = { x, y }

      const n = pool.length
      const slot = index % n
      const lead = imgRefs.current[slot]
      // Proper modulo: the raw `index - tail` is negative on the first few
      // moves, and a negative index would take the tail off the wrong slot.
      const old = imgRefs.current[(((index - tail) % n) + n) % n]

      if (lead) {
        const r = layer.getBoundingClientRect()
        lead.style.left = `${x - r.left}px`
        lead.style.top = `${y - r.top}px`
        lead.style.zIndex = `${slot + 1}`
        lead.dataset.status = 'active'
        // Reusing a slot restarts its clock; the old timer would cut it short.
        clearTimeout(timers[slot])
        timers[slot] = setTimeout(() => {
          lead.dataset.status = 'inactive'
        }, life)
      }
      if (old && old !== lead) old.dataset.status = 'inactive'
      index += 1
    }

    const onMouse = (e) => drop(e)
    const onTouch = (e) => e.touches[0] && drop(e.touches[0])
    target.addEventListener('mousemove', onMouse)
    target.addEventListener('touchmove', onTouch, { passive: true })
    return () => {
      target.removeEventListener('mousemove', onMouse)
      target.removeEventListener('touchmove', onTouch)
      timers.forEach((t) => clearTimeout(t))
    }
  }, [targetRef, pool, gap, tail, life, enabled])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {pool.map((photo, i) => (
        <img
          key={`${photo.src}-${i}`}
          ref={(el) => {
            imgRefs.current[i] = el
          }}
          src={photo.src}
          alt=""
          data-status="inactive"
          loading="lazy"
          decoding="async"
          className={`absolute ${sizeClass} -translate-x-1/2 -translate-y-1/2 scale-0 rounded-sm object-cover opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] data-[status=active]:scale-100 data-[status=active]:opacity-100`}
          style={{ aspectRatio: '3 / 4' }}
        />
      ))}
    </div>
  )
}
