import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/*
  Small squares dropped behind the cursor, in the site's colours.

  Only `count` are ever on screen: a fixed pool, cycled, so each new square
  takes the place of the oldest, which shrinks away as it goes. A square that
  is left alone also fades on its own after `life` ms. The colours run in
  order, so the trail reads as a little sequence rather than confetti. The
  default `gap` is under the square's `size`, so they overlap into a chain,
  each new one laid over the last.

  It draws into its own absolutely positioned layer (pointer-events off) and
  listens on `targetRef`. `enabled(event)` can veto a move (the homepage uses
  it to keep the trail off the project sheet). Pointer devices only, and not
  under reduced motion.
*/

const TRAIL_COLORS = ['#c0ff00', '#77cf10', '#9a9a9a', '#1a1a1a', '#ff8fb1']

export default function SquareTrail({
  targetRef,
  count = 3,
  gap = 6,
  size = 10,
  life = 900,
  colors = TRAIL_COLORS,
  enabled,
  className = '',
}) {
  const layerRef = useRef(null)

  useEffect(() => {
    const target = targetRef.current
    const layer = layerRef.current
    if (!target || !layer) return
    if (!window.matchMedia('(hover: hover)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const squares = Array.from({ length: count }, () => {
      const s = document.createElement('span')
      Object.assign(s.style, {
        position: 'absolute',
        left: '0px',
        top: '0px',
        width: `${size}px`,
        height: `${size}px`,
      })
      layer.appendChild(s)
      gsap.set(s, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 })
      return s
    })
    const timers = []
    let index = 0
    let color = 0
    let last = { x: -1e4, y: -1e4 }

    const out = (s) => gsap.to(s, { scale: 0, autoAlpha: 0, duration: 0.3, ease: 'power2.in' })

    const onMove = (e) => {
      if (enabled && !enabled(e)) return
      const { clientX: x, clientY: y } = e
      if (Math.hypot(x - last.x, y - last.y) < gap) return
      last = { x, y }

      const slot = index % count
      const s = squares[slot]
      const r = layer.getBoundingClientRect()
      s.style.background = colors[color % colors.length]
      // The newest always lands on top of the two before it.
      s.style.zIndex = String(index + 1)
      gsap.killTweensOf(s)
      gsap.set(s, { x: x - r.left, y: y - r.top })
      gsap.fromTo(s, { scale: 0, autoAlpha: 1 }, { scale: 1, duration: 0.25, ease: 'back.out(3)' })
      clearTimeout(timers[slot])
      timers[slot] = setTimeout(() => out(s), life)

      index += 1
      color += 1
    }

    target.addEventListener('mousemove', onMove)
    return () => {
      target.removeEventListener('mousemove', onMove)
      timers.forEach((t) => clearTimeout(t))
      squares.forEach((s) => {
        gsap.killTweensOf(s)
        s.remove()
      })
    }
  }, [targetRef, count, gap, size, life, colors, enabled])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  )
}
