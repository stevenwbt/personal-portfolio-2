import { useCallback, useEffect, useRef, useState } from 'react'
import SquareTrail from '../components/SquareTrail'
import { createCamera } from '../components/canvas/camera'
import {
  arriving,
  CanvasChrome,
  DESKTOP,
  placeIn,
  readMoved,
  travel,
  useCanvasBehaviour,
  useCanvasSource,
  useCanvasTools,
  useMedia,
  useTravel,
} from '../components/canvas/wall'
import Chronology from '../components/about-canvas/Chronology'
import { MONO, MONO_MUTED } from '../components/about-canvas/ui'
import {
  EMAIL,
  ESSENTIALS,
  FEEL,
  HELLO,
  INTERESTS,
  PERSPECTIVES,
} from '../data/about-canvas'
import { RESUME_URL } from '../data/stage'
import portraitMounted from '../assets/canvas/portrait-mounted.png'
import idCard from '../assets/home2/id/card.webp'
import childhood from '../assets/home2/id/childhood.webp'
import signature from '../assets/about-next/signature.png'
import nightPortrait from '../assets/about-next/portrait.png'
import huddle from '../assets/about-next/huddle.png'
import perfumeBench from '../assets/about-next/perfume.png'
import badminton from '../assets/about-next/badminton.png'
import poodle from '../assets/about-next/poodle.png'
import googleTeam from '../assets/about/peek-google.jpg'
import bottle from '../assets/luckruns/bottles/bottle-7.jpg'
import wordmark from '../assets/images/thanks-for-steing.svg'

/*
  About, as the next stretch of the canvas wall: A Study of Sté.

  If the Work wall is a collection of what I make, this one is a
  collection of what makes me: artifacts, studies, places and notes, each
  hung on its own, annotated in the same indexed collection as the work
  (FIG., ARCH., NOTE., REC.).

  It shares everything with the Work wall (components/canvas/wall.jsx):
  the unit, the camera, the ruler and map, Browse / Arrange / Inspect with
  their construction marks, and the travel between the two. Only the
  objects are its own.

  ── The grid ──
  Design units (u) as on Work: the frame is 1024u tall; columns every 120u
  from a 72u margin, rows every 24u. Each section starts on a column with a
  small index (01 / …) at y 136, and its first object hangs from y 172, so
  every section opens on the same line. The wall is wider than any window
  on purpose: a sliver of the next section is always in view at the edge.

  ── Sections ──
  REGIONS are the ruler's four stops: invisible spans across each
  section's extent, so a stop centres the whole section, not one object.
*/

export const ABOUT_PATH = '/canvas/about'
const STORE_KEY = 'ste:about-at'
const MOVED_KEY = 'ste:about-moved'

const REGIONS = [
  { id: 'introduction', name: 'Introduction', x0: 0, x1: 1896 },
  { id: 'experience', name: 'Experience', x0: 1964, x1: 3024 },
  { id: 'interests', name: 'Personal interests', x0: 3064, x1: 4224 },
  { id: 'contact', name: 'Contact', x0: 4284, x1: 4896 },
]
const LABELS = REGIONS.map((r) => r.name)
/* A stop frames at most one window's worth of its section, from its
   start: a wide section opens on its beginning, with the next part of it
   (or the next section) just showing at the right edge. */
const VIEW = 1464

const FIGURES = {
  night: {
    src: nightPortrait,
    tag: 'FIG. 03',
    name: 'After hours',
    alt: 'Steven at night on a bridge, city lights behind him',
  },
  google: {
    src: googleTeam,
    tag: 'FIG. 04',
    name: 'Capstone, with Google',
    alt: 'The capstone team standing around a large Google sign in an office',
  },
  huddle: {
    src: huddle,
    tag: 'FIG. 05',
    name: 'The huddle',
    alt: 'Five friends in ski helmets and goggles huddled in a circle, seen from below against a blue sky',
  },
}

/* The wall, in reading order (also the phone's order). */
const OBJECTS = [
  // ── 01 Introduction
  { kind: 'kicker', key: 'k-01', num: '01', name: 'A study of Sté', x: 72, y: 136, w: 360 },
  { kind: 'hello', key: 'hello', name: 'Headline', x: 72, y: 172, w: 672 },
  { kind: 'copy', key: 'hello-copy', tag: 'NOTE. 01', name: 'Introduction', x: 72, y: 364, w: 552 },
  {
    kind: 'photo',
    key: 'portrait',
    tag: 'FIG. 01',
    name: 'Self portrait',
    note: 'On green, in black and white.',
    src: portraitMounted,
    alt: 'Steven in glasses, a black-and-white passport photo on a lime green ground, in a cream mount',
    ratio: 533 / 587,
    x: 84,
    y: 588,
    w: 228,
    rot: -1.5,
  },
  {
    kind: 'photo',
    key: 'childhood',
    tag: 'FIG. 02',
    name: 'Early years',
    note: 'Baggy clothes since birth.',
    src: childhood,
    alt: 'Steven as a small child holding a lit sparkler, in black and white inside a tilted green frame',
    ratio: 546 / 525,
    x: 384,
    y: 604,
    w: 228,
  },

  // Perspectives belong to the introduction: a second reading of the same
  // person, so they share its index rather than opening a new section.
  { kind: 'lens', key: 'lens', name: 'Read this as', x: 768, y: 172, w: 504 },
  { kind: 'lens-figure', key: 'lens-figure', name: 'Perspective figure', x: 1368, y: 196, w: 240 },
  { kind: 'essentials', key: 'essentials', tag: 'NOTE. 02', name: 'The essentials', x: 1680, y: 172, w: 216 },

  // ── 02 Experience and education
  { kind: 'kicker', key: 'k-03', num: '02', name: 'Experience and education', x: 2016, y: 136, w: 420 },
  { kind: 'chronology', key: 'chronology', tag: 'ARCH. 01', name: 'Chronology', x: 2016, y: 196, w: 960 },

  // ── 03 Outside the pixels
  // The thesis and its paragraph on the left; the evidence hung beside
  // them: badminton above fragrance, the bottle beside.
  { kind: 'kicker', key: 'k-04', num: '03', name: 'Outside the pixels', x: 3096, y: 136, w: 360 },
  { kind: 'feel', key: 'feel', name: 'Thesis', x: 3096, y: 172, w: 456 },
  { kind: 'interest', key: 'interests-intro', name: 'Into it', x: 3096, y: 324, w: 456 },
  {
    kind: 'photo',
    key: 'maple',
    tag: 'FIG. 06',
    name: 'Maple',
    note: 'Art director.',
    src: poodle,
    alt: 'Maple, a toy poodle with a bow, sitting on a table',
    ratio: 662 / 650,
    x: 3108,
    y: 676,
    w: 156,
    rot: -2,
  },
  {
    kind: 'photo',
    key: 'badminton',
    tag: 'FIG. 07',
    name: 'Badminton',
    note: 'Since I was nine.',
    src: badminton,
    alt: 'Steven mid-smash on an indoor badminton court',
    ratio: 730 / 520,
    x: 3648,
    y: 172,
    w: 312,
  },
  {
    kind: 'photo',
    key: 'bench',
    tag: 'FIG. 08',
    name: 'Fragrance',
    note: 'Another medium for designing an experience.',
    src: perfumeBench,
    alt: 'Measuring fragrance oil into a glass bottle on a digital scale, surrounded by small vials',
    ratio: 642 / 650,
    x: 3696,
    y: 532,
    w: 252,
  },
  {
    kind: 'photo',
    key: 'bottle',
    tag: 'FIG. 09',
    name: 'LR #7',
    note: 'Blended 05/26.',
    src: bottle,
    alt: 'A Luckruns bottle labelled LR #7, blended 05/26',
    ratio: 900 / 1200,
    x: 4056,
    y: 316,
    w: 156,
    rot: 1.5,
  },

  // ── 04 Contact
  { kind: 'kicker', key: 'k-05', num: '04', name: 'Contact', x: 4356, y: 380, w: 360 },
  { kind: 'signoff', key: 'signoff', name: 'Sign-off', x: 4356, y: 416, w: 420 },
  {
    kind: 'photo',
    key: 'id-card',
    tag: 'NOTE. 03',
    name: 'Identification',
    note: 'Filled in by hand.',
    src: idCard,
    alt: 'A form filled in by hand: name Steven Heng, city Seattle, role product designer',
    ratio: 882 / 496,
    x: 4356,
    y: 652,
    w: 300,
    rot: -2,
  },
  {
    kind: 'photo',
    key: 'signature',
    tag: 'NOTE. 04',
    name: 'Signature',
    src: signature,
    alt: 'Steven Heng’s signature',
    ratio: 736 / 552,
    x: 4720,
    y: 664,
    w: 144,
    flat: true,
  },
]

const RIGHT = Math.max(...OBJECTS.map((o) => o.x + o.w)) + 120
const HEIGHT = 1024

const MOVED = typeof window === 'undefined' ? {} : readMoved(MOVED_KEY)
const place = placeIn(MOVED)

/* ── Type ── */
const TAG =
  'font-mono text-[max(10.5px,calc(13*var(--k)))] leading-none tracking-[-0.01em] text-[#757575] uppercase'
const NOTE = 'text-[max(13px,calc(16*var(--k)))] leading-[1.3] tracking-[-0.01em] text-[#6b6b6b]'
const BODY = 'text-[max(16px,calc(20*var(--k)))] leading-[1.45] tracking-[-0.01em] text-[#444]'
const LINK =
  'text-[#111] underline decoration-[#cfcfcf] underline-offset-[4px] transition-colors duration-150 hover:decoration-[#86ad2a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]'

const Caption = ({ tag, name, note }) => (
  <figcaption className="mt-[calc(14*var(--k))]">
    <p className={`${TAG} md:whitespace-nowrap`}>
      <span data-shape="text">
        <span className="lod-tag">{tag} / </span>
        {name}
      </span>
    </p>
    {note && <p className={`lod-desc mt-[calc(6*var(--k))] ${NOTE}`}>{note}</p>}
  </figcaption>
)

/* ── Objects ──────────────────────────────────────────────────────────── */

function Kicker({ o }) {
  return (
    <p data-obj={o.key} className={`obj ${TAG}`} style={place(o)}>
      <span data-shape="text">
        <span className="text-[#111]">{o.num}</span> / {o.name}
      </span>
    </p>
  )
}

function Photo({ o }) {
  return (
    <figure
      data-obj={o.key}
      data-tilt={o.flat ? undefined : ''}
      className="obj w-[70%] max-w-[300px] even:self-end"
      style={place(o)}
    >
      <img
        src={o.src}
        alt={o.alt}
        draggable="false"
        loading="lazy"
        decoding="async"
        data-shape="picture"
        style={{ aspectRatio: o.ratio }}
        className={`block h-auto w-full ${o.flat ? '' : 'object-cover'}`}
      />
      <Caption tag={o.tag} name={o.name} note={o.note} />
    </figure>
  )
}

function Hello({ o }) {
  return (
    <section data-obj={o.key} aria-labelledby="about-hello" className="obj" style={place(o)}>
      <h1
        id="about-hello"
        className="text-[clamp(34px,10vw,48px)] leading-[1.08] font-normal tracking-[-0.02em] text-black md:text-[calc(46*var(--k))] md:leading-[calc(52*var(--k))]"
      >
        {/* Set lines on desktop; on a phone it wraps as a sentence. */}
        {HELLO.lines.map((l, i) => (
          <span key={l}>
            {i > 0 && ' '}
            <span data-shape="text" className="md:block md:w-fit">
              {l}
            </span>
          </span>
        ))}
      </h1>
    </section>
  )
}

function HelloCopy({ o }) {
  return (
    <div data-obj={o.key} className="obj" style={place(o)}>
      <div data-type className={`flex flex-col gap-[calc(14*var(--k))] ${BODY}`}>
        {HELLO.copy.map((t, i) => (
          <p key={i} data-shape="text" className={i === 0 ? 'text-[#111]' : ''}>
            {t}
          </p>
        ))}
      </div>
    </div>
  )
}

/* The perspective index and the words it controls. Every version is
   rendered, stacked in one cell, so the block is always as tall as its
   longest version: choosing one never moves the index or anything else. */
function Lens({ o, active, onChoose }) {
  const listRef = useRef(null)
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const i = PERSPECTIVES.findIndex((p) => p.id === active)
    const next = PERSPECTIVES[(i + step + PERSPECTIVES.length) % PERSPECTIVES.length]
    onChoose(next.id)
    listRef.current?.querySelector(`[data-id="${next.id}"]`)?.focus()
  }
  return (
    <section data-obj={o.key} aria-labelledby="lens-label" className="obj" style={place(o)}>
      <p id="lens-label" className={TAG}>
        <span data-shape="text">Read this as</span>
      </p>
      <div
        ref={listRef}
        role="radiogroup"
        aria-labelledby="lens-label"
        onKeyDown={onKeyDown}
        className="mt-[calc(14*var(--k))] flex flex-col"
      >
        {PERSPECTIVES.map((p, i) => {
          const on = p.id === active
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              data-id={p.id}
              data-no-pan
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onChoose(p.id)}
              className="group/lens flex w-fit items-baseline gap-[calc(14*var(--k))] py-[calc(4*var(--k))] text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#111]"
            >
              <span
                className={`${TAG} w-[calc(22*var(--k))] transition-colors duration-200 ${on ? 'text-[#111]' : ''}`}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <span
                data-shape="text"
                className={`relative text-[max(22px,calc(32*var(--k)))] leading-[1.15] tracking-[-0.02em] transition-colors duration-200 ${
                  on ? 'text-[#111]' : 'text-[#c2c2c2] group-hover/lens:text-[#757575]'
                }`}
              >
                {p.label}
                {/* The underline draws in from the left; the index never moves. */}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 -bottom-[calc(2*var(--k))] left-0 h-[calc(2*var(--k))] min-h-[1.5px] origin-left bg-[#b5e640] transition-transform duration-300 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${
                    on ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </span>
            </button>
          )
        })}
      </div>

      <div aria-live="polite" className="mt-[calc(36*var(--k))] grid">
        {PERSPECTIVES.map((p) => {
          const on = p.id === active
          return (
            <div
              key={p.id}
              aria-hidden={!on}
              className={`col-start-1 row-start-1 transition-[opacity,translate,visibility] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${
                on ? 'visible translate-y-0 opacity-100 delay-75' : 'invisible translate-y-[6px] opacity-0'
              }`}
            >
              <h2
                data-type
                className="text-[max(19px,calc(24*var(--k)))] leading-[1.2] font-normal tracking-[-0.02em] text-[#111]"
              >
                <span data-shape="text">{p.heading}</span>
              </h2>
              <div className={`mt-[calc(14*var(--k))] flex flex-col gap-[calc(12*var(--k))] ${BODY}`}>
                {p.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function LensFigure({ o, active }) {
  const id = PERSPECTIVES.find((p) => p.id === active).figure
  const f = FIGURES[id]
  return (
    <figure data-obj={o.key} data-tilt className="obj w-[70%] max-w-[300px] self-end" style={place(o)}>
      <div data-shape="picture" className="relative aspect-[6/5] overflow-hidden bg-[#f1f1ef]">
        {Object.entries(FIGURES).map(([k, g]) => (
          <img
            key={k}
            src={g.src}
            alt={k === id ? g.alt : ''}
            aria-hidden={k !== id}
            draggable="false"
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 size-full object-cover transition-opacity duration-400 motion-reduce:transition-none ${
              k === id ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </div>
      <Caption tag={f.tag} name={f.name} />
    </figure>
  )
}

function Essentials({ o }) {
  return (
    <aside data-obj={o.key} aria-label="The essentials" className="obj" style={place(o)}>
      <p className={TAG}>
        <span data-shape="text">
          <span className="lod-tag">{o.tag} / </span>
          {o.name}
        </span>
      </p>
      <dl className="mt-[calc(16*var(--k))] flex flex-col gap-[calc(12*var(--k))] border-t border-[#e6e6e6] pt-[calc(14*var(--k))]">
        {ESSENTIALS.map((e) => (
          <div key={e.k}>
            <dt className={MONO_MUTED}>{e.k}</dt>
            <dd
              data-shape="text"
              className="mt-[calc(5*var(--k))] text-[max(14px,calc(18*var(--k)))] leading-[1.3] tracking-[-0.01em] text-[#111]"
            >
              {e.v}
            </dd>
          </div>
        ))}
        <div className="flex flex-col gap-[calc(8*var(--k))] border-t border-[#e6e6e6] pt-[calc(14*var(--k))]">
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${MONO} w-fit ${LINK}`}
          >
            Résumé ↗
          </a>
          <a href={`mailto:${EMAIL}`} className={`${MONO} w-fit normal-case ${LINK}`}>
            {EMAIL}
          </a>
        </div>
      </dl>
    </aside>
  )
}

function ChronologyObj({ o }) {
  return (
    <section data-obj={o.key} aria-label="Experience and education" className="obj" style={place(o)}>
      {/* A ruler on desktop; on a phone, an expandable list (no sideways scroll). */}
      <div data-shape="picture">
        <Chronology />
      </div>
    </section>
  )
}

function Feel({ o }) {
  return (
    <div data-obj={o.key} className="obj" style={place(o)}>
      <p
        data-type
        className="text-[max(22px,calc(30*var(--k)))] leading-[1.18] tracking-[-0.02em] text-[#111]"
      >
        <span data-shape="text">{FEEL}</span>
      </p>
    </div>
  )
}

/* A few lines of words on the wall, optionally under a heading: the
   paragraph under 04's thesis. */
function Interest({ o }) {
  const { heading, text } = INTERESTS[o.key]
  const id = `interest-${o.key}`
  return (
    <section data-obj={o.key} aria-labelledby={heading ? id : undefined} className="obj" style={place(o)}>
      {heading && (
        <h3
          id={id}
          data-type
          className="text-[max(19px,calc(24*var(--k)))] leading-[1.2] font-normal tracking-[-0.02em] text-[#111]"
        >
          <span data-shape="text">{heading}</span>
        </h3>
      )}
      <div className={`${heading ? 'mt-[calc(12*var(--k))]' : ''} flex flex-col gap-[calc(12*var(--k))] ${BODY}`}>
        {text.map((t) => (
          <p key={t} data-shape="text">
            {t}
          </p>
        ))}
      </div>
    </section>
  )
}

function SignOff({ o }) {
  return (
    <section data-obj={o.key} aria-label="Contact" className="obj" style={place(o)}>
      <img
        src={wordmark}
        alt="thanks for sté-ing"
        width="262"
        height="34"
        draggable="false"
        data-shape="text"
        className="h-auto w-[240px] md:w-[calc(300*var(--k))]"
      />
      <p data-type className={`mt-[calc(12*var(--k))] ${BODY} text-[#757575]`}>
        Sté is short for Steven; and a small wink at &ldquo;stay.&rdquo; If something here made you
        curious too, I&rsquo;d love to hear about it.
      </p>
      <p className={`mt-[calc(18*var(--k))] flex flex-wrap gap-x-[1.5em] gap-y-2 ${TAG}`}>
        <a href={`mailto:${EMAIL}`} className={`normal-case ${LINK}`}>
          {EMAIL}
        </a>
        <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
          Résumé ↗
        </a>
        <a
          href="/canvas#work"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            travel('/canvas#work', -1)
          }}
          className={LINK}
        >
          ← Back to the work
        </a>
      </p>
    </section>
  )
}

/* ── Page ───────────────────────────────────────────────────────────────── */

export default function AboutCanvas() {
  const mainRef = useRef(null)
  const scrollerRef = useRef(null)
  const stageRef = useRef(null)
  const worldRef = useRef(null)
  const overlayRef = useRef(null)
  const readoutRef = useRef(null)
  const frameRefs = useRef([])
  const horizontal = useMedia(DESKTOP)
  const [lens, setLens] = useState('curious')

  // Travelling in from Work, the camera enters at the wall's left end
  // rather than wherever About was last left.
  useState(() => arriving() && sessionStorage.removeItem(STORE_KEY))

  // eslint-disable-next-line react/refs
  const [camera] = useState(() =>
    createCamera({ scrollerRef, worldRef, mainRef, right: RIGHT, height: HEIGHT }),
  )
  const source = useCanvasSource(scrollerRef, worldRef, frameRefs, horizontal)
  useCanvasBehaviour(mainRef, scrollerRef, source, horizontal, camera, STORE_KEY)
  useTravel(stageRef, horizontal)
  const tools = useCanvasTools({
    horizontal,
    camera,
    objects: OBJECTS,
    moved: MOVED,
    movedKey: MOVED_KEY,
    scrollerRef,
    worldRef,
    mainRef,
    overlayRef,
    readoutRef,
  })
  const { mode, modeRef } = tools

  const trailEnabled = useCallback(
    (e) =>
      modeRef.current === 'browse' &&
      !e.buttons &&
      !e.target.closest?.('[data-obj], a, button, nav, [role="toolbar"], [role="menu"]'),
    [modeRef],
  )

  // The top bar's About link (on this wall) asks for a stop by number.
  useEffect(() => {
    const onGo = (e) => {
      const { stops } = source.read()
      source.scrollTo(stops[Math.min(e.detail, stops.length - 1)] ?? 0, true)
    }
    window.addEventListener('canvas:go', onGo)
    return () => window.removeEventListener('canvas:go', onGo)
  }, [source])

  // A section in the URL (/canvas/about#experience) opens on that section.
  useEffect(() => {
    const i = REGIONS.findIndex((r) => `#${r.id}` === window.location.hash)
    if (i < 0) return
    const { stops } = source.read()
    source.scrollTo(stops[i] ?? 0, false)
  }, [source])

  const render = (o) => {
    switch (o.kind) {
      case 'kicker':
        return <Kicker key={o.key} o={o} />
      case 'hello':
        return <Hello key={o.key} o={o} />
      case 'copy':
        return <HelloCopy key={o.key} o={o} />
      case 'photo':
        return <Photo key={o.key} o={o} />
      case 'lens':
        return <Lens key={o.key} o={o} active={lens} onChoose={setLens} />
      case 'lens-figure':
        return <LensFigure key={o.key} o={o} active={lens} />
      case 'essentials':
        return <Essentials key={o.key} o={o} />
      case 'chronology':
        return <ChronologyObj key={o.key} o={o} />
      case 'feel':
        return <Feel key={o.key} o={o} />
      case 'interest':
        return <Interest key={o.key} o={o} />
      case 'signoff':
        return <SignOff key={o.key} o={o} />
      default:
        return null
    }
  }

  /* Each section's span, then its objects: the span is the ruler's stop
     (centred as a whole on desktop, its top on a phone). */
  const sections = REGIONS.map((r, i) => {
    const next = REGIONS[i + 1]
    const objs = OBJECTS.filter((o) => o.x >= r.x0 - 60 && (!next || o.x < next.x0 - 60))
    return { r, i, objs }
  })

  return (
    <main
      ref={mainRef}
      data-mode={mode}
      className="canvas about-wall bg-noise-soft relative min-h-svh font-sans md:h-svh md:overflow-hidden"
    >
      <SquareTrail targetRef={mainRef} enabled={trailEnabled} />
      <div
        ref={scrollerRef}
        className="no-scrollbar px-5 pt-[104px] pb-[120px] md:h-full md:overflow-auto md:overscroll-contain md:p-0 md:data-[panning]:cursor-grabbing md:data-[panning]:select-none"
      >
        <div
          ref={stageRef}
          className="md:flex md:min-h-full md:w-max md:min-w-full md:items-center md:justify-center"
        >
          <div
            ref={worldRef}
            className="canvas-world canvas-grid flex flex-col gap-12 md:relative md:isolate md:block md:shrink-0"
            style={
              horizontal
                ? { width: `calc(${RIGHT} * var(--u))`, height: `calc(${HEIGHT} * var(--u))` }
                : undefined
            }
          >
            {/* The way back: Work is the stretch of wall to the left. */}
            <a
              href="/canvas#work"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                travel('/canvas#work', -1)
              }}
              className={`about-edge ${TAG} hidden transition-colors duration-150 hover:text-[#111] md:block`}
            >
              ← Work
            </a>
            {sections.map(({ r, i, objs }) => (
              <div key={r.id} className="contents">
                <div
                  ref={(el) => {
                    frameRefs.current[i] = el
                  }}
                  id={r.id}
                  aria-hidden="true"
                  className="about-region"
                  style={{ '--x': r.x0 - 24, '--ow': Math.min(r.x1 - r.x0, VIEW) }}
                />
                {objs.map(render)}
              </div>
            ))}
          </div>
        </div>
      </div>

      <CanvasChrome
        tools={tools}
        overlayRef={overlayRef}
        readoutRef={readoutRef}
        source={source}
        horizontal={horizontal}
        scrollerRef={scrollerRef}
        worldRef={worldRef}
        objects={OBJECTS}
        labels={LABELS}
      />
    </main>
  )
}
