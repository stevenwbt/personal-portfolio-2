import { useEffect } from 'react'
import { inspectStore, useInspectMode } from './store'

/*
  Two tools, bottom centre: Cursor (the site as a site) and Inspect (the
  layer that shows how it's built). Same skin as the canvas toolbar: white,
  a hairline border, thin 1.25px icons, the active tool on a pale well. No
  labels, only small tooltips. Keys: V and I, and Escape back to Cursor.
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

const TOOLS = [
  {
    id: 'cursor',
    name: 'Cursor',
    key: 'V',
    icon: (
      <svg {...S}>
        <path d="M3.5 2.5 12.5 7.2 8.4 8.4 6.6 12.5Z" />
      </svg>
    ),
  },
  {
    id: 'inspect',
    name: 'Inspect',
    key: 'I',
    icon: (
      <svg {...S}>
        <path d="M2 5V2.75A.75.75 0 0 1 2.75 2H5M11 2h2.25a.75.75 0 0 1 .75.75V5M14 11v2.25a.75.75 0 0 1-.75.75H11M5 14H2.75A.75.75 0 0 1 2 13.25V11" />
        <path d="M5.5 8h5M8 5.5v5" />
      </svg>
    ),
  },
]

const typing = (el) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

export default function InspectToolbar() {
  const mode = useInspectMode()

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if (e.key === 'Escape' && inspectStore.get() === 'inspect') inspectStore.set('cursor')
      else if (e.key === 'v' || e.key === 'V') inspectStore.set('cursor')
      else if (e.key === 'i' || e.key === 'I') inspectStore.set('inspect')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      data-inspect-ui
      className="pointer-events-none fixed inset-x-0 bottom-[clamp(16px,2.6vw,28px)] z-50 hidden justify-center md:flex"
    >
      <div
        role="toolbar"
        aria-label="View"
        className="pointer-events-auto flex items-center gap-[2px] rounded-[8px] border border-[#ededed] bg-white/90 p-[3px] shadow-[0_1px_2px_rgb(0_0_0/0.04)] backdrop-blur-sm"
      >
        {TOOLS.map((t) => (
          <span key={t.id} className="group/tip relative flex">
            <button
              type="button"
              aria-label={t.name}
              aria-pressed={mode === t.id}
              onClick={() => inspectStore.set(t.id)}
              className={`flex size-[28px] items-center justify-center rounded-[5px] transition-[color,background-color,scale] duration-200 outline-none hover:text-[#111] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111] active:scale-[0.94] motion-reduce:transition-none ${
                mode === t.id ? 'bg-[#f1f1f1] text-[#111]' : 'text-[#8a8a8a]'
              }`}
            >
              {t.icon}
            </button>
            {/* Above the button: the bar sits on the bottom edge. */}
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 translate-y-[2px] rounded-[4px] bg-[#111] px-[6px] py-[4px] font-mono text-[10px] leading-none whitespace-nowrap text-white uppercase opacity-0 transition-[opacity,translate] duration-150 group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-[:focus-visible]/tip:translate-y-0 group-has-[:focus-visible]/tip:opacity-100 motion-reduce:transition-none"
            >
              {t.name} · {t.key}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
