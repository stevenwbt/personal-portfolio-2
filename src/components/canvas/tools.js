/*
  The precision layer under the canvas: selection, arranging, inspecting,
  and the construction marks that show them.

  Modes (data-mode on <main>):
    browse   the portfolio as published. Pictures lean toward the cursor,
             links open, nothing is drawn over the work.
    arrange  objects can be picked up and moved, snapping to each other's
             edges and centres and to the 24u module. Undo, reset.
    inspect  objects can be selected; their real dimensions, coordinates,
             spacing and type are drawn as construction marks.

  All geometry is in world units (camera.js) and converted to the screen
  only to draw, so every number shown is a canvas measurement, the same at
  any zoom. Marks are drawn into one fixed SVG, rebuilt on the next frame
  whenever anything they depend on changes, with nothing in React on the
  pointer's path.

  Events in:  canvas:camera (zoom), scroll.
  Events out: canvas:moved (an object moved), canvas:select (detail: key).
*/

export const TOOLS = [
  { id: 'browse', name: 'Browse', key: 'V' },
  { id: 'arrange', name: 'Arrange', key: 'M' },
  { id: 'inspect', name: 'Inspect', key: 'I' },
]

const GRID = 24
const GRID_Y0 = 80 // the module's rows start 80u down (see .canvas-grid)
const SNAP_PX = 6 // snapping reach, in screen pixels
const BOTTOM = 944 // lowest edge an object may be carried to (clear of the ruler)

const INK = '#1f1f1f'
const MID = '#8c8c8c'
const FAINT = '#c9c9c9'
const SNAP = '#86ad2a'

const pad4 = (n) => (n < 0 ? '-' : '') + String(Math.abs(Math.round(n))).padStart(4, '0')
const fmt = (n) => String(Math.round(n))
const crisp = (v) => Math.round(v) + 0.5
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

/* ── SVG pieces ──────────────────────────────────────────────────────── */

const ln = (x1, y1, x2, y2, c, dash) =>
  `<line x1="${crisp(x1)}" y1="${crisp(y1)}" x2="${crisp(x2)}" y2="${crisp(y2)}" stroke="${c}"${
    dash ? ` stroke-dasharray="${dash}"` : ''
  }/>`
const box = (x, y, w, h, c, dash) =>
  `<rect x="${crisp(x)}" y="${crisp(y)}" width="${Math.round(w)}" height="${Math.round(h)}" fill="none" stroke="${c}"${
    dash ? ` stroke-dasharray="${dash}"` : ''
  }/>`
/* A print registration mark: a small ring and a cross through it. */
const reg = (x, y, c) =>
  `<circle cx="${crisp(x)}" cy="${crisp(y)}" r="3.5" fill="none" stroke="${c}"/>` +
  ln(x - 8, y, x + 8, y, c) +
  ln(x, y - 8, x, y + 8, c)
/* Corner ticks for a hover: an L at each corner. */
const corners = (x, y, w, h, c, k = 6) =>
  [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ]
    .map(([cx, cy, sx, sy]) => ln(cx, cy, cx + sx * k, cy, c) + ln(cx, cy, cx, cy + sy * k, c))
    .join('')
/* A label: mono, 10px, on a paper chip so it reads over anything. */
const CH = 6.05
const label = (x, y, text, { c = INK, anchor = 'start', bg = true } = {}) => {
  const w = text.length * CH + 6
  const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return (
    (bg
      ? `<rect x="${Math.round(left)}" y="${Math.round(y - 9)}" width="${Math.round(w)}" height="13" fill="#fff" fill-opacity="0.92"/>`
      : '') +
    `<text x="${Math.round(left + 3)}" y="${Math.round(y + 1)}" fill="${c}">${esc(text)}</text>`
  )
}
/* A dimension line with end caps and a centred value. */
const dimH = (x1, x2, y, value, c = INK) =>
  ln(x1, y, x2, y, c) +
  ln(x1, y - 3, x1, y + 3, c) +
  ln(x2, y - 3, x2, y + 3, c) +
  label((x1 + x2) / 2, y, value, { c, anchor: 'middle' })
const dimV = (x, y1, y2, value, c = INK) =>
  ln(x, y1, x, y2, c) +
  ln(x - 3, y1, x + 3, y1, c) +
  ln(x - 3, y2, x + 3, y2, c) +
  label(x, (y1 + y2) / 2 + 3, value, { c, anchor: 'middle' })

/* ── The tools ───────────────────────────────────────────────────────── */

export function createTools({
  camera,
  objects,
  moved,
  save,
  scroller,
  world,
  main,
  overlay,
  readout,
  onHistory,
}) {
  let mode = 'browse'
  let hovered = null
  let selected = null
  let drag = null // { key, dx, dy, startDx, startDy, guides, snapped }
  let history = []
  let raf = 0
  let clover = null // the chrome clover's real silhouette, measured from its pixels

  const byKey = Object.fromEntries(objects.map((o) => [o.key, o]))
  /* An object's own rotation (set as --rot, about its centre). Its box is
     its unrotated layout box, so marks drawn for it turn with it. */
  const rotOf = (key) => byKey[key]?.rot ?? 0
  const turn = (S, deg, inner) =>
    deg
      ? `<g transform="rotate(${deg} ${(S.x + S.w / 2).toFixed(1)} ${(S.y + S.h / 2).toFixed(1)})">${inner}</g>`
      : inner
  const rotText = (key) => `${rotOf(key)}°`
  const el = (key) => world().querySelector(`[data-obj="${CSS.escape(key)}"]`)

  /* An object's box in world units, including where it has been moved. */
  const boxOf = (key) => {
    const o = byKey[key]
    const node = el(key)
    if (!o || !node) return null
    const k = camera.u()
    const [dx, dy] = moved[key] ?? [0, 0]
    return {
      key,
      x: o.x + dx,
      y: o.y + dy,
      w: node.offsetWidth / k,
      h: node.offsetHeight / k,
    }
  }
  const boxes = () => objects.map((o) => boxOf(o.key)).filter(Boolean)

  /* World box to screen box. */
  const toScreen = (b) => {
    const [x, y] = camera.toScreen(b.x, b.y)
    const k = camera.u()
    return { x, y, w: b.w * k, h: b.h * k }
  }

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(draw)
  }

  /* ── Offsets, history ── */
  const apply = (key, [dx, dy]) => {
    const node = el(key)
    if (!node) return
    if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) delete moved[key]
    else moved[key] = [dx, dy]
    node.style.setProperty('--dx', dx.toFixed(2))
    node.style.setProperty('--dy', dy.toFixed(2))
    window.dispatchEvent(new Event('canvas:moved'))
  }
  const commit = (changes) => {
    if (!changes.length) return
    history.push(changes)
    save()
    onHistory(history.length, Object.keys(moved).length)
  }
  /* Undo and reset glide back; give the marks the same frames. */
  const settle = (fn) => {
    const w = world()
    w.dataset.settling = ''
    fn()
    const t0 = performance.now()
    const follow = (now) => {
      draw()
      window.dispatchEvent(new Event('canvas:moved'))
      if (now - t0 < 360) requestAnimationFrame(follow)
      else delete w.dataset.settling
    }
    requestAnimationFrame(follow)
  }
  const undo = () => {
    const last = history.pop()
    if (!last) return
    settle(() => last.forEach((c) => apply(c.key, c.from)))
    save()
    onHistory(history.length, Object.keys(moved).length)
  }
  const reset = () => {
    const changes = Object.entries(moved).map(([key, from]) => ({
      key,
      from: [...from],
      to: [0, 0],
    }))
    if (!changes.length) return
    settle(() => changes.forEach((c) => apply(c.key, c.to)))
    commit(changes)
  }

  /* ── Selection ── */
  const select = (key) => {
    if (selected === key) return
    selected = key
    window.dispatchEvent(new CustomEvent('canvas:select', { detail: key }))
    study()
    schedule()
  }

  /* The clover's study shows while Inspect has it in hand. */
  const study = () => {
    const node = el('clover')
    if (!node) return
    const on = mode === 'inspect' && (hovered === 'clover' || selected === 'clover')
    if (on) node.dataset.study = ''
    else delete node.dataset.study
  }

  /* ── Snapping ──
     The carried box's left, centre and right are tried against every other
     object's left, centre and right (and the same for top, middle, bottom);
     the nearest within reach wins. Failing that, its left or top edge takes
     the module (24u) if it is close. Alt carries freely. */
  const snapAxis = (start, size, targets, reach, gridOrigin) => {
    const mine = [start, start + size / 2, start + size]
    let best = null
    for (const t of targets) {
      for (let i = 0; i < 3; i++) {
        const d = t.v - mine[i]
        if (Math.abs(d) <= reach && (!best || Math.abs(d) < Math.abs(best.d)))
          best = { d, v: t.v, from: t }
      }
    }
    if (best) return { value: start + best.d, guide: best }
    const g = gridOrigin + Math.round((start - gridOrigin) / GRID) * GRID
    if (Math.abs(g - start) <= reach) return { value: g, grid: true }
    return { value: Math.round(start) }
  }

  /* The nearest neighbour on each side that shares some of this box's span. */
  const neighbours = (a, all) => {
    const out = {}
    for (const b of all) {
      if (b.key === a.key) continue
      const vOverlap = b.y < a.y + a.h && b.y + b.h > a.y
      const hOverlap = b.x < a.x + a.w && b.x + b.w > a.x
      if (vOverlap && b.x >= a.x + a.w && (!out.right || b.x < out.right.x)) out.right = b
      if (vOverlap && b.x + b.w <= a.x && (!out.left || b.x + b.w > out.left.x + out.left.w))
        out.left = b
      if (hOverlap && b.y >= a.y + a.h && (!out.down || b.y < out.down.y)) out.down = b
      if (hOverlap && b.y + b.h <= a.y && (!out.up || b.y + b.h > out.up.y + out.up.h)) out.up = b
    }
    return out
  }

  /* Gaps from a to its neighbours, as dashed measure lines. */
  const gaps = (a, all, c = MID) => {
    const n = neighbours(a, all)
    let s = ''
    const k = camera.u()
    const A = toScreen(a)
    const mid = (p, q) => (Math.max(p.y, q.y) + Math.min(p.y + p.h, q.y + q.h)) / 2
    const midX = (p, q) => (Math.max(p.x, q.x) + Math.min(p.x + p.w, q.x + q.w)) / 2
    if (n.right) {
      const y = camera.toScreen(0, mid(a, n.right))[1]
      const x2 = A.x + (n.right.x - a.x) * k
      s +=
        ln(A.x + A.w, y, x2, y, c, '2 2') +
        label((A.x + A.w + x2) / 2, y - 6, fmt(n.right.x - a.x - a.w), {
          c,
          anchor: 'middle',
        })
    }
    if (n.left) {
      const y = camera.toScreen(0, mid(a, n.left))[1]
      const x1 = A.x - (a.x - n.left.x - n.left.w) * k
      s +=
        ln(x1, y, A.x, y, c, '2 2') +
        label((x1 + A.x) / 2, y - 6, fmt(a.x - n.left.x - n.left.w), {
          c,
          anchor: 'middle',
        })
    }
    if (n.down) {
      const x = camera.toScreen(midX(a, n.down), 0)[0]
      const y2 = A.y + (n.down.y - a.y) * k
      s +=
        ln(x, A.y + A.h, x, y2, c, '2 2') +
        label(x + 4, (A.y + A.h + y2) / 2 + 3, fmt(n.down.y - a.y - a.h), {
          c,
        })
    }
    if (n.up) {
      const x = camera.toScreen(midX(a, n.up), 0)[0]
      const y1 = A.y - (a.y - n.up.y - n.up.h) * k
      s +=
        ln(x, y1, x, A.y, c, '2 2') +
        label(x + 4, (y1 + A.y) / 2 + 3, fmt(a.y - n.up.y - n.up.h), { c })
    }
    return s
  }

  /* ── Drawing ── */
  const ident = (key) => {
    const o = byKey[key]
    return (o.tag ? `${o.tag} / ${o.name}` : o.name).toUpperCase()
  }

  /* Typography of an object's main text, in design units, where there is
     text and the zoom shows it at its designed size. */
  const typeOf = (key) => {
    const node = el(key)?.querySelector('h1, h2, [data-type]')
    if (!node || camera.zoom < 0.9) return null
    const cs = getComputedStyle(node)
    const k = camera.u()
    const family = cs.fontFamily.split(',')[0].replace(/["']/g, '')
    return `${family} ${fmt(parseFloat(cs.fontSize) / k)}/${fmt(parseFloat(cs.lineHeight) / k)}`
  }

  const drawClover = () => {
    if (!clover) return ''
    const img = el('clover')?.querySelector('img')
    if (!img) return ''
    const r = img.getBoundingClientRect()
    const k = camera.u()
    const { x0, y0, x1, y1, cx, cy, radius } = clover
    const bx = r.left + x0 * r.width
    const by = r.top + y0 * r.height
    const bw = (x1 - x0) * r.width
    const bh = (y1 - y0) * r.height
    const ox = r.left + cx * r.width
    const oy = r.top + cy * r.height
    const rr = radius * r.width
    return (
      `<circle cx="${crisp(ox)}" cy="${crisp(oy)}" r="${rr.toFixed(1)}" fill="none" stroke="${MID}" stroke-dasharray="3 3"/>` +
      box(bx, by, bw, bh, FAINT) +
      ln(ox, by - 14, ox, by + bh + 14, MID, '4 3') +
      ln(bx - 14, oy, bx + bw + 14, oy, MID, '4 3') +
      reg(ox, oy, INK) +
      label(ox + rr * 0.72 + 4, oy - rr * 0.72, `Ø ${fmt((rr * 2) / k)}`, {
        c: MID,
      }) +
      label(bx + bw + 18, by + 10, 'SILHOUETTE', { c: INK }) +
      label(bx + bw + 18, by + 25, `${fmt(bw / k)} × ${fmt(bh / k)}`, {
        c: MID,
      }) +
      label(bx + bw + 18, by + 40, 'FROM THE IMAGE ALPHA', { c: MID }) +
      label(ox + 8, oy + 14, 'CENTROID', { c: MID, bg: false })
    )
  }

  const draw = () => {
    raf = 0
    const svg = overlay()
    if (!svg) return
    if (mode === 'browse' || !world()) {
      svg.innerHTML = ''
      writeReadout()
      return
    }
    const all = boxes()
    let s = ''

    // Hover: corner ticks (and in Inspect, its name and size).
    if (hovered && hovered !== selected && !drag) {
      const b = boxOf(hovered)
      if (b) {
        const S = toScreen(b)
        s += turn(S, rotOf(hovered), corners(S.x, S.y, S.w, S.h, MID) + box(S.x, S.y, S.w, S.h, FAINT, '1 3'))
        if (mode === 'inspect')
          s += label(S.x, S.y - 10, `${ident(hovered)}  ${fmt(b.w)} × ${fmt(b.h)}`, { c: MID })
        // Spacing between the selection and what the cursor is on.
        if (mode === 'inspect' && selected) {
          const a = boxOf(selected)
          if (a) s += gapBetween(a, b)
        }
      }
    }

    if (selected) {
      const b = boxOf(selected)
      if (b) {
        const S = toScreen(b)
        const r = rotOf(selected)
        s += turn(
          S,
          r,
          box(S.x, S.y, S.w, S.h, INK) +
            reg(S.x, S.y, INK) +
            reg(S.x + S.w, S.y, INK) +
            reg(S.x, S.y + S.h, INK) +
            reg(S.x + S.w, S.y + S.h, INK),
        )

        if (drag) {
          // Live position under the object, guides, and gaps to neighbours.
          for (const g of drag.guides) s += g
          s += gaps(b, all, MID)
          s += label(S.x, S.y + S.h + 22, `X ${pad4(b.x)}  Y ${pad4(b.y)}`, {
            c: INK,
          })
        } else if (mode === 'inspect') {
          // Dimensions outside the box, on extension lines.
          const top = S.y - 22
          const left = S.x - 22
          s += turn(
            S,
            r,
            ln(S.x, S.y - 4, S.x, top - 4, FAINT) +
              ln(S.x + S.w, S.y - 4, S.x + S.w, top - 4, FAINT) +
              ln(S.x - 4, S.y, left - 4, S.y, FAINT) +
              ln(S.x - 4, S.y + S.h, left - 4, S.y + S.h, FAINT) +
              dimH(S.x, S.x + S.w, top, fmt(b.w)) +
              dimV(left, S.y, S.y + S.h, fmt(b.h)),
          )
          s += label(S.x, S.y + S.h + 22, ident(selected))
          s += label(S.x, S.y + S.h + 37, `X ${pad4(b.x)}  Y ${pad4(b.y)}  ROT ${rotText(selected)}`, {
            c: MID,
          })
          if (!hovered || hovered === selected) s += gaps(b, all, MID)
        } else {
          s += label(S.x, S.y - 12, ident(selected))
          s += label(S.x + S.w, S.y - 12, `${fmt(b.w)} × ${fmt(b.h)}`, {
            c: MID,
            anchor: 'end',
          })
        }
      }
    }

    if (mode === 'inspect' && (hovered === 'clover' || selected === 'clover') && !drag)
      s += drawClover()

    svg.innerHTML = s
    writeReadout()
  }

  /* Horizontal and vertical gaps between two boxes, where they have one. */
  const gapBetween = (a, b) => {
    let s = ''
    const A = toScreen(a)
    const B = toScreen(b)
    const cy = (Math.max(A.y, B.y) + Math.min(A.y + A.h, B.y + B.h)) / 2
    const yLine = Number.isFinite(cy) && cy > Math.max(A.y, B.y) ? cy : B.y + B.h / 2
    if (b.x >= a.x + a.w)
      s +=
        ln(A.x + A.w, yLine, B.x, yLine, SNAP, '2 2') +
        label((A.x + A.w + B.x) / 2, yLine - 6, fmt(b.x - a.x - a.w), {
          c: INK,
          anchor: 'middle',
        })
    else if (a.x >= b.x + b.w)
      s +=
        ln(B.x + B.w, yLine, A.x, yLine, SNAP, '2 2') +
        label((B.x + B.w + A.x) / 2, yLine - 6, fmt(a.x - b.x - b.w), {
          c: INK,
          anchor: 'middle',
        })
    const cx = (Math.max(A.x, B.x) + Math.min(A.x + A.w, B.x + B.w)) / 2
    const xLine = cx > Math.max(A.x, B.x) ? cx : B.x + B.w / 2
    if (b.y >= a.y + a.h)
      s +=
        ln(xLine, A.y + A.h, xLine, B.y, SNAP, '2 2') +
        label(xLine + 4, (A.y + A.h + B.y) / 2 + 3, fmt(b.y - a.y - a.h), {
          c: INK,
        })
    else if (a.y >= b.y + b.h)
      s +=
        ln(xLine, B.y + B.h, xLine, A.y, SNAP, '2 2') +
        label(xLine + 4, (B.y + B.h + A.y) / 2 + 3, fmt(a.y - b.y - b.h), {
          c: INK,
        })
    return s
  }

  /* ── The readout: three quiet lines of real numbers ── */
  const writeReadout = () => {
    const node = readout()
    if (!node) return
    if (mode === 'browse') {
      node.innerHTML = ''
      return
    }
    const key = selected ?? hovered
    const s = scroller()
    const max = Math.max(1, s.scrollWidth - s.clientWidth)
    const pair = (k, v) => `<span><i>${k}</i>${esc(v)}</span>`
    const lines = []
    if (key) {
      const b = boxOf(key)
      lines.push(`<p class="ro-id">${esc(ident(key))}</p>`)
      const geo = [
        pair('X', pad4(b.x)),
        pair('Y', pad4(b.y)),
        pair('W', fmt(b.w)),
        pair('H', fmt(b.h)),
        pair('ROT', rotText(key)),
      ]
      lines.push(`<p>${geo.join('')}</p>`)
    } else {
      lines.push(
        `<p class="ro-id">${mode === 'arrange' ? 'Arrange — drag any object' : 'Inspect — select any object'}</p>`,
      )
    }
    const more = [
      pair('ZOOM', `${Math.round(camera.zoom * 100)}%`),
      pair('VIEW', `${Math.round((s.scrollLeft / max) * 100)}%`),
    ]
    if (key && drag) {
      const ddx = (moved[key]?.[0] ?? 0) - drag.startDx
      const ddy = (moved[key]?.[1] ?? 0) - drag.startDy
      more.unshift(
        pair('ΔX', `${ddx >= 0 ? '+' : ''}${fmt(ddx)}`),
        pair('ΔY', `${ddy >= 0 ? '+' : ''}${fmt(ddy)}`),
      )
      if (drag.snapped) more.push(`<span class="ro-snap">${esc(drag.snapped)}</span>`)
    } else if (key && mode === 'inspect') {
      const t = typeOf(key)
      if (t) more.push(pair('TYPE', t))
    }
    lines.push(`<p>${more.join('')}</p>`)
    node.innerHTML = lines.join('')
  }

  /* ── Pointer ── */
  const objectAt = (target) => target.closest?.('[data-obj]')?.dataset.obj ?? null

  // Browse: the lean. Arrange and Inspect: the hover marks.
  const lean = (node, x, y) => {
    const r = node.getBoundingClientRect()
    const px = Math.min(Math.max((x - r.left) / r.width, 0), 1)
    const py = Math.min(Math.max((y - r.top) / r.height, 0), 1)
    node.style.setProperty('--rx', `${((0.5 - py) * 14).toFixed(2)}deg`)
    node.style.setProperty('--ry', `${((px - 0.5) * 14).toFixed(2)}deg`)
  }
  const level = (key) => {
    const node = key && el(key)
    if (!node) return
    node.style.setProperty('--rx', '0deg')
    node.style.setProperty('--ry', '0deg')
  }
  const canLean = () =>
    window.matchMedia('(hover: hover)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const onMove = (e) => {
    if (drag || e.pointerType === 'touch') return
    const key = objectAt(e.target)
    if (key !== hovered) {
      if (mode === 'browse') level(hovered)
      hovered = key
      study()
      schedule()
    }
    if (mode === 'browse' && key && canLean()) {
      const node = el(key)
      if (node?.hasAttribute('data-tilt')) lean(node, e.clientX, e.clientY)
    }
  }
  const onLeave = () => {
    if (mode === 'browse') level(hovered)
    hovered = null
    study()
    schedule()
  }

  const onDown = (e) => {
    if (mode === 'browse' || e.button !== 0) return
    const key = objectAt(e.target)
    if (!key) return
    // The wall's own grab-and-pan stays out of it.
    e.stopPropagation()
    select(key)
    if (mode !== 'arrange') return
    e.preventDefault()

    const node = el(key)
    const o = byKey[key]
    const start = { x: e.clientX, y: e.clientY }
    const [dx0, dy0] = moved[key] ?? [0, 0]
    const others = boxes().filter((b) => b.key !== key)
    const xTargets = others.flatMap((b) => [b.x, b.x + b.w / 2, b.x + b.w].map((v) => ({ v, b })))
    const yTargets = others.flatMap((b) => [b.y, b.y + b.h / 2, b.y + b.h].map((v) => ({ v, b })))
    const self = boxOf(key)
    let lifted = false

    const move = (ev) => {
      const k = camera.u()
      const mx = (ev.clientX - start.x) / k
      const my = (ev.clientY - start.y) / k
      if (!lifted && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 3) return
      if (!lifted) {
        lifted = true
        node.dataset.dragging = ''
        scroller().dataset.panning = ''
        drag = { key, startDx: dx0, startDy: dy0, guides: [], snapped: null }
        hovered = null
      }
      // Straight from the pointer, in world units: no easing between.
      let x = o.x + dx0 + mx
      let y = o.y + dy0 + my
      const guides = []
      let snapped = null
      if (!ev.altKey) {
        const reach = SNAP_PX / k
        const sx = snapAxis(x, self.w, xTargets, reach, 0)
        const sy = snapAxis(y, self.h, yTargets, reach, GRID_Y0)
        x = sx.value
        y = sy.value
        const parts = []
        if (sx.guide) parts.push('EDGE X')
        else if (sx.grid) parts.push('GRID X')
        if (sy.guide) parts.push('EDGE Y')
        else if (sy.grid) parts.push('GRID Y')
        snapped = parts.join(' · ') || null
        drag.sx = sx
        drag.sy = sy
      } else {
        x = Math.round(x)
        y = Math.round(y)
        drag.sx = drag.sy = null
      }
      // Kept on the wall: never past its ends, its top, or onto the ruler.
      x = Math.min(Math.max(x, 0), camera.right - self.w)
      y = Math.min(Math.max(y, 24), BOTTOM - self.h)
      apply(key, [x - o.x, y - o.y])

      // Guides, drawn from the snapped geometry.
      const b = { ...self, x, y }
      const B = toScreen(b)
      if (drag.sx?.guide) {
        const t = drag.sx.guide.from.b
        const T = toScreen(t)
        const gx = camera.toScreen(drag.sx.guide.v, 0)[0]
        guides.push(
          ln(gx, Math.min(B.y, T.y) - 12, gx, Math.max(B.y + B.h, T.y + T.h) + 12, SNAP, '4 3'),
        )
      } else if (drag.sx?.grid) {
        guides.push(
          ln(B.x, B.y - 14, B.x, B.y - 2, SNAP) + ln(B.x, B.y + B.h + 2, B.x, B.y + B.h + 14, SNAP),
        )
      }
      if (drag.sy?.guide) {
        const t = drag.sy.guide.from.b
        const T = toScreen(t)
        const gy = camera.toScreen(0, drag.sy.guide.v)[1]
        guides.push(
          ln(Math.min(B.x, T.x) - 12, gy, Math.max(B.x + B.w, T.x + T.w) + 12, gy, SNAP, '4 3'),
        )
      } else if (drag.sy?.grid) {
        guides.push(
          ln(B.x - 14, B.y, B.x - 2, B.y, SNAP) + ln(B.x + B.w + 2, B.y, B.x + B.w + 14, B.y, SNAP),
        )
      }
      drag.guides = guides
      drag.snapped = snapped
      schedule()
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (!lifted) return
      delete node.dataset.dragging
      delete scroller().dataset.panning
      const to = moved[key] ? [...moved[key]] : [0, 0]
      drag = null
      if (to[0] !== dx0 || to[1] !== dy0) commit([{ key, from: [dx0, dy0], to }])
      schedule()
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  // Outside Browse a click never opens or operates anything: it selects.
  const onClick = (e) => {
    if (mode === 'browse') return
    if (!e.target.closest?.('[data-obj] a, [data-obj] button, [data-obj] label')) return
    // Stopped here, in capture, so the link's own handler never runs.
    e.preventDefault()
    e.stopPropagation()
  }

  /* Arrange: the arrow keys nudge the selection (1u, or 10u with Shift),
     consecutive nudges undoing as one. Cmd/Ctrl+Z undoes; Escape lets go. */
  let nudge = null
  const onKey = (e) => {
    if (
      e.target.closest?.(
        'input, textarea, select, [contenteditable], [role="slider"], [role="menu"], [role="radio"], [data-keys]',
      )
    )
      return
    if (
      (e.metaKey || e.ctrlKey) &&
      !e.shiftKey &&
      e.key.toLowerCase() === 'z' &&
      mode === 'arrange'
    ) {
      e.preventDefault()
      undo()
      return
    }
    if (e.key === 'Escape' && selected) {
      select(null)
      return
    }
    const step = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key]
    if (!step || mode !== 'arrange' || !selected || e.metaKey || e.ctrlKey || e.altKey) return
    e.preventDefault()
    const n = e.shiftKey ? 10 : 1
    const o = byKey[selected]
    const self = boxOf(selected)
    const from = moved[selected] ? [...moved[selected]] : [0, 0]
    const x = Math.min(Math.max(self.x + step[0] * n, 0), camera.right - self.w)
    const y = Math.min(Math.max(self.y + step[1] * n, 24), BOTTOM - self.h)
    const to = [x - o.x, y - o.y]
    apply(selected, to)
    const now = performance.now()
    if (
      nudge &&
      nudge.key === selected &&
      now - nudge.at < 800 &&
      history[history.length - 1] === nudge.entry
    ) {
      nudge.entry[0].to = to
      nudge.at = now
      save()
    } else {
      const entry = [{ key: selected, from, to }]
      commit(entry)
      nudge = { key: selected, at: now, entry }
    }
    schedule()
  }

  // A click on bare wall lets go of the selection.
  const onBareClick = (e) => {
    if (mode === 'browse' || objectAt(e.target)) return
    select(null)
  }

  const w = world()
  w.addEventListener('pointermove', onMove)
  w.addEventListener('pointerleave', onLeave)
  w.addEventListener('pointerdown', onDown)
  w.addEventListener('click', onClick, true)
  scroller().addEventListener('click', onBareClick)
  scroller().addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('keydown', onKey, true)
  window.addEventListener('canvas:camera', schedule)
  window.addEventListener('resize', schedule)

  /* Measure the chrome clover's real silhouette from its alpha: its tight
     bounds, its centroid, and the smallest circle about that centroid
     that holds every opaque pixel. Nothing here is drawn from imagination. */
  const cloverImg = el('clover')?.querySelector('img')
  if (cloverImg) {
    const probe = new Image()
    probe.onload = () => {
      const N = 220
      const c = document.createElement('canvas')
      c.width = c.height = N
      const g = c.getContext('2d', { willReadFrequently: true })
      g.drawImage(probe, 0, 0, N, N)
      const { data } = g.getImageData(0, 0, N, N)
      let x0 = N,
        y0 = N,
        x1 = 0,
        y1 = 0,
        sx = 0,
        sy = 0,
        n = 0
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++)
          if (data[(y * N + x) * 4 + 3] > 40) {
            x0 = Math.min(x0, x)
            x1 = Math.max(x1, x + 1)
            y0 = Math.min(y0, y)
            y1 = Math.max(y1, y + 1)
            sx += x + 0.5
            sy += y + 0.5
            n++
          }
      if (!n) return
      const cx = sx / n,
        cy = sy / n
      let r2 = 0
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++)
          if (data[(y * N + x) * 4 + 3] > 40)
            r2 = Math.max(r2, (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2)
      clover = {
        x0: x0 / N,
        y0: y0 / N,
        x1: x1 / N,
        y1: y1 / N,
        cx: cx / N,
        cy: cy / N,
        radius: Math.sqrt(r2) / N,
      }
    }
    probe.src = cloverImg.currentSrc || cloverImg.src
  }

  onHistory(0, Object.keys(moved).length)

  return {
    setMode(next) {
      if (mode === 'browse') objects.forEach((o) => level(o.key))
      mode = next
      if (mode === 'browse') select(null)
      study()
      draw()
    },
    select,
    get selected() {
      return selected
    },
    boxOf,
    bounds() {
      const all = boxes()
      const x = Math.min(...all.map((b) => b.x))
      const y = Math.min(...all.map((b) => b.y))
      return {
        x,
        y,
        w: Math.max(...all.map((b) => b.x + b.w)) - x,
        h: Math.max(...all.map((b) => b.y + b.h)) - y,
      }
    },
    undo,
    reset,
    destroy() {
      cancelAnimationFrame(raf)
      w.removeEventListener('pointermove', onMove)
      w.removeEventListener('pointerleave', onLeave)
      w.removeEventListener('pointerdown', onDown)
      w.removeEventListener('click', onClick, true)
      scroller()?.removeEventListener('click', onBareClick)
      scroller()?.removeEventListener('scroll', schedule)
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('canvas:camera', schedule)
      window.removeEventListener('resize', schedule)
      main()?.removeAttribute('data-lod')
    },
  }
}
