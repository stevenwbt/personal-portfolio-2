import { useEffect, useRef, useState } from 'react'
import { EXEMPT, describe, neighbours, resolve } from './describe'
import { useInspectMode } from './store'
import { useClover } from '../components/clover3d/store'

/*
  Inspect, as one layer over whatever page is open.

  Fixed to the window and pointer-transparent, so it never shifts the
  document. Rects are re-read every frame while Inspect is on, so outlines
  stay glued to their elements through smooth scrolling and dragging.

  · Hover: a quiet grey outline on whatever can be inspected.
  · Click: selects it. Links don't fire (the top bar excepted, so you can
    still get around), and the panel shows that thing's real properties.
  · Project cards drag, as on the canvas wall, with guides along their
    edges and live gaps to their neighbours. Back to Cursor (or Escape) and
    they glide home.
  · The clover draws its own wireframe, bounds and axes in 3D, so here it
    only gets the panel.
*/

const LIME = '#77cf10'
const HOME_EASE = 'translate 640ms cubic-bezier(0.22, 1, 0.36, 1)'

/* Cards moved during Inspect glide back to their places. */
function sendCardsHome() {
  for (const card of document.querySelectorAll('[data-inspect-moved]')) {
    card.style.transition = HOME_EASE
    card.style.translate = '0px 0px'
    const done = () => {
      card.style.transition = ''
      card.style.translate = ''
      card.style.zIndex = ''
      delete card.dataset.inspectMoved
      card.removeEventListener('transitionend', done)
    }
    card.addEventListener('transitionend', done)
    // In case no transition runs (reduced motion, already home).
    setTimeout(done, 800)
  }
}

const sameSel = (a, b) => a?.el === b?.el

export default function InspectLayer() {
  const mode = useInspectMode()
  const on = mode === 'inspect'
  const [hover, setHover] = useState(null)
  // undefined until the visitor picks something: then the clover, if the
  // page has one, is what Inspect opens on.
  const [selected, setSelected] = useState(undefined)
  const [, setFrame] = useState(0)
  const drag = useRef(null)

  useEffect(() => {
    if (!on) return
    let raf = requestAnimationFrame(function loop() {
      setFrame((f) => (f + 1) % 1e6)
      raf = requestAnimationFrame(loop)
    })

    const onMove = (e) => {
      const d = drag.current
      if (d) {
        const dx = e.clientX - d.x
        const dy = e.clientY - d.y
        if (!d.moved && Math.hypot(dx, dy) < 4) return
        if (!d.moved) {
          d.moved = true
          d.card.dataset.inspectMoved = ''
          d.card.style.transition = ''
          d.card.style.zIndex = '30'
          document.documentElement.dataset.inspectDragging = ''
          setSelected({ kind: 'card', el: d.card })
        }
        d.card.style.translate = `${d.tx + dx}px ${d.ty + dy}px`
        return
      }
      const next = resolve(e.target)
      setHover((h) => (sameSel(h, next) ? h : next))
    }

    const onDown = (e) => {
      if (e.button !== 0 || !(e.target instanceof Element) || e.target.closest(EXEMPT)) return
      const card = e.target.closest('[data-inspect="card"]')
      if (!card) return
      e.preventDefault() // no text selection or native image drag
      const [tx = 0, ty = 0] = (card.style.translate || '').split(' ').map((v) => parseFloat(v) || 0)
      drag.current = { card, x: e.clientX, y: e.clientY, tx, ty, moved: false }
    }

    const onUp = () => {
      drag.current = null
      delete document.documentElement.dataset.inspectDragging
    }

    // Capture on window: before the router's links and the page's own handlers.
    const onClick = (e) => {
      if (!(e.target instanceof Element) || e.target.closest(EXEMPT)) return
      if (!e.target.closest('#smooth-content')) return
      e.preventDefault()
      e.stopPropagation()
      setSelected(resolve(e.target))
    }
    const noDrag = (e) => e.preventDefault()

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('click', onClick, true)
    window.addEventListener('dragstart', noDrag, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('dragstart', noDrag, true)
      drag.current = null
      delete document.documentElement.dataset.inspectDragging
      setHover(null)
      setSelected(undefined)
      sendCardsHome()
    }
  }, [on])

  if (!on) return null

  // Pages change under us: drop anything that's left the document.
  const clover = document.querySelector('[data-inspect="clover"]')
  const picked = selected === undefined ? clover && { kind: 'clover', el: clover } : selected
  const sel = picked?.el.isConnected ? picked : null
  const hov = hover?.el.isConnected && !sameSel(hover, sel) && hover.kind !== 'clover' ? hover : null

  return (
    <div data-inspect-ui aria-live="polite" className="pointer-events-none fixed inset-0 z-[35]">
      {hov && <Outline rect={hov.el.getBoundingClientRect()} />}
      {sel && sel.kind !== 'clover' && <Selection sel={sel} />}
      <Panel sel={sel} />
    </div>
  )
}

function Outline({ rect }) {
  return (
    <div
      className="absolute border border-[#111]/30"
      style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
    />
  )
}

/* The selection box: hairline in lime, small corner handles, the size under it. */
function Selection({ sel }) {
  const r = sel.el.getBoundingClientRect()
  const handles = [
    [r.left, r.top],
    [r.right, r.top],
    [r.left, r.bottom],
    [r.right, r.bottom],
  ]
  return (
    <>
      {sel.kind === 'card' && <Guides el={sel.el} rect={r} />}
      <div
        className="absolute border"
        style={{ left: r.left, top: r.top, width: r.width, height: r.height, borderColor: LIME }}
      />
      {handles.map(([x, y], i) => (
        <span
          key={i}
          className="absolute size-[7px] -translate-1/2 border bg-white"
          style={{ left: x, top: y, borderColor: LIME }}
        />
      ))}
      <span
        className="absolute -translate-x-1/2 rounded-[3px] px-[5px] py-[3px] font-mono text-[10px] leading-none text-black tabular-nums"
        style={{ left: r.left + r.width / 2, top: r.bottom + 8, background: LIME }}
      >
        {Math.round(r.width)} × {Math.round(r.height)}
      </span>
    </>
  )
}

/* Alignment guides along a card's edges, and the measured gaps to its
   nearest neighbours. */
function Guides({ el, rect: r }) {
  const { side, stack } = neighbours(el)
  const dash = { borderColor: LIME, opacity: 0.5 }
  return (
    <>
      {[r.left, r.right].map((x, i) => (
        <div key={`v${i}`} className="absolute inset-y-0 border-l border-dashed" style={{ left: x, ...dash }} />
      ))}
      {[r.top, r.bottom].map((y, i) => (
        <div key={`h${i}`} className="absolute inset-x-0 border-t border-dashed" style={{ top: y, ...dash }} />
      ))}
      {side && <Gap axis="x" a={side.from} b={side.to} gap={side.gap} />}
      {stack && <Gap axis="y" a={stack.from} b={stack.to} gap={stack.gap} />}
    </>
  )
}

function Gap({ axis, a, b, gap }) {
  if (axis === 'x') {
    const left = Math.min(a.right, b.right) === a.right ? a.right : b.right
    const y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2
    return (
      <>
        <div className="absolute h-px" style={{ left, top: y, width: gap, background: LIME }} />
        <Tag x={left + gap / 2} y={y - 18} gap={gap} />
      </>
    )
  }
  const top = Math.min(a.bottom, b.bottom) === a.bottom ? a.bottom : b.bottom
  const x = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2
  return (
    <>
      <div className="absolute w-px" style={{ top, left: x, height: gap, background: LIME }} />
      <Tag x={x + 22} y={top + gap / 2 - 8} gap={gap} />
    </>
  )
}

const Tag = ({ x, y, gap }) => (
  <span
    className="absolute -translate-x-1/2 rounded-[3px] bg-white px-[5px] py-[3px] font-mono text-[10px] leading-none text-black tabular-nums"
    style={{ left: x, top: y, boxShadow: `inset 0 0 0 1px ${LIME}` }}
  >
    {Math.round(gap)}
  </span>
)

/* ── The information panel ── read-only key–value pairs, bottom right. */

function Panel({ sel }) {
  return (
    <aside
      aria-label="Inspector"
      className="pointer-events-auto absolute right-[clamp(16px,2.08vw,30px)] bottom-[clamp(16px,2.6vw,28px)] w-[272px] rounded-[10px] border border-[#ededed] bg-white/92 font-mono text-[11px] leading-none text-black shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)] backdrop-blur-md"
    >
      {sel?.kind === 'clover' ? (
        <CloverInfo />
      ) : sel ? (
        <Info {...describe(sel)} />
      ) : (
        <div className="p-[18px]">
          <Head title="Inspect" name="Nothing selected" />
          <p className="mt-[14px] text-[11px] leading-[1.6] text-[#8a8a8a]">
            Hover to see what’s there, click to read it. Project cards can be dragged. Esc to leave.
          </p>
        </div>
      )}
    </aside>
  )
}

function Head({ title, name }) {
  return (
    <div className="flex flex-col gap-[7px]">
      <p className="flex items-center gap-[7px] text-[10px] tracking-[0.06em] text-[#9a9a9a] uppercase">
        <span aria-hidden="true" className="size-[6px] rounded-full" style={{ background: LIME }} />
        {title}
      </p>
      <p className="truncate text-[12px] text-black">{name}</p>
    </div>
  )
}

function Info({ title, name, rows }) {
  return (
    <div className="p-[18px]">
      <Head title={title} name={name} />
      <dl className="mt-[16px] grid grid-cols-[auto_1fr] gap-x-[16px] gap-y-[10px] border-t border-[#f0f0f0] pt-[14px]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-[#9a9a9a]">{k}</dt>
            <dd className="truncate text-right tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

const deg = (v) => `${(Math.round(v * 10) / 10).toFixed(1)}°`
const n2 = (v) => (Math.round(v * 100) / 100).toFixed(2)

/* The clover's facts come from the scene itself (see CloverScene: it
   publishes its renderer, geometry and material once mounted, and its
   rotation while it turns). */
function CloverInfo() {
  const s = useClover()
  const i = s.info
  if (!i) return <Info title="Mesh" name="Clover" rows={[['Renderer', 'Loading…']]} />
  return (
    <Info
      title="Mesh"
      name={i.name}
      rows={[
        ['Renderer', i.renderer],
        ['Geometry', i.geometry],
        ['Material', i.material],
        ['Vertices', i.vertices.toLocaleString('en-US')],
        ['Triangles', i.triangles.toLocaleString('en-US')],
        ['Metalness', n2(i.metalness)],
        ['Roughness', n2(i.roughness)],
        ['Env intensity', n2(i.envIntensity)],
        ['Rotation X', deg(s.rotation.x)],
        ['Rotation Y', deg(s.rotation.y)],
        ['Rotation Z', deg(s.rotation.z)],
      ]}
    />
  )
}
