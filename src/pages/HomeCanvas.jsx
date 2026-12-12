import { useCallback, useEffect, useRef, useState } from 'react'
import Link from '../components/Link'
import SquareTrail from '../components/SquareTrail'
import { createCamera } from '../components/canvas/camera'
import {
  CanvasChrome,
  DESKTOP,
  placeIn,
  readMoved,
  toIndex,
  travel,
  useCanvasBehaviour,
  useCanvasSource,
  useCanvasTools,
  useMedia,
  useTravel,
} from '../components/canvas/wall'
import { PROJECTS } from './HomeNext'
import { META as googleMeta } from '../data/case-google'
import { META as deltaMeta } from '../data/case-delta'
import { META as loopsenMeta } from '../data/case-loopsen'
import { META as accordantMeta } from '../data/case-accordant'
import { META as switchbackMeta } from '../data/case-switchback'
import { META as fluxMeta } from '../data/case-flux'
import { RESUME_URL } from '../data/stage'
import cloverMark from '../assets/canvas/clover-mark.svg'
import divider from '../assets/canvas/divider.svg'
import chromeClover from '../assets/canvas/chrome-clover.png'
import portrait from '../assets/canvas/portrait-mounted.png'
import jakartaStamp from '../assets/canvas/jakarta-stamp.png'
import seattleStamp from '../assets/canvas/seattle-stamp.png'
import wordmark from '../assets/images/thanks-for-steing.svg'

/*
  The canvas homepage, from Figma "PORTFOLIO / Desktop - 22" (node 546:1235).

  One continuous white wall, hung like an exhibition: the headline, then
  objects of different sizes staggered along it, each with a mono caption
  from one indexed collection (FIG., WORK., ARCH., NOTE.). The ruler at the
  bottom measures the wall and moves you along it.

  ── The grid ──
  Everything is placed in design units (u), where the Figma frame is
  1440 × 1024u. 1u = min(100svh / 1024, 100vw / 1280), so the wall scales
  with the window like a zoomed artboard, sized from the height on a wide
  screen and from the width on a narrow one.

  Positions sit on an invisible grid: columns every 120u from a 72u margin
  (x = 72 + 120c), rows every 24u. Two rows alternate along the wall: a high
  one whose pictures all end on one line (380u) and a low one ending on
  another (800u). A caption is at most ~120u deep (index, two lines of
  description, one line of details), so low-row pictures stay under
  ~285u tall to clear the high row's captions, and the low row's
  captions end above the ruler., so every caption in a row shares a baseline while the
  pictures above them differ in size. Captions always hang 16u under
  their object's left edge. The few off-grid values are optical: the
  portrait's mount is rotated, so its box is nudged until the tilted corner
  sits on the column.

  Below md the wall becomes a plain vertical page in the same order, and the
  ruler follows the vertical scroll.
*/

/* Served here while it's a preview; flip to '/' when it becomes the homepage. */
export const CANVAS_PATH = '/canvas'
/* About is the next stretch of the same wall, to the right of Work. */
export const ABOUT_CANVAS_PATH = '/canvas/about'
const STORE_KEY = 'ste:canvas-at'
const MOVED_KEY = 'ste:canvas-moved'

const META = {
  '/work/google-android-security': googleMeta,
  '/work/delta-dental': deltaMeta,
  '/work/loopsen': loopsenMeta,
  '/work/accordant': accordantMeta,
  '/work/switchback': switchbackMeta,
  '/work/flux': fluxMeta,
}

/* ── Project pictures ───────────────────────────────────────────────────
   Every project uses its picture from the homepage cards (PROJECTS), in
   the shape that card was made for, so nothing is cropped. */

/* What each project is called in the collection, and the one line under it. */
const COPY = {
  '/work/google-android-security': {
    name: 'Google Capstone',
    line: 'Designing AI-powered workflows for Android security patching.',
  },
  '/work/delta-dental': {
    name: 'Delta Dental',
    line: 'Enhancing enrollment for Delta Dental’s brokers and employers.',
  },
  '/work/loopsen': {
    name: 'Loopsen',
    line: 'AI-powered experiences for everyday task continuity.',
  },
  '/work/accordant': {
    name: 'Accordant',
    line: 'Simplifying design system discovery and adoption through AI.',
  },
  '/work/switchback': {
    name: 'Switchback',
    line: 'A hiking app for the trip, not the trail.',
  },
  '/work/flux': {
    name: 'Flux',
    line: 'A unified workspace for distributed teams.',
  },
}

/*
  The two hanging lines. Every picture in the high row ends on TOP_LINE and
  every one in the low row on LOW_LINE, so all their captions share two
  lines across the whole wall, however different the pictures' sizes.
*/
const TOP_LINE = 380
const LOW_LINE = 800
const hang = (line, w, ratio) => Math.round(line - w / ratio)

/* Where each piece of work hangs: its column (x = 72 + 120c), width,
   picture shape (the homepage card's) and row. The first view is the
   introduction alone; the work begins at its right edge, Google first.
   The low row runs one
   column behind the high one, so the two interleave closely without any
   two pieces sharing a column, and every piece keeps its own stop on the
   ruler. */
const ratio = (href) => {
  const [w, h] = PROJECTS.find((p) => p.href === href)
    .ratio.split('/')
    .map(Number)
  return w / h
}
const PLACE = {
  '/work/google-android-security': { x: 1152, w: 432, row: LOW_LINE },
  '/work/delta-dental': { x: 1512, w: 384, row: TOP_LINE },
  '/work/loopsen': { x: 1632, w: 420, row: LOW_LINE },
  '/work/accordant': { x: 2112, w: 504, row: TOP_LINE },
  '/work/switchback': { x: 2232, w: 376, row: LOW_LINE },
  '/work/flux': { x: 2712, w: 408, row: TOP_LINE },
}
for (const href in PLACE) PLACE[href].ratio = ratio(href)

const pad = (n) => String(n).padStart(2, '0')

const WORKS = PROJECTS.map((p, i) => {
  const meta = META[p.href] ?? []
  const value = (label) => meta.find((m) => m.label === label)?.values ?? []
  return {
    kind: 'work',
    key: p.href,
    href: p.href,
    tag: `WORK. ${pad(i + 1)}`,
    name: COPY[p.href].name,
    line: COPY[p.href].line,
    Art: p.Art,
    role: value('Role')[0],
    timeline: value('Timeline')[0] ?? p.year,
    stop: true,
    ...PLACE[p.href],
    y: hang(PLACE[p.href].row, PLACE[p.href].w, PLACE[p.href].ratio),
  }
})
const work = (href) => WORKS.find((w) => w.href === href)

/*
  The wall, in reading order (which is also the phone's order). `stop`
  marks the objects the ruler measures: a major tick, a number and a name
  for each, at the object's real place on the wall.
*/
const OBJECTS = [
  {
    kind: 'intro',
    key: 'intro',
    name: 'Intro',
    x: 72,
    y: 168,
    w: 880,
    stop: true,
  },
  // Hung just under the headline's first line (it ends at 229u), beside
  // the shorter lines below it: off the top row on purpose.
  {
    kind: 'portrait',
    key: 'portrait',
    tag: 'FIG. 02',
    name: 'Self portrait',
    x: 696,
    y: 248,
    w: 168,
  },
  work('/work/google-android-security'),
  work('/work/delta-dental'),
  {
    kind: 'clover',
    key: 'clover',
    tag: 'FIG. 01',
    name: 'Form study',
    x: 72,
    y: hang(LOW_LINE, 216, 1),
    w: 216,
  },
  work('/work/loopsen'),
  work('/work/accordant'),
  work('/work/switchback'),
  work('/work/flux'),
  {
    kind: 'artifact',
    key: 'seattle',
    tag: 'ARCH. 01',
    name: 'Seattle',
    src: seattleStamp,
    ratio: 572 / 540,
    x: 3192,
    y: hang(TOP_LINE, 216, 572 / 540),
    w: 216,
  },
  {
    kind: 'signoff',
    key: 'signoff',
    tag: 'NOTE. 01',
    name: 'Sign-off',
    x: 3312,
    y: 520,
    w: 400,
    stop: true,
  },
  {
    kind: 'artifact',
    key: 'jakarta',
    tag: 'ARCH. 02',
    name: 'Jakarta',
    src: jakartaStamp,
    ratio: 361 / 451,
    x: 2832,
    y: hang(LOW_LINE, 160, 361 / 451),
    w: 160,
  },
]
const STOPS = OBJECTS.filter((o) => o.stop)
const LABELS = STOPS.map((o) => (o.tag ? `${o.tag} / ${o.name}` : o.name))

/* The wall ends 120u past its last object, so the final view is the
   closing group (Flux, the stamps, the sign-off), not empty wall. */
const RIGHT = Math.max(...OBJECTS.map((o) => o.x + o.w)) + 120
const HEIGHT = 1024


/* ── Top bar ──────────────────────────────────────────────────────────────
   A compact toolbar, left-aligned with the frames: the clover, a hairline,
   then the three destinations in DM Mono. Work and About are two regions
   of one wall: on the region you're in, a link steps along it; to the
   other, the camera travels there (wall.jsx, travel). Modified clicks fall
   through to the browser, so a new tab still opens the plain URL. */
const NAV_LINK =
  'shrink-0 rounded-[4px] transition-colors duration-150 hover:text-[#8a8a8a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111] aria-[current=page]:underline aria-[current=page]:decoration-[#b5e640] aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[5px]'

const scrollCanvasTo = (index) => {
  window.dispatchEvent(new CustomEvent('canvas:go', { detail: index }))
}

const modified = (e) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0

export function CanvasNav() {
  const path = window.location.pathname
  const onWork = path === CANVAS_PATH
  const onAbout = path === ABOUT_CANVAS_PATH
  /* Within a region: step to one of its stops. Across: travel. */
  const go = (here, index, to, dir) => (e) => {
    if (modified(e)) return
    e.preventDefault()
    if (here) scrollCanvasTo(index)
    else travel(to, dir)
  }
  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 md:top-[calc(40*var(--u))] md:px-[calc(72*var(--u))]">
      <nav
        aria-label="Main"
        className="pointer-events-auto flex w-fit max-w-full items-center gap-[clamp(12px,1.6vw,22px)] rounded-[8px] border border-[#ededed] bg-white px-[8px] py-[7px]"
      >
        <a
          href={CANVAS_PATH}
          aria-label="Home"
          onClick={go(onWork, 0, `${CANVAS_PATH}#intro`, -1)}
          className="flex shrink-0 rounded-[4px] transition-opacity duration-150 hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
        >
          <img src={cloverMark} alt="" width="20" height="20" className="size-[20px]" />
        </a>
        <img
          src={divider}
          alt=""
          width="22"
          height="1"
          className="h-px w-[16px] shrink-0 rotate-90"
        />
        <div className="flex min-w-0 items-center gap-[clamp(12px,1.6vw,22px)] pr-[4px] font-mono text-[12px] leading-none tracking-[-0.01em] text-black uppercase">
          <a
            href={`${CANVAS_PATH}#work`}
            aria-current={onWork ? 'page' : undefined}
            onClick={go(onWork, 1, `${CANVAS_PATH}#work`, -1)}
            className={NAV_LINK}
          >
            Work
          </a>
          <a
            href={ABOUT_CANVAS_PATH}
            aria-current={onAbout ? 'page' : undefined}
            onClick={go(onAbout, 0, ABOUT_CANVAS_PATH, 1)}
            className={NAV_LINK}
          >
            About
          </a>
          <Link to="/playground" className={NAV_LINK}>
            Playground
          </Link>
        </div>
      </nav>
    </header>
  )
}

/* ── Objects ──────────────────────────────────────────────────────────── */

const MOVED = typeof window === 'undefined' ? {} : readMoved(MOVED_KEY)
const place = placeIn(MOVED)

/* Caption type. The tag is the index, in a grey that still reads (4.6:1). */
const TAG =
  'font-mono text-[12px] leading-none tracking-[-0.01em] text-[#757575] uppercase md:text-[max(11px,calc(13*var(--u)))]'
const LINE =
  'text-[17px] leading-[1.3] tracking-[-0.01em] text-[#111] md:text-[max(15px,calc(20*var(--u)))]'
const CAPTION = 'mt-[12px] md:mt-[calc(16*var(--u))]'
const NOWRAP = 'md:whitespace-nowrap'

const Caption = ({ tag, name }) => (
  <p className={`${CAPTION} ${TAG} ${NOWRAP}`}>
    <span data-shape="text">
      <span className="lod-tag">{tag} / </span>
      {name}
    </span>
  </p>
)

/* The portrait: already in its cream mount, tipped, on a transparent
   ground, so it is placed as one picture and never squeezed. */
const Portrait = () => (
  <img
    src={portrait}
    alt="Steven Heng"
    width="533"
    height="587"
    draggable="false"
    data-shape="picture"
    className="block h-auto w-full"
  />
)

function Intro({ o, stopRef, at = place }) {
  return (
    <section ref={stopRef} data-obj={o.key} aria-label="Intro" className="obj" style={at(o)}>
      {/* One sentence, four lines, flush left on the margin. Set a touch
          tighter than the file (-0.01em) so the long first line holds
          together at this size. */}
      <h1 className="text-[clamp(30px,8.4vw,44px)] leading-[1.15] font-normal tracking-[-0.012em] text-black md:text-[calc(52*var(--u))] md:leading-[calc(61*var(--u))]">
        <span data-shape="text" className="block w-fit">
          Steven Heng is a Product Designer
        </span>
        <span data-shape="text" className="block w-fit">
          who engineers clarity,
        </span>
        <span data-shape="text" className="block w-fit">
          moves fast,
        </span>
        <span data-shape="text" className="block w-fit">
          and minds the little things.
        </span>
      </h1>
    </section>
  )
}

function Figure({ o, children, className = '', at = place }) {
  return (
    <figure data-tilt data-obj={o.key} className={`obj ${className}`} style={at(o)}>
      {children}
      <figcaption>
        <Caption tag={o.tag} name={o.name} />
      </figcaption>
    </figure>
  )
}

/*
  A piece of work: its picture, then the caption: index, one line on what
  it is, and on hover or focus the role, timeline and the way in. The
  details are always in the page for screen readers and on touch screens;
  hover only reveals them.
*/
function Work({ o, stopRef, onOpen, at = place, reveal = true, className = '' }) {
  const { href, tag, name, line, Art, role, timeline, ratio } = o
  // reveal: role and timeline wait for hover (the wall); off, they always show.
  const HIDE = reveal ? '[@media(hover:hover)]:opacity-0' : ''
  return (
    <article ref={stopRef} data-tilt data-obj={o.key} className={`obj ${className}`} style={at(o)}>
      <Link
        to={href}
        onClick={onOpen}
        draggable="false"
        className="group block rounded-[2px] outline-offset-[6px] focus-visible:outline-2 focus-visible:outline-[#111]"
      >
        <div
          data-shape="picture"
          style={{ aspectRatio: ratio }}
          className="relative overflow-hidden rounded-[8px] border border-[#e3e3e3] bg-white transition-[border-color] duration-200 group-hover:border-[#cfcfcf]"
        >
          <div className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-[1.015] motion-reduce:transition-none">
            <Art />
          </div>
        </div>
        <div className={CAPTION}>
          {/* Index on the left; the way in on the right, revealed on hover. */}
          <p className={`flex items-baseline justify-between gap-4 ${TAG} ${NOWRAP}`}>
            <span data-shape="text">
              <span className="lod-tag">{tag} / </span>
              {name}
            </span>
            <span className="lod-meta text-[#111] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100 [@media(hover:hover)]:-translate-x-[3px] [@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-focus-visible:translate-x-0">
              View case study <span aria-hidden="true">→</span>
            </span>
          </p>
          <h2 className={`lod-desc mt-[8px] font-normal md:mt-[calc(8*var(--u))] ${LINE}`}>
            <span data-shape="text">{line}</span>
          </h2>
          {/* Role and timeline: one line, so the caption's depth is known and
              never reaches the ruler or the row below. */}
          <p
            className={`lod-meta mt-[8px] md:mt-[calc(8*var(--u))] ${TAG} ${NOWRAP} transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${HIDE} [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100`}
          >
            {role} · {timeline}
          </p>
        </div>
      </Link>
    </article>
  )
}

function SignOff({ o, stopRef, at = place, about = ABOUT_CANVAS_PATH }) {
  return (
    <section ref={stopRef} data-obj={o.key} aria-label="Sign-off" className="obj" style={at(o)}>
      <img
        src={wordmark}
        alt="thanks for sté-ing"
        width="262"
        height="34"
        draggable="false"
        data-shape="text"
        className="h-auto w-[240px] md:w-[calc(300*var(--u))]"
      />
      <p
        data-type
        className={`lod-desc mt-[10px] text-[#757575] md:mt-[calc(12*var(--u))] ${LINE}`}
      >
        Sté is short for Steven; and a small wink at &ldquo;stay.&rdquo; It ties together the things
        I make: products worth engaging with, art worth looking at, and fragrances that linger.
      </p>
      <p className={`${CAPTION} flex flex-wrap gap-x-[1.5em] gap-y-2 ${TAG}`}>
        <span data-shape="text">
          {o.tag} / {o.name}
        </span>
        <a
          href={about}
          onClick={(e) => {
            if (modified(e)) return
            e.preventDefault()
            travel(about, 1)
          }}
          className="text-[#111] hover:text-[#757575] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
        >
          About →
        </a>
        <a
          href={RESUME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#111] hover:text-[#757575] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
        >
          Resume ↗
        </a>
      </p>
    </section>
  )
}

/* ── Page ───────────────────────────────────────────────────────────────── */

export default function HomeCanvas() {
  const mainRef = useRef(null)
  const scrollerRef = useRef(null)
  const stageRef = useRef(null)
  const worldRef = useRef(null)
  const overlayRef = useRef(null)
  const readoutRef = useRef(null)
  const frameRefs = useRef([])
  const horizontal = useMedia(DESKTOP)

  /* The camera: zoom and translation, the one record of where the wall is
     seen from (camera.js). */
  // The refs are handed over, not read: the camera reads them in events.
  // eslint-disable-next-line react/refs
  const [camera] = useState(() =>
    createCamera({
      scrollerRef,
      worldRef,
      mainRef,
      right: RIGHT,
      height: HEIGHT,
    }),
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

  // The homepage's trail, on the bare wall while browsing only.
  const trailEnabled = useCallback(
    (e) =>
      modeRef.current === 'browse' &&
      !e.buttons &&
      !e.target.closest?.('[data-obj], a, button, nav, [role="toolbar"], [role="menu"]'),
    [modeRef],
  )

  // The top bar's clover and Work link ask for a stop by number.
  useEffect(() => {
    const onGo = (e) => {
      const { stops } = source.read()
      source.scrollTo(stops[Math.min(e.detail, stops.length - 1)] ?? 0, true)
    }
    window.addEventListener('canvas:go', onGo)
    return () => window.removeEventListener('canvas:go', onGo)
  }, [source])

  // Arriving at /canvas#work or #intro (from the bar on another page, or
  // travelling back from About): the first project, or the introduction.
  useEffect(() => {
    const at = { '#intro': 0, '#work': 1 }[window.location.hash]
    if (at === undefined) return
    history.replaceState(null, '', CANVAS_PATH)
    const { stops } = source.read()
    source.scrollTo(stops[at] ?? 0, false)
  }, [source])

  // Opening a project records exactly where the canvas was.
  const remember = useCallback(() => {
    if (horizontal) sessionStorage.setItem(STORE_KEY, toIndex(source.read()).toFixed(3))
  }, [horizontal, source])

  const stopRef = (o) => {
    const i = STOPS.indexOf(o)
    return i < 0
      ? undefined
      : (el) => {
          frameRefs.current[i] = el
        }
  }

  return (
    <main
      ref={mainRef}
      data-mode={mode}
      className="canvas bg-noise-soft relative min-h-svh font-sans md:h-svh md:overflow-hidden"
    >
      <SquareTrail targetRef={mainRef} enabled={trailEnabled} />
      <div
        ref={scrollerRef}
        className="no-scrollbar px-5 pt-[104px] pb-[120px] md:h-full md:overflow-auto md:overscroll-contain md:p-0 md:data-[panning]:cursor-grabbing md:data-[panning]:select-none"
      >
        {/* The stage centres the wall whenever the zoom makes it smaller
            than the window, and is exactly the wall when it is larger. */}
        <div
          ref={stageRef}
          className="md:flex md:min-h-full md:w-max md:min-w-full md:items-center md:justify-center"
        >
          <div
            ref={worldRef}
            className="canvas-world canvas-grid flex flex-col gap-14 md:relative md:isolate md:block md:shrink-0"
            style={
              horizontal
                ? {
                    width: `calc(${RIGHT} * var(--u))`,
                    height: `calc(${HEIGHT} * var(--u))`,
                  }
                : undefined
            }
          >
            {OBJECTS.map((o) => {
              const ref = stopRef(o)
              switch (o.kind) {
                case 'intro':
                  return <Intro key={o.key} o={o} stopRef={ref} />
                case 'work':
                  return <Work key={o.key} o={o} stopRef={ref} onOpen={remember} />
                case 'portrait':
                  return (
                    <Figure key={o.key} o={o} className="w-[52%] max-w-[200px] self-end">
                      <Portrait />
                    </Figure>
                  )
                case 'clover':
                  return (
                    <Figure key={o.key} o={o} className="w-[48%] max-w-[200px]">
                      {/* The finished form, and under Inspect its real silhouette,
                          cut by the image's own alpha. */}
                      <div className="relative">
                        <img
                          src={chromeClover}
                          alt="A chrome clover, the Sté mark as a rendered object"
                          width="880"
                          height="880"
                          draggable="false"
                          data-shape="picture"
                          className="clover-chrome block w-full"
                        />
                        <div
                          aria-hidden="true"
                          className="clover-silhouette absolute inset-0"
                          style={{
                            maskImage: `url(${chromeClover})`,
                            WebkitMaskImage: `url(${chromeClover})`,
                          }}
                        />
                      </div>
                    </Figure>
                  )
                case 'artifact':
                  return (
                    <figure
                      key={o.key}
                      ref={ref}
                      data-tilt
                      data-obj={o.key}
                      className="obj w-[50%] max-w-[220px] odd:self-end"
                      style={place(o)}
                    >
                      <img
                        src={o.src}
                        alt={`${o.name} stamp`}
                        draggable="false"
                        data-shape="picture"
                        style={{ aspectRatio: o.ratio }}
                        className="block w-full"
                      />
                      <figcaption>
                        <Caption tag={o.tag} name={o.name} />
                      </figcaption>
                    </figure>
                  )
                case 'signoff':
                  return <SignOff key={o.key} o={o} stopRef={ref} />
                default:
                  return null
              }
            })}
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
