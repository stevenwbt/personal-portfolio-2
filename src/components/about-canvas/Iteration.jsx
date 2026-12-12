import { useEffect, useRef, useState } from 'react'
import { Action, MONO_MUTED, Segmented, SMALL } from './ui'

/*
  Principle 02, moving fast with intention: one small card taken from a
  sketch to a finished component in four steps. Each step says what it's
  for, and two meters show why the order matters: the cost of changing
  your mind rises with fidelity, so the cheap stages are where to be fast
  and wide, and the expensive ones are where to be slow and exact.

  The meters are a model of the idea, labelled as such, not a measurement.
*/

const W = 420
const H = 236

const STAGES = [
  {
    id: 's1',
    label: '01 Sketch',
    note: 'Frame the problem. Nothing is precious yet, so nothing is protected.',
    cost: 0.12,
    sure: 0.2,
  },
  {
    id: 's2',
    label: '02 Explore',
    note: 'Go wide quickly, with AI doing the legwork on variations. Judgment decides what stays.',
    cost: 0.3,
    sure: 0.45,
  },
  {
    id: 's3',
    label: '03 Prototype',
    note: 'Real content, real behavior. Test how it works before polishing how it looks.',
    cost: 0.62,
    sure: 0.72,
  },
  {
    id: 's4',
    label: '04 Refine',
    note: 'Now spend the time: type scale, an 8-point rhythm, alignment, states.',
    cost: 0.95,
    sure: 0.93,
  },
]

/* A hand-drawn line: a slightly wandering stroke between two points. */
const wobble = (x1, y1, x2, y2, seed) => {
  const mx = (x1 + x2) / 2 + Math.sin(seed * 3.1) * 1.6
  const my = (y1 + y2) / 2 + Math.cos(seed * 2.3) * 1.6
  return `M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}`
}
const roughRect = (x, y, w, h, s) =>
  wobble(x, y + 1, x + w, y - 1, s) +
  wobble(x + w, y - 1, x + w + 1, y + h, s + 1) +
  wobble(x + w + 1, y + h, x - 1, y + h + 1, s + 2) +
  wobble(x - 1, y + h + 1, x, y + 1, s + 3)
const scribble = (x, y, w, s) => {
  let d = `M${x} ${y}`
  for (let i = 1; i <= Math.floor(w / 9); i++)
    d += `L${x + i * 9 - 4.5} ${y - 2.5 + Math.sin(s + i) * 1.2}L${x + i * 9} ${y + 1.5}`
  return d
}

function Sketch() {
  return (
    <g fill="none" stroke="#111" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d={roughRect(110, 34, 200, 168, 1)} />
      <path d={roughRect(126, 50, 34, 34, 5)} />
      <path d="M131 76 L143 60 L155 76" />
      <path d={scribble(172, 60, 112, 2)} />
      <path d={scribble(172, 76, 72, 4)} opacity=".6" />
      <path d={scribble(128, 112, 160, 6)} opacity=".6" />
      <path d={scribble(128, 126, 120, 8)} opacity=".6" />
      <path d={roughRect(214, 160, 80, 26, 9)} />
      <path d="M318 168 q22 -6 34 -26" opacity=".5" />
      <text x="324" y="132" stroke="none" className="fill-[#757575] font-serif text-[12px] italic">
        resume?
      </text>
    </g>
  )
}

/* Three layouts side by side; the middle one is kept. */
function Explore() {
  const box = (x, kept) => (
    <g key={x} opacity={kept ? 1 : 0.45}>
      <rect
        x={x + 0.5}
        y="40.5"
        width="116"
        height="150"
        rx="4"
        fill="#fff"
        stroke={kept ? '#86ad2a' : '#d6d6d6'}
        strokeWidth={kept ? 1.5 : 1}
      />
    </g>
  )
  const g = '#e4e4e4'
  return (
    <g>
      {box(14, false)}
      {box(152, true)}
      {box(290, false)}
      {/* A: a list */}
      {[56, 86, 116, 146].map((y) => (
        <g key={y}>
          <rect x="24" y={y} width="16" height="16" fill={g} />
          <rect x="46" y={y + 3} width="70" height="5" fill={g} />
          <rect x="46" y={y + 11} width="44" height="4" fill={g} />
        </g>
      ))}
      {/* B: icon, title, body, action */}
      <rect x="164" y="54" width="22" height="22" fill={g} />
      <rect x="194" y="57" width="64" height="6" fill="#cfcfcf" />
      <rect x="194" y="68" width="40" height="4" fill={g} />
      <rect x="164" y="92" width="92" height="4" fill={g} />
      <rect x="164" y="101" width="80" height="4" fill={g} />
      <rect x="198" y="160" width="58" height="18" rx="3" fill="#cfcfcf" />
      {/* C: one big button */}
      <rect x="302" y="56" width="92" height="64" fill={g} />
      <rect x="302" y="130" width="70" height="5" fill={g} />
      <rect x="302" y="152" width="92" height="26" rx="3" fill="#cfcfcf" />
      <text x="14" y="26" className="fill-[#8a8a8a] font-mono text-[9.5px] uppercase">
        A
      </text>
      <text x="152" y="26" className="fill-[#5f7f16] font-mono text-[9.5px] uppercase">
        B · kept
      </text>
      <text x="290" y="26" className="fill-[#8a8a8a] font-mono text-[9.5px] uppercase">
        C
      </text>
    </g>
  )
}

/* B with real words, before anyone has tuned anything. */
function Prototype() {
  return (
    <g>
      <rect x="110.5" y="34.5" width="200" height="168" fill="#fff" stroke="#bdbdbd" />
      <rect x="121" y="47" width="30" height="30" fill="#ededed" />
      <text x="158" y="58" className="fill-[#111] text-[12.5px] font-bold">
        Pick up where you
      </text>
      <text x="158" y="72" className="fill-[#111] text-[12.5px] font-bold">
        left off
      </text>
      <text x="158" y="86" className="fill-[#9a9a9a] text-[10px]">
        Moodboard · 2 h ago
      </text>
      <text x="121" y="112" className="fill-[#444] text-[11px]">
        Last time: comparing three
      </text>
      <text x="121" y="126" className="fill-[#444] text-[11px]">
        hero layouts.
      </text>
      <rect x="226" y="166" width="72" height="24" fill="#3a3a3a" />
      <text x="241" y="182" className="fill-white text-[11px]">
        Resume
      </text>
    </g>
  )
}

/* The same card on a type scale and an 8-point rhythm, with the
   measurements that changed shown in green. */
function Refine() {
  const m = '#86ad2a'
  return (
    <g>
      <rect x="110.5" y="34.5" width="200" height="168" rx="8" fill="#fff" stroke="#e1e1e1" />
      <rect x="126.5" y="50.5" width="32" height="32" rx="6" fill="#f2f2f2" stroke="#e6e6e6" />
      <path d="M137 59.5v14l11-7z" fill="#111" />
      <text x="174" y="62" className="fill-[#111] text-[13px] tracking-[-0.02em]">
        Pick up where
      </text>
      <text x="174" y="78" className="fill-[#111] text-[13px] tracking-[-0.02em]">
        you left off
      </text>
      <text x="126" y="108" className="fill-[#8a8a8a] font-mono text-[8.5px] uppercase">
        Moodboard · 2 h ago
      </text>
      <text x="126" y="128" className="fill-[#555] text-[11px]">
        Last time: comparing three
      </text>
      <text x="126" y="143" className="fill-[#555] text-[11px]">
        hero layouts.
      </text>
      <rect x="126" y="162" width="168" height="24" rx="5" fill="#111" />
      <text x="210" y="178" textAnchor="middle" className="fill-white text-[11px]">
        Resume
      </text>
      {/* Spacing marks */}
      <g stroke={m} fill="none">
        <path d="M110.5 194.5h16M110.5 191v7M126.5 191v7" />
        <path d="M294.5 194.5h16M294.5 191v7M310.5 191v7" />
        <path d="M118.5 34.5v16M115 34.5h7M115 50.5h7" />
      </g>
      <g className="fill-[#5f7f16] font-mono text-[8px]">
        <text x="113" y="211">16</text>
        <text x="297" y="211">16</text>
        <text x="93" y="46">16</text>
      </g>
      <text x="330" y="70" className="fill-[#5f7f16] font-mono text-[8px] uppercase">
        13 / 16
      </text>
      <text x="330" y="128" className="fill-[#5f7f16] font-mono text-[8px] uppercase">
        11 / 15
      </text>
      <text x="330" y="178" className="fill-[#5f7f16] font-mono text-[8px] uppercase">
        Full width
      </text>
    </g>
  )
}

const ART = [Sketch, Explore, Prototype, Refine]

function Meter({ label, value }) {
  return (
    <div className="flex items-center gap-[calc(10*var(--k))]">
      <span className={`${MONO_MUTED} w-[calc(96*var(--k))] shrink-0`}>{label}</span>
      <span className="relative h-[calc(6*var(--k))] min-h-[4px] flex-1 bg-[#f0f0f0]">
        <span
          className="absolute inset-y-0 left-0 bg-[#111] transition-[width] duration-500 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none"
          style={{ width: `${value * 100}%` }}
        />
      </span>
    </div>
  )
}

export default function Iteration() {
  const [stage, setStage] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timer = useRef(0)

  useEffect(() => {
    if (!playing) return
    timer.current = setTimeout(
      () => {
        if (stage >= STAGES.length - 1) setPlaying(false)
        else setStage((s) => s + 1)
      },
      stage >= STAGES.length - 1 ? 0 : 1500,
    )
    return () => clearTimeout(timer.current)
  }, [playing, stage])

  const s = STAGES[stage]
  return (
    <div>
      <div className="flex items-center justify-between gap-[calc(8*var(--k))]">
        <Segmented
          label="Stage"
          options={STAGES}
          value={s.id}
          onChange={(id) => {
            setPlaying(false)
            setStage(STAGES.findIndex((x) => x.id === id))
          }}
        />
        <Action
          onClick={() => {
            if (playing) return setPlaying(false)
            if (stage === STAGES.length - 1) setStage(0)
            setPlaying(true)
          }}
          aria-label={playing ? 'Pause' : 'Play through the stages'}
        >
          {playing ? 'Pause' : 'Play'}
        </Action>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Stage ${s.label}: ${s.note}`}
        data-shape="picture"
        className="mt-[calc(12*var(--k))] block h-auto w-full overflow-visible rounded-[calc(6*var(--k))] border border-[#e6e6e6] bg-[#fcfcfb]"
      >
        {ART.map((Art, i) => (
          <g
            key={i}
            className="transition-opacity duration-300 motion-reduce:transition-none"
            opacity={i === stage ? 1 : 0}
            aria-hidden={i !== stage}
          >
            <Art />
          </g>
        ))}
      </svg>

      <p className={`${SMALL} mt-[calc(12*var(--k))] min-h-[2.7em]`} aria-live="polite">
        {s.note}
      </p>
      <div className="mt-[calc(12*var(--k))] flex flex-col gap-[calc(8*var(--k))]">
        <Meter label="Cost of change" value={s.cost} />
        <Meter label="Confidence" value={s.sure} />
      </div>
      <p className={`${MONO_MUTED} mt-[calc(10*var(--k))] text-[#a3a3a3]`}>
        A model of the idea, not a measurement
      </p>
    </div>
  )
}
