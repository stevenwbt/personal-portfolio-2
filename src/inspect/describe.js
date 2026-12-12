/*
  What Inspect can select, and what it says about each kind. Everything is
  measured from the live page (bounding rects, computed styles, the media's
  own intrinsic size), never written in by hand.
*/

/* Never inspected: the tools themselves, and the top bar, which keeps
   working as navigation while Inspect is on. */
export const EXEMPT = '[data-inspect-ui], [data-home-nav]'

/* The nearest element (up to `stop`) that holds text of its own. */
function textHolder(t, stop) {
  for (let el = t, depth = 0; el && el !== stop && el !== document.body && depth < 4; el = el.parentElement, depth++) {
    for (const n of el.childNodes) if (n.nodeType === Node.TEXT_NODE && n.textContent.trim()) return el
  }
  return null
}

/* The target under the pointer, as something inspectable, or null. */
export function resolve(t) {
  if (!(t instanceof Element) || t.closest(EXEMPT) || !t.closest('#smooth-content')) return null
  const clover = t.closest('[data-inspect="clover"]')
  if (clover) return { kind: 'clover', el: clover }
  const card = t.closest('[data-inspect="card"]')
  if (card) {
    // A card's title and year are type; its picture is the card.
    const text = textHolder(t, card)
    return text ? { kind: 'text', el: text } : { kind: 'card', el: card }
  }
  const media = t.closest('img, video')
  if (media) return { kind: 'image', el: media }
  const text = textHolder(t)
  return text ? { kind: 'text', el: text } : null
}

const px = (v) => `${Math.round(v * 10) / 10}px`
const n2 = (v) => (Math.round(v * 100) / 100).toString()
const size = (w, h) => `${Math.round(w)} × ${Math.round(h)}`

/* The last 30-odd characters of text, for a name. */
const excerpt = (s) => {
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length > 34 ? `“${t.slice(0, 32)}…”` : `“${t}”`
}

function format(src) {
  if (!src) return '—'
  const data = src.match(/^data:image\/([a-z+]+)/i)
  if (data) return data[1].replace('+xml', '').toUpperCase()
  try {
    const ext = new URL(src, window.location.href).pathname.split('.').pop()
    return ext ? ext.toUpperCase() : '—'
  } catch {
    return '—'
  }
}

const fileName = (src) => {
  if (!src || src.startsWith('data:')) return 'Inline asset'
  try {
    return decodeURIComponent(new URL(src, window.location.href).pathname.split('/').pop())
  } catch {
    return src
  }
}

function describeText(el) {
  const cs = getComputedStyle(el)
  const fs = parseFloat(cs.fontSize)
  const lh = cs.lineHeight === 'normal' ? null : parseFloat(cs.lineHeight)
  const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing)
  const family = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim()
  return {
    title: 'Text',
    name: `<${el.tagName.toLowerCase()}> ${excerpt(el.textContent)}`,
    rows: [
      ['Font family', family],
      ['Font size', `${px(fs)} · ${n2(fs / 16)}rem`],
      ['Font weight', cs.fontWeight],
      ['Line height', lh ? `${px(lh)} · ${n2(lh / fs)}` : 'normal'],
      ['Letter spacing', ls ? `${px(ls)} · ${n2(ls / fs)}em` : '0'],
    ],
  }
}

function describeImage(el) {
  const r = el.getBoundingClientRect()
  const video = el.tagName === 'VIDEO'
  const src = el.currentSrc || el.src
  const iw = video ? el.videoWidth : el.naturalWidth
  const ih = video ? el.videoHeight : el.naturalHeight
  return {
    title: video ? 'Video' : 'Image',
    name: fileName(src),
    rows: [
      ['Rendered', size(r.width, r.height)],
      ['Intrinsic', iw ? size(iw, ih) : '—'],
      ['Format', format(src)],
    ],
  }
}

/* Gaps from a card to its nearest neighbours, sideways and below/above. */
export function neighbours(el) {
  const r = el.getBoundingClientRect()
  let side = null
  let stack = null
  for (const o of document.querySelectorAll('[data-inspect="card"]')) {
    if (o === el) continue
    const q = o.getBoundingClientRect()
    const overlapY = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 0
    const overlapX = Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0
    if (overlapY && !overlapX) {
      const gap = q.left >= r.right ? q.left - r.right : r.left - q.right
      if (gap >= 0 && (!side || gap < side.gap)) side = { gap, from: r, to: q }
    }
    if (overlapX && !overlapY) {
      const gap = q.top >= r.bottom ? q.top - r.bottom : r.top - q.bottom
      if (gap >= 0 && (!stack || gap < stack.gap)) stack = { gap, from: r, to: q }
    }
  }
  return { side, stack }
}

const offset = (el) => {
  const [x = 0, y = 0] = (el.style.translate || '').split(' ').map((v) => parseFloat(v) || 0)
  return { x, y }
}

function describeCard(el) {
  const r = el.getBoundingClientRect()
  const media = el.firstElementChild
  const ratio = media?.style.aspectRatio
  const { side, stack } = neighbours(el)
  const o = offset(el)
  const rows = [
    ['Size', size(r.width, r.height)],
    ['Position', `${Math.round(r.left + window.scrollX)}, ${Math.round(r.top + window.scrollY)}`],
    ['Aspect ratio', `${n2(r.width / r.height)} : 1${ratio ? ` · media ${ratio.replace(/\s/g, '')}` : ''}`],
    ['Gap ↔', side ? px(side.gap) : '—'],
    ['Gap ↕', stack ? px(stack.gap) : '—'],
  ]
  if (o.x || o.y) rows.push(['Moved', `${o.x > 0 ? '+' : ''}${Math.round(o.x)}, ${o.y > 0 ? '+' : ''}${Math.round(o.y)}`])
    // The card's own title, as rendered (titles can be multi-line JSX).
  const name = el.querySelector('p')?.textContent.replace(/\s+/g, ' ').trim() || 'Card'
  return { title: 'Project card', name, rows }
}

export function describe({ kind, el }) {
  if (kind === 'text') return describeText(el)
  if (kind === 'image') return describeImage(el)
  if (kind === 'card') return describeCard(el)
  return null
}
