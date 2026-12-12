/*
  Small shared pieces for the About wall's studies: type, a segmented
  control, a range, and the animation helpers. Sizes are in design units
  through --k (1px on a phone, the wall's zoomed unit on desktop; see
  .about-wall in index.css), so a study scales with the wall like
  everything else on it.
*/

export const MONO =
  'font-mono uppercase leading-none tracking-[-0.01em] text-[max(10px,calc(11*var(--k)))]'
export const MONO_MUTED = `${MONO} text-[#8a8a8a]`
export const SMALL =
  'text-[max(12px,calc(14*var(--k)))] leading-[1.35] tracking-[-0.01em] text-[#555]'

export const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b)
export const smooth = (t) => t * t * (3 - 2 * t)

/* A row of mutually exclusive options, as radios: one tab stop, arrows move. */
export function Segmented({ label, options, value, onChange, className = '' }) {
  const i = options.findIndex((o) => o.id === value)
  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = options[(i + step + options.length) % options.length]
    onChange(next.id)
    e.currentTarget.querySelector(`[data-id="${next.id}"]`)?.focus()
  }
  return (
    <div
      role="radiogroup"
      aria-label={label}
      data-no-pan
      onKeyDown={onKeyDown}
      className={`flex flex-wrap gap-[calc(4*var(--k))] ${className}`}
    >
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            data-id={o.id}
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.id)}
            className={`${MONO} rounded-[3px] border px-[calc(7*var(--k))] py-[calc(5*var(--k))] transition-colors duration-150 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#111] ${
              on
                ? 'border-[#111] bg-[#111] text-white'
                : 'border-[#e2e2e2] bg-white text-[#6b6b6b] hover:border-[#bdbdbd] hover:text-[#111]'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/* A labelled range with its value printed beside it. */
export function Range({ label, value, min, max, step = 1, unit = '', onChange, id }) {
  return (
    <label htmlFor={id} className="flex items-center gap-[calc(10*var(--k))]" data-no-pan>
      <span className={`${MONO_MUTED} w-[calc(64*var(--k))] shrink-0`}>{label}</span>
      <input
        id={id}
        type="range"
        className="aw-range w-0 min-w-0 flex-1"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className={`${MONO} w-[calc(48*var(--k))] shrink-0 text-right text-[#111] tabular-nums`}>
        {value}
        {unit}
      </span>
    </label>
  )
}

/* A plain mono action button. */
export function Action({ children, onClick, pressed, className = '', ...rest }) {
  return (
    <button
      type="button"
      data-no-pan
      onClick={onClick}
      aria-pressed={pressed}
      className={`${MONO} rounded-[3px] border border-[#111] px-[calc(8*var(--k))] py-[calc(5*var(--k))] text-[#111] transition-[background-color,color,scale] duration-150 outline-offset-2 hover:bg-[#111] hover:text-white focus-visible:outline-2 focus-visible:outline-[#111] active:scale-[0.97] motion-reduce:transition-none ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

/* Readout: key/value pairs in mono, values in ink. */
export function Readout({ items, className = '' }) {
  return (
    <p className={`flex flex-wrap gap-x-[calc(14*var(--k))] gap-y-[calc(6*var(--k))] ${className}`}>
      {items.map(([k, v]) => (
        <span key={k} className={`${MONO} text-[#8a8a8a]`}>
          {k} <span className="text-[#111] tabular-nums">{v}</span>
        </span>
      ))}
    </p>
  )
}
