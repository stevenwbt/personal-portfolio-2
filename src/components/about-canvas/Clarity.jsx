import { useEffect, useMemo, useRef, useState } from 'react'
import { Action, clamp, MONO, prefersReduced, Range, Readout, smooth } from './ui'

/*
  Principle 01, engineering clarity: twelve things a distributed team keeps
  track of, scattered the way they arrive, and the same twelve organized.

  The measure is the eye's path: the distance from one item to the next,
  read in the order they belong in (by kind, then by time). It's computed
  from where the items actually are at every step of the slider, so the
  number is the argument: structure is what makes the same content cheap
  to read.
*/

const W = 456
const H = 228
const CW = 104 // chip
const CH = 24
const KINDS = ['Decisions', 'Tasks', 'Meetings', 'Files']
const ITEMS = [
  [0, 'Ship v2 on Friday'],
  [0, 'Drop dark mode'],
  [0, 'Keep onboarding'],
  [1, 'Fix sign-in bug'],
  [1, 'Release notes'],
  [1, 'QA on Android'],
  [2, 'Standup 9:30'],
  [2, 'Design crit'],
  [2, 'Retro'],
  [3, 'Spec v3.pdf'],
  [3, 'Flows.fig'],
  [3, 'Research notes'],
]

/* Seeded, so the mess is the same mess every visit. */
const rng = (seed) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const rand = rng(11)
const COL = (c) => 4 + c * 113
const ORDERED = ITEMS.map(([k], i) => {
  const row = i - ITEMS.findIndex(([kk]) => kk === k)
  return { x: COL(k), y: 40 + row * 40 }
})
const SCATTERED = ITEMS.map(() => ({
  x: Math.round(rand() * (W - CW - 8) + 4),
  y: Math.round(rand() * (H - CH - 12) + 6),
}))

const centre = (p) => [p.x + CW / 2, p.y + CH / 2]
const pathLength = (ps) =>
  ps.reduce((sum, p, i) => {
    if (!i) return 0
    const [ax, ay] = centre(ps[i - 1])
    const [bx, by] = centre(p)
    return sum + Math.hypot(bx - ax, by - ay)
  }, 0)
const SCATTER_LEN = pathLength(SCATTERED)
const ORDER_LEN = pathLength(ORDERED)

/* Kind marks, drawn rather than coloured: the wall stays monochrome. */
const Glyph = ({ kind }) => {
  const c = '#111'
  if (kind === 0) return <circle cx="11" cy="12" r="3.5" fill={c} />
  if (kind === 1) return <rect x="7.5" y="8.5" width="7" height="7" fill="none" stroke={c} />
  if (kind === 2) return <path d="M11 8 15 15.5H7Z" fill="none" stroke={c} />
  return <path d="M11 7.5 15 12 11 16.5 7 12Z" fill={c} />
}

export default function Clarity() {
  const [t, setT] = useState(0)
  const raf = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  /* Glide to 0 or 1 from wherever it is now: a second press mid-glide
     simply turns it around. */
  const glideTo = (to) => {
    cancelAnimationFrame(raf.current)
    if (prefersReduced()) return setT(to)
    const from = t
    const t0 = performance.now()
    const ms = 900 * Math.abs(to - from) || 1
    const step = (now) => {
      const k = clamp((now - t0) / ms)
      setT(from + (to - from) * (1 - (1 - k) ** 3))
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  // Each item moves a little after the one before it.
  const points = useMemo(
    () =>
      ITEMS.map((_, i) => {
        const k = smooth(clamp((t - i * 0.03) / (1 - 11 * 0.03)))
        const a = SCATTERED[i]
        const b = ORDERED[i]
        return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
      }),
    [t],
  )
  const len = pathLength(points)
  const saved = Math.round((1 - len / SCATTER_LEN) * 100)
  const heads = clamp((t - 0.6) / 0.4)

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Twelve items, ${t > 0.5 ? 'grouped into four columns' : 'scattered'}. Reading them in order takes ${Math.round(len)} units of eye travel.`}
        data-shape="picture"
        className="block h-auto w-full overflow-visible rounded-[calc(6*var(--k))] border border-[#e6e6e6] bg-white"
      >
        {/* The reading path, in the order the items belong in. */}
        <polyline
          points={points.map((p) => centre(p).join(',')).join(' ')}
          fill="none"
          stroke="#b5e640"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {KINDS.map((k, c) => (
          <text
            key={k}
            x={COL(c) + 2}
            y={20}
            opacity={heads}
            className="fill-[#8a8a8a] font-mono text-[9.5px] uppercase"
          >
            {k}
          </text>
        ))}
        {ITEMS.map(([kind, label], i) => (
          <g key={label} transform={`translate(${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)})`}>
            <rect
              x="0.5"
              y="0.5"
              width={CW - 1}
              height={CH - 1}
              rx="3"
              fill="#fff"
              stroke="#d6d6d6"
            />
            <Glyph kind={kind} />
            <text x="21" y="15.5" className="fill-[#111] text-[10.5px]">
              {label}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-[calc(14*var(--k))] flex items-center gap-[calc(12*var(--k))]">
        <div className="min-w-0 flex-1">
          <Range
            id="clarity-structure"
            label="Structure"
            min={0}
            max={100}
            value={Math.round(t * 100)}
            unit="%"
            onChange={(v) => {
              cancelAnimationFrame(raf.current)
              setT(v / 100)
            }}
          />
        </div>
        <Action onClick={() => glideTo(t < 0.5 ? 1 : 0)}>{t < 0.5 ? 'Organize' : 'Scatter'}</Action>
      </div>
      <Readout
        className="mt-[calc(12*var(--k))]"
        items={[
          ['Eye travel', `${Math.round(len).toLocaleString()}u`],
          ['Scattered', `${Math.round(SCATTER_LEN).toLocaleString()}u`],
          ['Organized', `${Math.round(ORDER_LEN).toLocaleString()}u`],
          ['Saved', `${Math.max(saved, 0)}%`],
        ]}
      />
      <p className={`${MONO} sr-only`} aria-live="polite">
        {t > 0.99 ? `Organized: eye travel reduced by ${saved}%` : ''}
      </p>
    </div>
  )
}
