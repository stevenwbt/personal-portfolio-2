import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import card from '../assets/home2/id/card.webp'
import passport from '../assets/home2/id/passport.webp'
import childhood from '../assets/home2/id/childhood.webp'
import jakarta from '../assets/home2/id/jakarta.webp'
import seattle from '../assets/home2/id/seattle.webp'
import perfume from '../assets/home2/id/perfume.webp'

/*
  The homepage's ID collage, rebuilt from its pieces so each one can be
  pressed: a press brings it to the top of the pile and tips it a little the
  other way from how it's lying, then it swings back to where it was. It stays
  on top until another piece is pressed. A green note pops up above it with a
  line about the picture, and fades a few seconds later.

  Positions and stacking order are measured off the flattened artwork
  (assets/images/Homepage-identification.png, 2142×2193): every piece sits in
  it at 1.5× its own export, so left/top/width below are that placement as
  percentages of the canvas, and the order is bottom to top. Each export
  already carries its own tilt; `tilt` is how far to turn it on a press,
  chosen against that tilt (the passport leans left, so it swings right).
*/
const PIECES = [
  {
    key: 'card',
    src: card,
    w: 882,
    h: 496,
    left: 0,
    top: 66.074,
    width: 61.765,
    tilt: -4,
    label: 'ID card: Steven Heng, Seattle, product designer',
    note: 'I’m a product designer',
  },
  {
    key: 'passport',
    src: passport,
    w: 533,
    h: 587,
    left: 7.516,
    top: 23.985,
    width: 37.325,
    tilt: 14,
    label: 'Passport photo of Steven on green',
    note: 'That’s me :p',
  },
  {
    key: 'childhood',
    src: childhood,
    w: 546,
    h: 525,
    left: 61.765,
    top: 28.317,
    width: 38.235,
    tilt: -13,
    label: 'Childhood photo with a sparkler',
    note: 'Baggy clothes since birth #trendsetter',
  },
  {
    key: 'jakarta',
    src: jakarta,
    w: 361,
    h: 451,
    left: 46.639,
    top: 18.194,
    width: 25.28,
    tilt: 12,
    label: 'Jakarta postage stamp',
    note: 'Born and raised in Indonesia',
  },
  {
    key: 'seattle',
    src: seattle,
    w: 572,
    h: 540,
    left: 16.527,
    top: 0,
    width: 40.056,
    tilt: 12,
    label: 'Seattle, Washington stamp',
    note: 'Currently based in Seattle',
  },
  {
    key: 'perfume',
    src: perfume,
    w: 314,
    h: 406,
    left: 39.776,
    top: 46.238,
    width: 21.989,
    tilt: 6,
    label: 'Weighing out perfume',
    note: 'I make fragrances!',
  },
]

function Piece({ p, raise, onPress }) {
  const ref = useRef(null)

  const press = () => {
    const el = ref.current
    if (!el) return
    el.style.zIndex = String(raise())
    onPress(p)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.killTweensOf(el)
    gsap
      .timeline()
      // A quick squash as it's pressed, a swing over, then back to rest.
      .to(el, { scale: 0.96, duration: 0.08, ease: 'power2.out' })
      .to(el, { rotation: p.tilt, scale: 1.02, duration: 0.35, ease: 'back.out(2)' })
      .to(el, { rotation: 0, scale: 1, duration: 1, ease: 'elastic.out(1, 0.4)' }, '+=0.15')
  }

  return (
    <button
      ref={ref}
      type="button"
      data-piece={p.key}
      onClick={press}
      aria-label={`Tilt: ${p.label}`}
      className="absolute block cursor-pointer p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      style={{ left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%` }}
    >
      <img
        src={p.src}
        alt=""
        width={p.w}
        height={p.h}
        decoding="async"
        draggable="false"
        className="block h-auto w-full select-none"
      />
    </button>
  )
}

const HOLD = 2.6 // seconds a note stays up

export default function IdCollage({ className = '', layout = {} }) {
  // `layout` nudges pieces away from the flattened artwork's arrangement,
  // e.g. { card: { left: 46 } }, in the same percentages.
  const pieces = PIECES.map((p) => ({ ...p, ...layout[p.key] }))
  // The pile's current top; each press puts its piece one above it.
  const top = useRef(PIECES.length)
  const raise = () => ++top.current

  // One note, moved to whichever piece was pressed last.
  const noteRef = useRef(null)
  const hide = useRef(null)
  const showNote = (p) => {
    const el = noteRef.current
    if (!el) return
    el.textContent = p.note
    // Centred over the piece's top edge, but kept inside the collage so a
    // note on an edge piece doesn't run off the page.
    const box = el.parentElement.offsetWidth
    const w = el.offsetWidth
    const cx = ((p.left + p.width / 2) / 100) * box
    el.style.left = `${Math.min(Math.max(cx - w / 2, 0), box - w)}px`
    el.style.top = `${p.top}%`
    hide.current?.kill()
    gsap.killTweensOf(el)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(el, { autoAlpha: 1, yPercent: -100, y: -10 })
    } else {
      gsap.fromTo(
        el,
        { autoAlpha: 0, yPercent: -100, y: -2, scale: 0.85 },
        { autoAlpha: 1, y: -10, scale: 1, duration: 0.35, ease: 'back.out(2.5)' },
      )
    }
    hide.current = gsap.delayedCall(HOLD, () =>
      gsap.to(el, { autoAlpha: 0, y: -14, duration: 0.3, ease: 'power1.in' }),
    )
  }
  useEffect(() => () => hide.current?.kill(), [])

  return (
    <div
      role="group"
      data-collage
      aria-label="A collage: Steven’s portrait on green, a Seattle stamp, a Jakarta postage stamp, a childhood photo with a sparkler, perfume being weighed, and a card reading “Steven Heng, Seattle, product designer”"
      className={`relative aspect-[2142/2193] ${className}`}
    >
      {pieces.map((p) => (
        <Piece key={p.key} p={p} raise={raise} onPress={showNote} />
      ))}
      {/* Above every piece, however many presses have stacked them. */}
      <p
        ref={noteRef}
        aria-live="polite"
        className="pointer-events-none invisible absolute z-[1000] bg-clover px-[0.7em] py-[0.45em] text-[clamp(12px,1vw,15px)] leading-none tracking-[-0.01em] whitespace-nowrap text-black opacity-0"
      />
    </div>
  )
}
