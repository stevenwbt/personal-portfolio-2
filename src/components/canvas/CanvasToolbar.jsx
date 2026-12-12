import { useEffect, useRef, useState } from 'react'
import { ZOOM_PRESETS } from './camera'
import { TOOLS } from './tools'

/*
  The canvas controls, top right: three tools (Browse, Arrange, Inspect),
  a hairline, the zoom (a menu of steps and presets) and Fit. Fixed to the
  window; the camera never moves it.

  Thin 1.25px monochrome icons on 16px; the active tool sits on a pale
  well. Each control names itself and its key in a small tooltip.
*/

const S = {
  width: 16,
  height: 16,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
  'aria-hidden': true,
}

const ICONS = {
  browse: (
    <svg {...S}>
      <path d="M3.5 2.5 12.5 7.2 8.4 8.4 6.6 12.5Z" />
    </svg>
  ),
  arrange: (
    <svg {...S}>
      <path d="M8 1.75v12.5M1.75 8h12.5" />
      <path d="M6 3.75 8 1.75l2 2M6 12.25l2 2 2-2M3.75 6 1.75 8l2 2M12.25 6l2 2-2 2" />
    </svg>
  ),
  inspect: (
    <svg {...S}>
      <path d="M2 5V2.75A.75.75 0 0 1 2.75 2H5M11 2h2.25a.75.75 0 0 1 .75.75V5M14 11v2.25a.75.75 0 0 1-.75.75H11M5 14H2.75A.75.75 0 0 1 2 13.25V11" />
      <path d="M5.5 8h5M8 5.5v5" />
    </svg>
  ),
  undo: (
    <svg {...S}>
      <path d="M5.5 4.5 2.75 7.25 5.5 10" />
      <path d="M2.75 7.25h7a3.5 3.5 0 0 1 0 7H7.5" />
    </svg>
  ),
  reset: (
    <svg {...S}>
      <path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.78" />
      <path d="M2.5 2.25v2.5H5" />
      <rect x="6.5" y="6.5" width="3" height="3" rx=".4" />
    </svg>
  ),
  fit: (
    <svg {...S}>
      <path d="M2 5.5V2h3.5M10.5 2H14v3.5M14 10.5V14h-3.5M5.5 14H2v-3.5" />
      <rect x="5" y="5.5" width="6" height="5" rx=".5" />
    </svg>
  ),
}

function Tip({ text, children, hidden }) {
  return (
    <span className="group/tip relative flex">
      {children}
      <span
        role="tooltip"
        hidden={hidden}
        className="pointer-events-none absolute top-[calc(100%+8px)] right-1/2 z-10 translate-x-1/2 -translate-y-[2px] rounded-[4px] bg-[#111] px-[6px] py-[4px] font-mono text-[10px] leading-none whitespace-nowrap text-white uppercase opacity-0 transition-[opacity,translate] delay-0 duration-150 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-[:focus-visible]/tip:translate-y-0 group-has-[:focus-visible]/tip:opacity-100 motion-reduce:transition-none"
      >
        {text}
      </span>
    </span>
  )
}

const BTN =
  'flex size-[28px] items-center justify-center rounded-[5px] text-[#8a8a8a] transition-[color,background-color,scale] duration-150 outline-none hover:text-[#111] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111] active:scale-[0.94] motion-reduce:transition-none'

export default function CanvasToolbar({
  mode,
  onMode,
  zoom,
  onZoom,
  hasSelection,
  canUndo,
  canReset,
  onUndo,
  onReset,
}) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)
  const buttonRef = useRef(null)

  // Close the zoom menu on a click elsewhere.
  useEffect(() => {
    if (!open) return
    const away = (e) => {
      if (!menuRef.current?.contains(e.target) && !buttonRef.current?.contains(e.target))
        setOpen(false)
    }
    window.addEventListener('pointerdown', away)
    menuRef.current?.querySelector('[role="menuitem"]:not([disabled])')?.focus()
    return () => window.removeEventListener('pointerdown', away)
  }, [open])

  const choose = (action) => {
    setOpen(false)
    buttonRef.current?.focus()
    onZoom(action)
  }

  const onMenuKey = (e) => {
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]:not([disabled])')]
    const i = items.indexOf(document.activeElement)
    if (e.key === 'ArrowDown') items[(i + 1) % items.length]?.focus()
    else if (e.key === 'ArrowUp') items[(i - 1 + items.length) % items.length]?.focus()
    else if (e.key === 'Home') items[0]?.focus()
    else if (e.key === 'End') items[items.length - 1]?.focus()
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      buttonRef.current?.focus()
    } else return
    e.preventDefault()
    e.stopPropagation()
  }

  const item = (label, action, hint, disabled) => (
    <button
      key={label}
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={() => choose(action)}
      className="flex w-full items-center justify-between gap-6 rounded-[4px] px-[8px] py-[6px] text-left outline-none hover:bg-[#f3f3f3] focus-visible:bg-[#f3f3f3] disabled:text-[#c4c4c4] disabled:hover:bg-transparent"
    >
      <span>{label}</span>
      {hint && <span className="text-[#9a9a9a]">{hint}</span>}
    </button>
  )

  const pct = `${Math.round(zoom * 100)}%`

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-40 hidden md:top-[calc(40*var(--u))] md:right-[calc(72*var(--u))] md:block">
      <div
        role="toolbar"
        aria-label="Canvas tools"
        className="pointer-events-auto flex items-center gap-[2px] rounded-[8px] border border-[#ededed] bg-white p-[3px]"
      >
        {TOOLS.map((t) => (
          <Tip key={t.id} text={`${t.name} · ${t.key}`}>
            <button
              type="button"
              aria-label={t.name}
              aria-pressed={mode === t.id}
              onClick={() => onMode(t.id)}
              className={`${BTN} ${mode === t.id ? 'bg-[#f1f1f1] text-[#111]' : ''}`}
            >
              {ICONS[t.id]}
            </button>
          </Tip>
        ))}

        {/* Arrange's own two: step back, and back to the curated layout. */}
        {mode === 'arrange' && (
          <>
            <span aria-hidden="true" className="mx-[5px] h-[16px] w-px bg-[#e6e6e6]" />
            <Tip text="Undo · ⌘Z">
              <button
                type="button"
                aria-label="Undo"
                disabled={!canUndo}
                onClick={onUndo}
                className={`${BTN} disabled:text-[#d4d4d4] disabled:hover:text-[#d4d4d4]`}
              >
                {ICONS.undo}
              </button>
            </Tip>
            <Tip text="Reset layout">
              <button
                type="button"
                aria-label="Reset layout"
                disabled={!canReset}
                onClick={onReset}
                className={`${BTN} disabled:text-[#d4d4d4] disabled:hover:text-[#d4d4d4]`}
              >
                {ICONS.reset}
              </button>
            </Tip>
          </>
        )}

        <span aria-hidden="true" className="mx-[5px] h-[16px] w-px bg-[#e6e6e6]" />

        <div className="relative flex">
          <Tip text="Zoom · + / −" hidden={open}>
            <button
              ref={buttonRef}
              type="button"
              aria-label={`Zoom, ${pct}`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className={`${BTN} w-auto min-w-[48px] px-[6px] font-mono text-[11px] tracking-[-0.01em] tabular-nums ${open ? 'bg-[#f1f1f1] text-[#111]' : 'text-[#111]'}`}
            >
              {pct}
            </button>
          </Tip>
          {open && (
            <div
              ref={menuRef}
              role="menu"
              aria-label="Zoom"
              onKeyDown={onMenuKey}
              className="absolute top-[calc(100%+8px)] right-0 z-20 w-[188px] rounded-[8px] border border-[#ececec] bg-white p-[4px] font-mono text-[11px] leading-none text-[#111] uppercase"
            >
              {item('Zoom in', 'in', '+')}
              {item('Zoom out', 'out', '−')}
              <div className="my-[4px] h-px bg-[#efefef]" />
              {ZOOM_PRESETS.map((z) => item(`${z * 100}%`, z, z === 1 ? '⇧0' : null))}
              <div className="my-[4px] h-px bg-[#efefef]" />
              {item('Fit canvas', 'fit', '⇧1')}
              {item('Zoom to selection', 'selection', '⇧2', !hasSelection)}
            </div>
          )}
        </div>

        <Tip text="Fit canvas · ⇧1">
          <button
            type="button"
            aria-label="Fit canvas"
            onClick={() => onZoom('fit')}
            className={BTN}
          >
            {ICONS.fit}
          </button>
        </Tip>
      </div>
    </div>
  )
}
