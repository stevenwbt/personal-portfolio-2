import { useMemo, useRef, useState } from 'react'
import { navigate } from '../../router'
import { AXIS, EXPERIENCE, TRACKS } from '../../data/about-canvas'
import { RESUME_URL } from '../../data/stage'
import { MONO, MONO_MUTED } from './ui'

/*
  Experience as a ruler: months along the top, a lane per kind of work
  under it, each entry a bar at its real place. Entries that overlap in
  time take a second row within their lane rather than covering each
  other. A bar stops at its stated end (or today, whichever is sooner); a
  start that isn't stated fades in instead of being guessed.

  Hover (or focus) previews an entry; a press selects it, and leaving
  returns to the selection. The preview sits under the timeline in two
  columns that line up with the ruler: the name to the first year mark,
  the details from it. Every preview is rendered in the same cell, so the
  block is as tall as the longest and switching never moves anything.

  Below md the ruler gives way to a list of expandable entries, newest
  first, so nothing has to scroll sideways.
*/

const LABEL_W = 152
const SPAN = AXIS.to - AXIS.from

/* Lane geometry, in design units. */
const PAD = 18
const BAR_H = 28
const ROW_GAP = 10

const dec = ([y, m], end) => y + (m - (end ? 0 : 1)) / 12
const pct = (v) => `${((v - AXIS.from) / SPAN) * 100}%`

const startOf = (e) => (e.from ? dec(e.from) : AXIS.from)

/* Within each lane, give overlapping entries their own row: each takes
   the first row whose last entry has ended by the time it starts. */
function layout(today) {
  const rows = {}
  const count = {}
  for (const t of TRACKS) {
    const ends = []
    EXPERIENCE.filter((e) => e.track === t.id)
      .sort((a, b) => startOf(a) - startOf(b))
      .forEach((e) => {
        const s = startOf(e)
        const end = Math.min(e.to ? dec(e.to, true) : AXIS.to, today)
        let r = ends.findIndex((x) => x <= s)
        if (r < 0) r = ends.length
        ends[r] = end
        rows[e.key] = { row: r, start: s, end }
      })
    count[t.id] = Math.max(1, ends.length)
  }
  return { rows, count }
}

/* Chronological order, for the arrow keys. */
const ORDER = [...EXPERIENCE].sort((a, b) => startOf(a) - startOf(b)).map((e) => e.key)
/* Newest first, for the list. */
const RECENT = [...EXPERIENCE].sort(
  (a, b) => (b.to ? dec(b.to, true) : AXIS.to) - (a.to ? dec(a.to, true) : AXIS.to),
)

const DATE = 'font-mono uppercase leading-none tracking-[-0.01em] text-[max(11px,calc(13*var(--k)))]'
const ORG = 'text-[max(28px,calc(40*var(--k)))] leading-[1.05] tracking-[-0.025em] text-[#111]'
const ROLE = 'text-[max(17px,calc(22*var(--k)))] leading-[1.25] tracking-[-0.015em] text-[#555]'
const DESC = 'text-[max(15px,calc(17*var(--k)))] leading-[1.5] tracking-[-0.01em] text-[#444]'
const CTA = `${MONO} w-fit text-[#111] underline decoration-[#b5e640] decoration-2 underline-offset-[4px] transition-colors duration-150 hover:text-[#5f7f16] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]`

function CaseLink({ href }) {
  return (
    <a
      href={href}
      data-no-pan
      onClick={(ev) => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return
        ev.preventDefault()
        navigate(href)
      }}
      className={CTA}
    >
      Read the case study →
    </a>
  )
}

function Ticks() {
  const n = SPAN * 12
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${n * 10} 20`}
      preserveAspectRatio="none"
      className="block h-[calc(20*var(--k))] min-h-[14px] w-full overflow-visible"
    >
      {Array.from({ length: n + 1 }, (_, i) => {
        const h = i % 12 === 0 ? 20 : i % 3 === 0 ? 10 : 5
        return (
          <line
            key={i}
            x1={i * 10}
            x2={i * 10}
            y1={20 - h}
            y2={20}
            stroke={i % 12 === 0 ? '#111' : '#cfcfcf'}
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
    </svg>
  )
}

/* ── Desktop: the ruler ─────────────────────────────────────────────── */

function Timeline() {
  const [pinned, setPinned] = useState('google')
  const [hovered, setHovered] = useState(null)
  const shownKey = hovered ?? pinned
  const barsRef = useRef(null)

  // Today, if it falls on the ruler.
  const today = useMemo(() => {
    const d = new Date()
    return d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12
  }, [])
  const showToday = today > AXIS.from && today < AXIS.to
  const { rows, count } = useMemo(() => layout(today), [today])

  // Arrows walk the bars in time order; focus previews, Enter selects.
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    const i = ORDER.indexOf(e.target.dataset?.key)
    if (i < 0) return
    let next
    if (step) next = ORDER[(i + step + ORDER.length) % ORDER.length]
    else if (e.key === 'Home') next = ORDER[0]
    else if (e.key === 'End') next = ORDER[ORDER.length - 1]
    else return
    // Handled here, so the wall doesn't also scroll.
    e.preventDefault()
    barsRef.current?.querySelector(`[data-key="${next}"]`)?.focus()
  }

  const bar = (e) => {
    const { row, start, end } = rows[e.key]
    const on = e.key === pinned
    const peek = e.key === hovered && !on
    return (
      <button
        key={e.key}
        type="button"
        data-key={e.key}
        data-no-pan
        aria-pressed={on}
        aria-label={`${e.org}, ${e.role}, ${e.when}`}
        onClick={() => setPinned(e.key)}
        onPointerEnter={() => setHovered(e.key)}
        onPointerLeave={() => setHovered(null)}
        onFocus={() => setHovered(e.key)}
        onBlur={() => setHovered(null)}
        className={`absolute flex h-[calc(28*var(--k))] min-w-max items-center border border-solid border-[#111] text-left transition-colors duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#111] ${
          on ? 'bg-[#b5e640]' : peek ? 'bg-[#b5e640]/30' : 'bg-white'
        } ${e.from ? '' : 'border-l-0 [mask-image:linear-gradient(90deg,transparent,#000_calc(48*var(--k)))]'}`}
        style={{
          left: pct(start),
          width: `${((end - start) / SPAN) * 100}%`,
          top: `calc(${PAD + row * (BAR_H + ROW_GAP)} * var(--k))`,
        }}
      >
        {/* The name always sits inside: a bar too short for it (a
            summer) grows just enough to hold it. */}
        <span
          className={`pointer-events-none pr-[calc(10*var(--k))] text-[max(11px,calc(13*var(--k)))] leading-none tracking-[-0.01em] whitespace-nowrap text-[#111] ${
            e.from ? 'pl-[calc(10*var(--k))]' : 'pl-[calc(56*var(--k))]'
          }`}
        >
          {e.org}
        </span>
      </button>
    )
  }

  /* The preview's columns meet at the ruler's first year mark. */
  const columns = `calc(${LABEL_W} * var(--k) + (100% - ${LABEL_W} * var(--k)) / ${SPAN}) 1fr`

  return (
    <div className="relative">
      {/* Axis */}
      <div className="flex items-end" style={{ paddingLeft: `calc(${LABEL_W} * var(--k))` }}>
        <div className="relative min-w-0 flex-1">
          <div className="relative mb-[calc(6*var(--k))] h-[1em] text-[max(10px,calc(11*var(--k)))]">
            {Array.from({ length: SPAN + 1 }, (_, i) => (
              <span
                key={i}
                className={`${MONO} absolute top-0 text-[#111] ${i === SPAN ? '-translate-x-full' : ''}`}
                style={{ left: `${(i / SPAN) * 100}%` }}
              >
                {AXIS.from + i}
              </span>
            ))}
          </div>
          <Ticks />
        </div>
      </div>

      {/* Lanes */}
      <div
        ref={barsRef}
        role="group"
        aria-label="Experience timeline"
        onKeyDown={onKeyDown}
        className="relative mt-[calc(6*var(--k))]"
      >
        {TRACKS.map((t) => {
          const n = count[t.id]
          const h = PAD * 2 + n * BAR_H + (n - 1) * ROW_GAP
          return (
            <div
              key={t.id}
              className="flex items-stretch border-t border-[#ececec]"
              style={{ height: `calc(${h} * var(--k))` }}
            >
              <p
                className={`${MONO_MUTED} flex shrink-0 items-center`}
                style={{ width: `calc(${LABEL_W} * var(--k))` }}
              >
                {t.name}
              </p>
              <div className="relative min-w-0 flex-1">
                {EXPERIENCE.filter((e) => e.track === t.id).map(bar)}
              </div>
            </div>
          )
        })}

        {/* Today */}
        {showToday && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0"
            style={{
              left: `calc(${LABEL_W} * var(--k) + (100% - ${LABEL_W} * var(--k)) * ${(today - AXIS.from) / SPAN})`,
            }}
          >
            <span className="absolute inset-y-0 w-px bg-[#86ad2a]" />
            <span className={`${MONO} absolute -bottom-[calc(16*var(--k))] -translate-x-1/2 text-[#5f7f16]`}>
              Today
            </span>
          </div>
        )}
        <div className="border-t border-[#ececec]" />
      </div>

      {/* Preview: every entry in one cell, the shown one faded in. */}
      <div aria-live="polite" className="mt-[calc(44*var(--k))] grid">
        {EXPERIENCE.map((e) => {
          const on = e.key === shownKey
          return (
            <div
              key={e.key}
              aria-hidden={!on}
              className={`col-start-1 row-start-1 grid transition-[opacity,visibility] duration-[180ms] ease-out motion-reduce:transition-none ${
                on ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
              style={{ gridTemplateColumns: columns }}
            >
              <div className="pr-[calc(28*var(--k))]">
                <p className={ORG}>{e.org}</p>
                <p className={`mt-[calc(8*var(--k))] ${ROLE}`}>{e.role}</p>
                {e.type && <p className={`mt-[calc(10*var(--k))] ${MONO_MUTED}`}>{e.type}</p>}
              </div>
              <div className="flex flex-col gap-[calc(12*var(--k))] pt-[calc(6*var(--k))]">
                <p className={`${DATE} text-[#111]`}>{e.when}</p>
                <p className={`max-w-[calc(520*var(--k))] ${DESC}`}>{e.line}</p>
                {e.href && <CaseLink href={e.href} />}
              </div>
            </div>
          )
        })}
      </div>

      {/* The hint, and the résumé. */}
      <div className="mt-[calc(36*var(--k))] flex items-center justify-between gap-[calc(16*var(--k))]">
        <p className={`${MONO_MUTED} text-[max(10px,calc(12*var(--k)))]`}>Select an experience to explore</p>
        <ResumeButton />
      </div>
    </div>
  )
}

function ResumeButton() {
  return (
    <a
      href={RESUME_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-no-pan
      className={`${MONO} flex shrink-0 items-center gap-[calc(8*var(--k))] rounded-[3px] border border-[#111] px-[calc(12*var(--k))] py-[calc(8*var(--k))] text-[#111] transition-colors duration-150 hover:bg-[#111] hover:text-white`}
    >
      Full résumé <span aria-hidden="true">↗</span>
    </a>
  )
}

/* ── Phone: a list ──────────────────────────────────────────────────── */

function List() {
  return (
    <div>
      <ol className="border-t border-[#e6e6e6]">
        {RECENT.map((e) => (
          <li key={e.key} className="border-b border-[#e6e6e6]">
            <details open={e.key === 'google'} className="group/x">
              <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 py-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#111] [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-[20px] leading-[1.2] tracking-[-0.02em] text-[#111]">
                    {e.org}
                  </span>
                  <span className={`mt-1 block ${DATE} text-[#8a8a8a]`}>{e.when}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="font-mono text-[14px] text-[#8a8a8a] transition-transform duration-200 group-open/x:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="flex flex-col gap-3 pb-5">
                <p className="text-[17px] leading-[1.3] text-[#555]">{e.role}</p>
                {e.type && <p className={MONO_MUTED}>{e.type}</p>}
                <p className="text-[15px] leading-[1.5] text-[#444]">{e.line}</p>
                {e.href && <CaseLink href={e.href} />}
              </div>
            </details>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex justify-end">
        <ResumeButton />
      </div>
    </div>
  )
}

export default function Chronology() {
  return (
    <>
      <div className="hidden md:block">
        <Timeline />
      </div>
      <div className="md:hidden">
        <List />
      </div>
    </>
  )
}
