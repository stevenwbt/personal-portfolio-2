import { useEffect, useMemo, useRef, useState } from 'react'
import { PLACES } from '../../data/about-canvas'

/*
  Between places: Jakarta and Seattle, joined by the great circle between
  them, drawn as one arc. The distance, the hours between them and their
  clocks are computed live; move along the arc and it reads out where on
  the real great circle that point is (mostly, the Pacific).
*/

const W = 1056
const H = 196
const A = [168, 150] // arc ends and control point, in the drawing
const B = [W - 168, 150]
const C = [W / 2, -18]

const rad = (d) => (d * Math.PI) / 180
const deg = (r) => (r * 180) / Math.PI
const toVec = ({ lat, lon }) => [
  Math.cos(rad(lat)) * Math.cos(rad(lon)),
  Math.cos(rad(lat)) * Math.sin(rad(lon)),
  Math.sin(rad(lat)),
]
const J = toVec(PLACES.jakarta)
const S = toVec(PLACES.seattle)
const ANGLE = Math.acos(J[0] * S[0] + J[1] * S[1] + J[2] * S[2])
const KM = Math.round(ANGLE * 6371.0088) // mean Earth radius

/* A point a fraction f of the way along the great circle. */
const along = (f) => {
  const a = Math.sin((1 - f) * ANGLE) / Math.sin(ANGLE)
  const b = Math.sin(f * ANGLE) / Math.sin(ANGLE)
  const [x, y, z] = [0, 1, 2].map((i) => a * J[i] + b * S[i])
  return { lat: deg(Math.atan2(z, Math.hypot(x, y))), lon: deg(Math.atan2(y, x)) }
}
const fmtLat = (v) => `${Math.abs(v).toFixed(2)}° ${v < 0 ? 'S' : 'N'}`
const fmtLon = (v) => `${Math.abs(v).toFixed(2)}° ${v < 0 ? 'W' : 'E'}`

const bez = (t) => [0, 1].map((i) => (1 - t) ** 2 * A[i] + 2 * (1 - t) * t * C[i] + t ** 2 * B[i])
/* The arc's parameter for a given x (the curve is monotonic in x). */
const tForX = (x) => {
  let lo = 0
  let hi = 1
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2
    if (bez(m)[0] < x) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

/* Minutes east of UTC for a zone, right now. */
const offset = (tz, now) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  const asUTC = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute)
  return Math.round((asUTC - Math.floor(now / 60000) * 60000) / 60000)
}
const clock = (tz, now) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(now)
const day = (tz, now) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short' }).format(now)

function useNow(ms) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

export default function Meridian() {
  const now = useNow(15000)
  const [f, setF] = useState(null)
  const svgRef = useRef(null)
  const hours = (offset(PLACES.jakarta.tz, now) - offset(PLACES.seattle.tz, now)) / 60

  const ticks = useMemo(() => {
    const n = Math.floor(KM / 1000)
    return Array.from({ length: n - 1 }, (_, i) => bez((i + 1) / n))
  }, [])

  const onMove = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    if (x < A[0] || x > B[0]) return setF(null)
    setF(tForX(x))
  }
  const point = f == null ? null : bez(f)
  const here = f == null ? null : along(f)

  const place = (p, side) => {
    const anchor = side === 'left' ? 'start' : 'end'
    const x = side === 'left' ? 0 : W
    return (
      <g>
        <text x={x} y="118" textAnchor={anchor} className="fill-[#111] font-mono text-[12px] uppercase">
          {p.name}
        </text>
        <text x={x} y="134" textAnchor={anchor} className="fill-[#8a8a8a] font-mono text-[10px] uppercase">
          {fmtLat(p.lat)}, {fmtLon(p.lon)}
        </text>
        <text
          x={x}
          y="176"
          textAnchor={anchor}
          className="fill-[#111] text-[34px] tracking-[-0.02em] tabular-nums"
        >
          {clock(p.tz, now)}
        </text>
        <text x={x} y="194" textAnchor={anchor} className="fill-[#a3a3a3] font-mono text-[9px] uppercase">
          {day(p.tz, now)} · local
        </text>
      </g>
    )
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Jakarta to Seattle: ${KM.toLocaleString()} kilometres along the great circle, ${hours} hours apart. It is ${clock(PLACES.jakarta.tz, now)} in Jakarta and ${clock(PLACES.seattle.tz, now)} in Seattle.`}
      data-shape="picture"
      onPointerMove={onMove}
      onPointerLeave={() => setF(null)}
      className="block h-auto w-full overflow-visible"
    >
      {place(PLACES.jakarta, 'left')}
      {place(PLACES.seattle, 'right')}

      <path
        d={`M${A[0]} ${A[1]}Q${C[0]} ${C[1]} ${B[0]} ${B[1]}`}
        fill="none"
        stroke="#111"
        strokeWidth="1"
        strokeDasharray="1 5"
        strokeLinecap="round"
      />
      {ticks.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#c9c9c9" />
      ))}
      {[A, B].map(([x, y], i) => (
        <g key={i} stroke="#111" fill="none">
          <circle cx={x} cy={y} r="4" />
          <path d={`M${x - 9} ${y}H${x + 9}M${x} ${y - 9}V${y + 9}`} />
        </g>
      ))}

      {/* The middle: what separates them. */}
      <g opacity={point ? 0.25 : 1} className="transition-opacity duration-200">
        <text x={W / 2} y="98" textAnchor="middle" className="fill-[#111] text-[26px] tracking-[-0.02em] tabular-nums">
          {KM.toLocaleString()} km
        </text>
        <text x={W / 2} y="116" textAnchor="middle" className="fill-[#8a8a8a] font-mono text-[10px] uppercase">
          Great-circle distance · {Math.abs(hours)} h apart
        </text>
      </g>

      {point && (
        <g pointerEvents="none">
          <circle cx={point[0]} cy={point[1]} r="5" fill="#b5e640" stroke="#111" />
          <text
            x={point[0]}
            y={point[1] - 14}
            textAnchor="middle"
            className="fill-[#111] font-mono text-[10px] uppercase"
          >
            {fmtLat(here.lat)}, {fmtLon(here.lon)}
          </text>
          <text
            x={point[0]}
            y={point[1] + 22}
            textAnchor="middle"
            className="fill-[#8a8a8a] font-mono text-[9px] uppercase"
          >
            {Math.round(f * KM).toLocaleString()} km from Jakarta
          </text>
        </g>
      )}
      {/* A wide invisible band along the arc, so it's easy to find. */}
      <path
        d={`M${A[0]} ${A[1]}Q${C[0]} ${C[1]} ${B[0]} ${B[1]}`}
        fill="none"
        stroke="transparent"
        strokeWidth="44"
        data-no-pan
      />
    </svg>
  )
}
