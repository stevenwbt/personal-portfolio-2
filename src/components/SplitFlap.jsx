import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/*
  An old departures board: a fixed row of flap tiles, as many as the longest
  phrase, that flips from one phrase to the next.

  Each tile is the classic four pieces: the top half of the new character and
  the bottom half of the old one stay still, while a flap carrying the old top
  falls forward and a flap carrying the new bottom drops into place. A tile
  runs through a few random characters before it lands, and the tiles start a
  beat apart from left to right, so the row clatters rather than swaps.

  Everything is driven on the DOM directly (no React state per flip). Under
  reduced motion the tiles just change.
*/

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ.'
const STEP = 0.07 // seconds per flip
const TILE_DELAY = 0.035 // seconds between neighbouring tiles starting

const upper = (s) => s.toUpperCase()

/* One half of a tile, showing the top or bottom of `char`. */
const half = (part) => {
  const el = document.createElement('span')
  el.className = `flap-half flap-${part}`
  const glyph = document.createElement('span')
  glyph.className = 'flap-glyph'
  el.appendChild(glyph)
  return el
}

function buildTile() {
  const tile = document.createElement('span')
  tile.className = 'flap-tile'
  const top = half('top')
  const bottom = half('bottom')
  const flapTop = half('top')
  const flapBottom = half('bottom')
  flapTop.classList.add('flap-fold')
  flapBottom.classList.add('flap-fold')
  tile.append(top, bottom, flapTop, flapBottom)
  gsap.set([flapTop, flapBottom], { autoAlpha: 0 })
  return { tile, top, bottom, flapTop, flapBottom, char: ' ' }
}

const show = (piece, char) => {
  piece.firstChild.textContent = char
}

/* Flip a tile from its current character to `to`, as part of timeline `tl`. */
function flipTo(t, to, at, tl) {
  const from = t.char
  if (from === to) return
  const path = []
  const spins = 3 + Math.floor(Math.random() * 6)
  for (let i = 0; i < spins; i++) path.push(CHARSET[Math.floor(Math.random() * CHARSET.length)])
  path.push(to)

  let prev = from
  path.forEach((next, n) => {
    const start = at + n * STEP
    const a = prev
    tl.call(
      () => {
        show(t.top, next)
        show(t.bottom, a)
        show(t.flapTop, a)
        show(t.flapBottom, next)
      },
      null,
      start,
    )
    tl.fromTo(
      t.flapTop,
      { autoAlpha: 1, rotationX: 0 },
      { rotationX: -90, duration: STEP / 2, ease: 'power1.in', immediateRender: false },
      start,
    )
    tl.set(t.flapTop, { autoAlpha: 0 }, start + STEP / 2)
    tl.fromTo(
      t.flapBottom,
      { autoAlpha: 1, rotationX: 90 },
      { rotationX: 0, duration: STEP / 2, ease: 'power1.out', immediateRender: false },
      start + STEP / 2,
    )
    tl.call(
      () => {
        show(t.bottom, next)
        gsap.set(t.flapBottom, { autoAlpha: 0 })
      },
      null,
      start + STEP,
    )
    prev = next
  })
  t.char = to
}

export default function SplitFlap({ phrases, hold = 2.6, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const row = ref.current
    if (!row) return
    const length = Math.max(...phrases.map((p) => p.length))
    const tiles = Array.from({ length }, buildTile)
    row.replaceChildren(...tiles.map((t) => t.tile))

    const cell = (phrase, i) => upper(phrase[i] ?? ' ')
    const setInstant = (phrase) =>
      tiles.forEach((t, i) => {
        t.char = cell(phrase, i)
        ;[t.top, t.bottom, t.flapTop, t.flapBottom].forEach((p) => show(p, t.char))
      })

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInstant(phrases[0])
      return () => row.replaceChildren()
    }

    let i = 0
    let tl
    const play = () => {
      const phrase = phrases[i]
      tl = gsap.timeline({
        onComplete: () => {
          i = (i + 1) % phrases.length
          play()
        },
      })
      tiles.forEach((t, n) => flipTo(t, cell(phrase, n), n * TILE_DELAY, tl))
      tl.to({}, { duration: hold })
    }
    setInstant('')
    play()

    return () => {
      tl?.kill()
      row.replaceChildren()
    }
  }, [phrases, hold])

  return <span ref={ref} aria-hidden="true" className={`flap-row ${className}`} />
}
