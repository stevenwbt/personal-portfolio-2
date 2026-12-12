import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Action, clamp, MONO, MONO_MUTED, prefersReduced, Range, Readout, Segmented, SMALL } from './ui'

/*
  Principle 03, minding the little things: three studies, each about one
  decision people feel before they can name it. Every number they print is
  computed from the geometry or measured from the browser.
*/

/* ── Optical alignment ────────────────────────────────────────────────────
   A play icon in a circle. Centring its bounding box is mathematically
   right and looks wrong: a triangle's mass sits a third of the way in, so
   it looks pushed left. Centring its centroid instead moves it right by a
   sixth of its width. */
const TRI_W = 40
const TRI_H = 46
const CX = 108
const CY = 74
const SHIFT = TRI_W / 2 - TRI_W / 3 // bbox centre to centroid: w/6

export function OpticalStudy() {
  const [mode, setMode] = useState('optical')
  const [guides, setGuides] = useState(true)
  const x0 = mode === 'optical' ? CX - TRI_W / 3 : CX - TRI_W / 2
  return (
    <div>
      <svg
        viewBox="0 0 216 150"
        role="img"
        aria-label={`A play icon, ${mode === 'optical' ? 'optically' : 'mathematically'} centred in a circle`}
        data-shape="picture"
        className="block h-auto w-full overflow-visible rounded-[calc(6*var(--k))] border border-[#e6e6e6] bg-white"
      >
        <circle cx={CX} cy={CY} r="54" fill="#f3f3f1" />
        <g
          className="transition-transform duration-300 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none"
          style={{ transform: `translate(${x0}px, ${CY - TRI_H / 2}px)` }}
        >
          <path d={`M0 0L${TRI_W} ${TRI_H / 2}L0 ${TRI_H}Z`} fill="#111" />
          {guides && (
            <>
              <rect
                x="0"
                y="0"
                width={TRI_W}
                height={TRI_H}
                fill="none"
                stroke="#8c8c8c"
                strokeDasharray="2 2"
                strokeWidth=".75"
              />
              <circle cx={TRI_W / 3} cy={TRI_H / 2} r="2.6" fill="#b5e640" stroke="#111" strokeWidth=".75" />
            </>
          )}
        </g>
        {guides && (
          <g stroke="#111" strokeWidth=".75">
            <path d={`M${CX} ${CY - 66}V${CY + 66}`} strokeDasharray="3 3" opacity=".5" />
            <circle cx={CX} cy={CY} r="3.5" fill="none" />
          </g>
        )}
      </svg>
      <div className="mt-[calc(12*var(--k))] flex flex-wrap items-center justify-between gap-[calc(8*var(--k))]">
        <Segmented
          label="Alignment"
          value={mode}
          onChange={setMode}
          options={[
            { id: 'math', label: 'Box' },
            { id: 'optical', label: 'Optical' },
          ]}
        />
        <label className={`${MONO_MUTED} flex cursor-pointer items-center gap-[calc(6*var(--k))]`} data-no-pan>
          <input
            type="checkbox"
            checked={guides}
            onChange={(e) => setGuides(e.target.checked)}
            className="aw-check"
          />
          Guides
        </label>
      </div>
      <Readout
        className="mt-[calc(10*var(--k))]"
        items={[
          ['Offset from box centre', mode === 'optical' ? `+${SHIFT.toFixed(1)}u` : '0.0u'],
        ]}
      />
      <p className={`${SMALL} mt-[calc(8*var(--k))]`}>
        Box-centred, the triangle’s weight sits left. Its centroid is {SHIFT.toFixed(1)}u in from
        the box’s centre: a sixth of its width.
      </p>
    </div>
  )
}

/* ── Easing and springs ───────────────────────────────────────────────────
   The same move under three timing models. Press Move again before it
   lands: the tweens restart from where they are, with a visible jolt; the
   spring keeps its velocity and simply turns around. The curve is computed
   from each model, the trace is what the dot actually did. */
const TWEEN_MS = 420
const easeOut = (t) => 1 - (1 - t) ** 3

/* Mass 1, semi-implicit Euler at 1 ms: position, velocity, settle time. */
const simulate = (k, c, from = 0, to = 1, v0 = 0, maxMs = 2400) => {
  let x = from
  let v = v0
  const xs = [x]
  let settled = maxMs
  let peak = 0
  for (let ms = 1; ms <= maxMs; ms++) {
    const a = -k * (x - to) - c * v
    v += a / 1000
    x += v / 1000
    if (ms % 4 === 0) xs.push(x)
    peak = Math.max(peak, (x - to) * Math.sign(to - from))
    if (Math.abs(x - to) < 0.001 && Math.abs(v) < 0.01) {
      settled = ms
      break
    }
  }
  return { xs, settled, overshoot: Math.max(peak, 0) / Math.abs(to - from || 1) }
}

const PLOT_W = 180
const PLOT_H = 110
const TRACE_MS = 1600

export function EasingStudy() {
  const [model, setModel] = useState('spring')
  const [stiffness, setStiffness] = useState(220)
  const [damping, setDamping] = useState(16)
  const [target, setTarget] = useState(0)
  const [trace, setTrace] = useState([])
  const dotRef = useRef(null)
  const sim = useRef({ x: 0, v: 0, raf: 0, last: 0, tweenFrom: 0, tweenStart: 0, t0: 0, trace: [] })

  const curve = useMemo(() => {
    if (model === 'spring') return simulate(stiffness, damping)
    const n = TWEEN_MS / 4
    const xs = Array.from({ length: n + 1 }, (_, i) => (model === 'linear' ? i / n : easeOut(i / n)))
    return { xs, settled: TWEEN_MS, overshoot: 0 }
  }, [model, stiffness, damping])

  useEffect(() => () => cancelAnimationFrame(sim.current.raf), [])

  const paint = (x) => {
    if (dotRef.current) dotRef.current.setAttribute('cx', String(18 + x * 184))
  }

  const run = useCallback(
    (to) => {
      const s = sim.current
      cancelAnimationFrame(s.raf)
      const now = performance.now()
      if (prefersReduced()) {
        s.x = to
        s.v = 0
        paint(to)
        return
      }
      // A new run after a rest starts a new trace; mid-flight, it continues.
      if (now - s.last > 200) {
        s.t0 = now
        s.trace = []
      }
      s.tweenFrom = s.x
      s.tweenStart = now
      s.v = model === 'spring' ? s.v : 0
      let prev = now
      const step = (t) => {
        const dt = Math.min(t - prev, 32)
        prev = t
        if (model === 'spring') {
          for (let i = 0; i < dt; i++) {
            const a = -stiffness * (s.x - to) - damping * s.v
            s.v += a / 1000
            s.x += s.v / 1000
          }
        } else {
          const k = clamp((t - s.tweenStart) / TWEEN_MS)
          const e = model === 'linear' ? k : easeOut(k)
          const nx = s.tweenFrom + (to - s.tweenFrom) * e
          s.v = ((nx - s.x) / Math.max(dt, 1)) * 1000
          s.x = nx
        }
        s.last = t
        if (t - s.t0 <= TRACE_MS) s.trace.push([t - s.t0, s.x])
        paint(s.x)
        setTrace([...s.trace])
        const done =
          model === 'spring'
            ? Math.abs(s.x - to) < 0.001 && Math.abs(s.v) < 0.01
            : t - s.tweenStart >= TWEEN_MS
        if (done) {
          s.x = to
          s.v = 0
          paint(to)
        } else s.raf = requestAnimationFrame(step)
      }
      s.raf = requestAnimationFrame(step)
    },
    [model, stiffness, damping],
  )

  const move = () => {
    const to = target ? 0 : 1
    setTarget(to)
    run(to)
  }

  // Plot space: time across, position up, with room for overshoot.
  const px = (ms) => 22 + (ms / TRACE_MS) * PLOT_W
  const py = (x) => 8 + (1.25 - x) / 1.5 * PLOT_H
  const curvePath = curve.xs.map((x, i) => `${i ? 'L' : 'M'}${px(i * 4).toFixed(1)} ${py(x).toFixed(1)}`).join('')
  const tracePath = trace.map(([ms, x], i) => `${i ? 'L' : 'M'}${px(ms).toFixed(1)} ${py(x).toFixed(1)}`).join('')

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-[calc(8*var(--k))]">
        <Segmented
          label="Timing model"
          value={model}
          onChange={setModel}
          options={[
            { id: 'linear', label: 'Linear' },
            { id: 'ease', label: 'Ease-out' },
            { id: 'spring', label: 'Spring' },
          ]}
        />
        <Action onClick={move}>Move {target ? '←' : '→'}</Action>
      </div>
      <svg
        viewBox="0 0 456 136"
        role="img"
        aria-label={`Position over time for the ${model} model, and a dot moving along a track`}
        data-shape="picture"
        className="mt-[calc(12*var(--k))] block h-auto w-full overflow-visible rounded-[calc(6*var(--k))] border border-[#e6e6e6] bg-white"
      >
        {/* Plot */}
        <g className="fill-[#a3a3a3] font-mono text-[8px] uppercase">
          <text x="22" y="130">0</text>
          <text x={22 + PLOT_W} y="130" textAnchor="end">
            {TRACE_MS} ms
          </text>
        </g>
        <path d={`M22 ${py(1)}H${22 + PLOT_W}`} stroke="#e6e6e6" strokeDasharray="2 2" />
        <path d={`M22 ${py(0)}H${22 + PLOT_W}`} stroke="#e6e6e6" />
        <path d={`M22 8V${8 + PLOT_H}`} stroke="#e6e6e6" />
        <path d={curvePath} fill="none" stroke="#111" strokeWidth="1.25" />
        {tracePath && <path d={tracePath} fill="none" stroke="#86ad2a" strokeWidth="1.5" />}
        {/* Track */}
        <g transform="translate(232 0)">
          <path d="M18 68H202" stroke="#e1e1e1" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 60v16M202 60v16" stroke="#cfcfcf" />
          <circle ref={dotRef} cx={18} cy="68" r="9" fill="#111" />
        </g>
      </svg>
      <div className="mt-[calc(12*var(--k))] grid gap-[calc(6*var(--k))]">
        {model === 'spring' ? (
          <>
            <Range id="spring-k" label="Stiffness" min={60} max={600} step={10} value={stiffness} onChange={setStiffness} />
            <Range id="spring-c" label="Damping" min={4} max={50} value={damping} onChange={setDamping} />
          </>
        ) : (
          <p className={`${SMALL} py-[calc(4*var(--k))]`}>
            A fixed {TWEEN_MS} ms tween. Interrupt it and it restarts from rest: watch the green trace
            kink.
          </p>
        )}
      </div>
      <Readout
        className="mt-[calc(10*var(--k))]"
        items={[
          ['Settles', `${curve.settled >= 2400 ? '>2400' : curve.settled} ms`],
          ['Overshoot', `${(curve.overshoot * 100).toFixed(1)}%`],
          ['Black', 'model'],
          ['Green', 'what happened'],
        ]}
      />
    </div>
  )
}

/* ── Perceived responsiveness ─────────────────────────────────────────────
   The work takes as long as the slider says either way. What changes is
   whether the button admits it heard you. Both times are measured to the
   frame that shows them. */
export function LatencyStudy() {
  const [latency, setLatency] = useState(400)
  const [ack, setAck] = useState(true)
  const [state, setState] = useState('idle') // idle | pending | done
  const [times, setTimes] = useState({ feedback: null, result: null })
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const press = () => {
    if (state === 'pending') return
    timers.current.forEach(clearTimeout)
    const t0 = performance.now()
    const frame = (fn) => requestAnimationFrame(() => fn(Math.round(performance.now() - t0)))
    setTimes({ feedback: null, result: null })
    if (ack) {
      setState('pending')
      frame((ms) => setTimes((t) => ({ ...t, feedback: ms })))
    }
    timers.current = [
      setTimeout(() => {
        setState('done')
        frame((ms) =>
          setTimes((t) => ({ feedback: t.feedback ?? ms, result: ms })),
        )
        timers.current.push(setTimeout(() => setState('idle'), 1400))
      }, latency),
    ]
  }

  const label = { idle: 'Save', pending: 'Saving…', done: 'Saved ✓' }[state]
  const verdict =
    times.feedback == null ? '' : times.feedback <= 100 ? 'Reads as instant' : 'Reads as lag'
  return (
    <div>
      <div className="flex h-[calc(118*var(--k))] min-h-[96px] items-center justify-center rounded-[calc(6*var(--k))] border border-[#e6e6e6] bg-white">
        <button
          type="button"
          data-no-pan
          onClick={press}
          aria-live="polite"
          className={`relative h-[calc(40*var(--k))] min-h-[32px] w-[calc(140*var(--k))] min-w-[112px] rounded-[calc(6*var(--k))] text-[max(12px,calc(14*var(--k)))] tracking-[-0.01em] transition-[background-color,color,scale] duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#111] motion-reduce:transition-none ${
            state === 'done'
              ? 'bg-[#b5e640] text-[#111]'
              : state === 'pending'
                ? 'bg-[#3a3a3a] text-white'
                : 'bg-[#111] text-white'
          } ${ack ? 'active:scale-[0.96]' : ''}`}
        >
          {label}
        </button>
      </div>
      <div className="mt-[calc(12*var(--k))] grid gap-[calc(8*var(--k))]">
        <Range id="latency" label="Server" min={0} max={1200} step={20} value={latency} unit=" ms" onChange={setLatency} />
        <label className={`${MONO_MUTED} flex cursor-pointer items-center gap-[calc(6*var(--k))]`} data-no-pan>
          <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="aw-check" />
          Acknowledge on press
        </label>
      </div>
      <Readout
        className="mt-[calc(10*var(--k))]"
        items={[
          ['Feedback', times.feedback == null ? '—' : `${times.feedback} ms`],
          ['Result', times.result == null ? '—' : `${times.result} ms`],
        ]}
      />
      <p className={`${MONO} mt-[calc(8*var(--k))] h-[1em] text-[#5f7f16]`}>{verdict}</p>
      <p className={`${SMALL} mt-[calc(6*var(--k))]`}>
        Under about 100 ms feels immediate. Past that, say you heard, then finish.
      </p>
    </div>
  )
}
