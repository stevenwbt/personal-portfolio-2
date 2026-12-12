import { useEffect, useLayoutEffect, useRef, useState } from 'react'

/*
  The ruler: a measuring scale that is also the canvas's navigation.

  It knows nothing about frames or scroll containers itself. It reads a
  `source` (see useCanvasSource in HomeCanvas.jsx):

    read()            → { pos, max, stops }   current scroll, its maximum, and
                                              where each frame starts, all in
                                              the same scroll units
    scrollTo(pos, smooth)
    subscribe(fn)     → unsubscribe           fn runs on scroll and resize

  Major ticks are placed at each frame's real scroll position (stops / max),
  not at even intervals, so the ruler stays true if frames ever differ in
  width. Between two majors the segment is divided evenly: an intermediate
  tick at the half, minor ticks at every subdivision.

  The indicator follows the scroll every frame by writing a transform straight
  to the DOM; React only re-renders when the active frame changes or the ruler
  is resized.
*/

const H = 26 // drawing height: ticks stand on the baseline at y = H
const MAJOR = 14
const MID = 8
const MINOR = 4
const INDICATOR = 22

const nearest = (stops, pos) => {
  let best = 0
  for (let i = 1; i < stops.length; i++) {
    if (Math.abs(stops[i] - pos) < Math.abs(stops[best] - pos)) best = i
  }
  return best
}

/* Crisp 1px lines: centre each stroke on a half pixel. */
const crisp = (x) => Math.round(x) + 0.5

function tickPath(majors, width) {
  let d = ''
  majors.forEach((x, i) => {
    d += `M${crisp(x)} ${H - MAJOR}V${H}`
    const next = majors[i + 1]
    if (next === undefined) return
    const span = next - x
    // About 10px between minor ticks where there is room for it, fewer where not.
    const steps = span >= 120 ? 12 : span >= 80 ? 8 : span >= 40 ? 4 : 2
    for (let j = 1; j < steps; j++) {
      const t = x + (span * j) / steps
      d += `M${crisp(t)} ${H - (j === steps / 2 ? MID : MINOR)}V${H}`
    }
  })
  return { d, width }
}

export default function Ruler({ source, labels, className = '' }) {
  const trackRef = useRef(null)
  const indicatorRef = useRef(null)
  const passedRef = useRef(null)
  const [geom, setGeom] = useState({ width: 0, majors: [] })
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)
  const geomRef = useRef(geom)

  // Measure the track and place the majors from the source's real stops.
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const measure = () => {
      const width = track.clientWidth
      const { max, stops } = source.read()
      const majors = stops.map((s) => (max > 0 ? (s / max) * width : 0))
      const next = { width, majors }
      geomRef.current = next
      setGeom(next)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track)
    const off = source.subscribe(measure, 'resize')
    return () => {
      ro.disconnect()
      off()
    }
  }, [source])

  // Follow the scroll: indicator, the passed stretch of the scale, active frame.
  useEffect(() => {
    let raf = 0
    const paint = () => {
      raf = 0
      const { pos, max, stops, whole } = source.read()
      const { width } = geomRef.current
      const x = max > 0 ? (Math.min(Math.max(pos, 0), max) / max) * width : 0
      // With the whole wall in view there is no position to mark: the
      // needle steps aside and the full scale reads as seen.
      if (indicatorRef.current) {
        indicatorRef.current.style.transform = `translateX(${x}px)`
        indicatorRef.current.style.opacity = whole ? '0' : ''
      }
      if (passedRef.current) passedRef.current.style.clipPath = `inset(0 ${whole ? 0 : width - x}px 0 0)`
      const i = nearest(stops, pos)
      if (i !== activeRef.current) {
        activeRef.current = i
        setActive(i)
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint)
    }
    paint()
    const off = source.subscribe(schedule)
    return () => {
      off()
      cancelAnimationFrame(raf)
    }
  }, [source, geom])

  /* Scrubbing: press anywhere on the scale (or the indicator) and drag. The
     page follows the pointer one to one, with no smoothing in between. */
  const scrubTo = (clientX) => {
    const track = trackRef.current
    const { max } = source.read()
    const r = track.getBoundingClientRect()
    const t = Math.min(Math.max((clientX - r.left) / r.width, 0), 1)
    source.scrollTo(t * max, false)
  }
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest('button')) return
    e.preventDefault()
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    el.dataset.scrubbing = ''
    scrubTo(e.clientX)
    const move = (ev) => scrubTo(ev.clientX)
    const up = () => {
      delete el.dataset.scrubbing
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  const go = (i) => {
    const { stops } = source.read()
    const clamped = Math.min(Math.max(i, 0), stops.length - 1)
    source.scrollTo(stops[clamped], true)
  }

  // The indicator is a slider: arrows step a frame, Home and End jump.
  const onKeyDown = (e) => {
    const step = {
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: -1,
    }
    if (e.key in step) go(activeRef.current + step[e.key])
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(labels.length - 1)
    else return
    e.preventDefault()
  }

  const { width, majors } = geom
  const ticks = tickPath(majors, width)
  const num = (i) => String(i + 1).padStart(2, '0')

  return (
    <div className={`select-none ${className}`}>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        className="group/ruler relative h-[42px] cursor-ew-resize touch-none"
      >
        <svg
          aria-hidden="true"
          width={width}
          height={H}
          className="absolute top-0 left-0 overflow-visible"
          shapeRendering="crispEdges"
        >
          {/* Upcoming: the whole scale in a light grey. */}
          <path d={ticks.d} stroke="#d4d4d4" strokeWidth="1" fill="none" />
          {/* Passed: the same ticks in a darker grey, clipped to the indicator. */}
          <g ref={passedRef} style={{ clipPath: 'inset(0 100% 0 0)' }}>
            <path d={ticks.d} stroke="#9b9b9b" strokeWidth="1" fill="none" />
          </g>
          {/* Active: its major tick in ink. */}
          {majors[active] !== undefined && (
            <path d={`M${crisp(majors[active])} ${H - MAJOR}V${H}`} stroke="#111" strokeWidth="1" />
          )}
        </svg>

        {/* The indicator: a 2px needle with a small cap to grab. */}
        <div
          ref={indicatorRef}
          role="slider"
          tabIndex={0}
          aria-label="Canvas position"
          aria-valuemin={1}
          aria-valuemax={labels.length}
          aria-valuenow={active + 1}
          aria-valuetext={`${num(active)} of ${num(labels.length - 1)}, ${labels[active]}`}
          onKeyDown={onKeyDown}
          className="absolute top-0 left-0 z-10 -ml-[12px] flex h-[30px] w-[24px] cursor-grab justify-center outline-none group-data-[scrubbing]/ruler:cursor-grabbing focus-visible:[&>span]:bg-[#3b82f6]"
          style={{ top: H - INDICATOR - 4 }}
        >
          <span className="absolute top-0 h-[4px] w-[8px] rounded-[1px] border border-[#cfcfcf] bg-white" />
          <span className="mt-[3px] h-[22px] w-[1.5px] bg-[#111]" />
        </div>

        {/* Major ticks: each a button with a wide, invisible hit area, its
            number underneath and its name on hover. */}
        {majors.map((x, i) => {
          const last = i === majors.length - 1 && i > 0
          // A number that would print over its neighbour's steps aside,
          // unless it is the current one; its tick and button stay.
          const crowded =
            i !== active &&
            ((i > 0 && x - majors[i - 1] < 20) ||
              (i < majors.length - 1 && majors[i + 1] - x < 20 && i + 1 === active))
          return (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to ${num(i)}, ${labels[i]}`}
              aria-current={i === active ? 'true' : undefined}
              className="group/tick absolute top-0 h-full w-[32px] -translate-x-1/2 cursor-pointer outline-none"
              style={{ left: x }}
            >
              <span
                className={`absolute top-[31px] font-mono text-[9.5px] leading-none tracking-[0.02em] transition-colors duration-150 ${
                  last ? 'right-1/2 -mr-px' : 'left-1/2 -ml-px'
                } ${crowded ? 'opacity-0' : ''} ${i === active ? 'text-[#111]' : 'text-[#bdbdbd] group-hover/tick:text-[#6b6b6b]'} group-focus-visible/tick:text-[#111] group-focus-visible/tick:underline`}
              >
                {num(i)}
              </span>
              {/* The frame's name, shown on hover or keyboard focus. */}
              <span
                className={`pointer-events-none absolute bottom-[calc(100%+2px)] translate-y-1 rounded-[4px] border border-[#e6e6e6] bg-white px-[6px] py-[4px] font-mono text-[11px] leading-none whitespace-nowrap text-[#111] uppercase opacity-0 transition-[opacity,transform] duration-150 ease-out group-hover/tick:translate-y-0 group-hover/tick:opacity-100 group-focus-visible/tick:translate-y-0 group-focus-visible/tick:opacity-100 motion-reduce:transition-none ${
                  last ? 'right-1/2 -mr-[7px]' : 'left-1/2 -ml-[7px]'
                }`}
              >
                {labels[i]}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
