import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Footer from '../components/Footer'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import portrait from '../assets/about-next/portrait-green.webp'
import signature from '../assets/about-next/signature.png'
import seattleStamp from '../assets/home2/id/seattle.webp'
import jakartaStamp from '../assets/home2/id/jakarta.webp'
import graduation from '../assets/about-next/graduation.png'
import sparkler from '../assets/about-next/sparkler.png'
import friends from '../assets/about-next/friends.png'
import perfume from '../assets/about-next/perfume.png'
import poodle from '../assets/about-next/poodle.png'
import huddle from '../assets/about-next/huddle.png'
import badminton from '../assets/about-next/badminton.png'
import tennis from '../assets/about-next/tennis.png'

gsap.registerPlugin(ScrollTrigger)

/*
  The About page, from Figma "PORTFOLIO / Desktop - 10" (node 511:2603).
  Served at /about and reached from the new homepage's nav; it shares that
  page's glass top bar (App renders it as a standalone route).

  The photos are the frame's own exports from assets/images, each already
  cropped to its slot at 2× (a 608×261 slot is a 1216×522 file), so they
  drop in with no further cropping and stay sharp on retina screens.
*/

/*
  Who's reading. Each pill under FOR: swaps the heading and the paragraph to
  the versions written for that reader; Just curious is the general one and the
  default. `text` is one paragraph, or a list of them.
*/
const AUDIENCES = [
  {
    label: 'Just curious',
    heading: 'There’s more to me than pixels.',
    text: [
      'I like making the invisible felt. I’m drawn to the little details people don’t always notice, but always feel. As AI makes building faster, I care about craft as much as speed.',
      'Lately, I’ve been exploring motion design and integrating AI into my creative workflows.',
      'Outside of design, I make perfumes, play racket sports, watch horror films, and remove em dashes from sentences I definitely wrote myself.',
    ],
  },
  {
    label: 'Hiring',
    heading: 'A little about my journey.',
    text: [
      'I’m a product designer from Indonesia, based in Seattle, with a background in Informatics and Psychology from UW.',
      'My experiences span designing enrollment experiences at Delta Dental, AI-powered security workflows with Google, and teaching at UW.',
      'I’m drawn to ambiguous problems, complex systems, and bringing ideas to life beyond Figma.',
    ],
  },
  {
    label: 'Future teammates',
    heading: 'A designer who speaks your language.',
    text: [
      'I like bringing people into the design process early, sharing unfinished ideas, and making decisions together.',
      'I enjoy getting into technical details with engineers and understanding the bigger picture with PMs. I’m not attached to being right, but I care about getting things right.',
      'I value open feedback, thoughtful execution, and knowing when to move fast and when to slow down.',
    ],
  },
]

const EXPERIENCE = [
  { when: '2025-26', role: 'Teaching Assistant', org: 'UW Information School' },
  { when: '2025', role: 'Product Engineer', org: 'Google (Capstone)' },
  { when: '2025', role: 'Product Design Intern', org: 'Delta Dental' },
  { when: '2024', role: 'Product Development Intern', org: 'Januity' },
]

/*
  The gallery, row by row, at the frame's slot sizes (w × h, in px at 1440).
  Each tile grows in proportion to its width and holds its own aspect ratio,
  so every row comes out level and fills the column at any width.
*/
/* `note` is the caption that pops up over a photo on hover. */
const ROWS = [
  [
    {
      src: graduation,
      w: 608,
      h: 261,
      note: 'Graduated from UW this year!',
      alt: 'Steven and five friends in graduation caps and purple stoles at commencement',
    },
    {
      src: sparkler,
      w: 276,
      h: 261,
      note: 'Playing fireworks at my grandma’s house',
      alt: 'Steven as a small child in a teal dress, holding a lit sparkler',
    },
  ],
  [
    {
      src: friends,
      w: 217,
      h: 325,
      note: 'Friends!',
      alt: 'A group of friends posing on the grass under tall evergreens',
    },
    {
      src: perfume,
      w: 321,
      h: 325,
      note: 'I make perfumes on the side, currently building my own fragrance label',
      alt: 'Measuring fragrance oil into a glass bottle on a digital scale, surrounded by small vials',
    },
    {
      src: poodle,
      w: 331,
      h: 325,
      note: 'Maple, my cute gray poodle!',
      alt: 'Maple, a brown toy poodle with a bow, sitting on a table',
    },
  ],
  [
    {
      src: huddle,
      w: 346,
      h: 260,
      note: 'Love adventures and outdoors',
      alt: 'Five friends in ski helmets and goggles huddled in a circle, seen from below against a blue sky',
    },
    {
      src: badminton,
      w: 365,
      h: 260,
      note: 'Been playing badminton since I was 9 (almost trained professionally)',
      alt: 'Steven mid-smash on an indoor badminton court',
    },
    {
      src: tennis,
      w: 152,
      h: 260,
      note: 'Been into tennis lately..',
      alt: 'Outdoor tennis courts under floodlights',
    },
  ],
]

/*
  Keepsakes laid over the photos, as in the Figma frame (538:776, 538:778,
  539:781): the Seattle stamp hanging off the grid's left edge, the Jakarta
  stamp across the perfume and poodle shots, and the signature in the bottom
  right corner. In colour, over the greyscale photos. Left and width are
  percentages of the grid's width; top is a percentage of its height (the
  photos plus the padding that leaves the signature room to hang below).
*/
const STICKERS = [
  { src: seattleStamp, left: -6, top: 25, width: 17.5 },
  { src: jakartaStamp, left: 58, top: 20, width: 16.5 },
  { src: signature, left: 62, top: 79.5, width: 29.8 },
]

/*
  The heading, the pills, and the paragraph they control.

  Every version is rendered, stacked in one grid cell, and only the chosen one
  is shown. The cell is therefore always as tall as the longest version, so
  switching never moves anything below it (including the pinned timeline's
  scroll positions). The chosen version fades up into place.
*/
function AudienceBlurb() {
  const [active, setActive] = useState(0)
  const textRefs = useRef([])
  const headingRef = useRef(null)

  // Opacity and position only, cleared when done. (autoAlpha would leave an
  // inline `visibility: visible` that outranks the `invisible` class, so every
  // version you'd ever picked would stay on screen, stacked.)
  const fadeIn = (el) =>
    gsap.fromTo(
      el,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'opacity,transform' },
    )

  const choose = (i) => {
    if (i === active) return
    setActive(i)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (textRefs.current[i]) fadeIn(textRefs.current[i])
    if (headingRef.current) fadeIn(headingRef.current)
  }

  return (
    <>
      <div className="flex flex-col gap-[5px] leading-none">
        <p className="text-[18px] tracking-[-0.01em] text-[#787878]">Halo, I’m Steven (sté),</p>
        {/* Recoleta, at the heading's existing size. */}
        <h1
          ref={headingRef}
          className="font-serif text-[clamp(1.6rem,2.22vw,2rem)] leading-none font-normal tracking-[-0.01em] text-black"
        >
          {AUDIENCES[active].heading}
        </h1>
      </div>

      <div className="flex flex-col gap-[10px]">
        <p
          id="for-label"
          className="font-mono text-[14px] leading-none tracking-[-0.03em] text-[#a8a8a8]"
        >
          FOR:
        </p>
        <div role="group" aria-labelledby="for-label" className="flex flex-wrap gap-[9px]">
          {AUDIENCES.map((a, i) => (
            <button
              key={a.label}
              type="button"
              aria-pressed={i === active}
              aria-controls="audience-blurb"
              onClick={() => choose(i)}
              className={`cursor-pointer rounded-[18px] border px-[10px] py-[5px] text-[16px] leading-none tracking-[-0.03em] whitespace-nowrap transition-colors duration-200 ${
                i === active
                  ? 'border-[#3a3a3a] bg-[#3a3a3a] text-white'
                  : 'border-[#bdbdbd] text-black hover:bg-black/5'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <div id="audience-blurb" aria-live="polite" className="grid max-w-[1090px]">
        {AUDIENCES.map((a, i) => (
          <div
            key={a.label}
            ref={(el) => {
              textRefs.current[i] = el
            }}
            aria-hidden={i !== active}
            className={`col-start-1 row-start-1 flex flex-col gap-[0.7em] text-[18px] leading-[1.1] tracking-[-0.03em] text-[#515151] ${
              i === active ? 'visible' : 'invisible'
            }`}
          >
            {[a.text].flat().map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

/*
  The scroll: on wide screens nothing on the page moves except the photos.

  The page is pinned for as long as the photos have left to show, and the
  scroll drives the photo track up inside its own frame instead. The frame
  runs from where the photos start down to just above the bottom of the
  screen, and clips them at its top edge, so they slide away under the
  timeline's row rather than over the intro.

  A pin (not CSS sticky, which does nothing inside ScrollSmoother: the content
  is transformed, not scrolled), set up one frame late because App creates the
  smoother just after this page's effects run. Below 1024px, and under reduced
  motion, the page simply scrolls.
*/
const BOTTOM_GAP = 30

function usePhotoScroll(mainRef, frameRef, trackRef) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mm = gsap.matchMedia()
    const raf = requestAnimationFrame(() => {
      mm.add('(min-width: 1024px)', () => {
        const main = mainRef.current
        const frame = frameRef.current
        const track = trackRef.current

        // Frame height: from its top down to just above the screen's bottom.
        // Measured against <main>, so it's unaffected by the pin's transform.
        const fit = () => {
          const top = frame.getBoundingClientRect().top - main.getBoundingClientRect().top
          frame.style.height = `${Math.max(240, window.innerHeight - top - BOTTOM_GAP)}px`
        }
        const overflow = () => Math.max(0, track.offsetHeight - frame.clientHeight)

        fit()
        ScrollTrigger.addEventListener('refreshInit', fit)

        gsap.to(track, {
          y: () => -overflow(),
          ease: 'none',
          scrollTrigger: {
            trigger: main,
            start: 'top top',
            end: () => `+=${overflow()}`,
            pin: main,
            // The smoother moves content with transforms, so the pin must too.
            pinType: 'transform',
            scrub: true,
            invalidateOnRefresh: true,
          },
        })

        return () => {
          ScrollTrigger.removeEventListener('refreshInit', fit)
          frame.style.height = ''
        }
      })
    })
    return () => {
      cancelAnimationFrame(raf)
      mm.revert()
    }
  }, [mainRef, frameRef, trackRef])
}

export default function AboutNext() {
  const mainRef = useRef(null)
  const frameRef = useRef(null)
  const trackRef = useRef(null)
  usePhotoScroll(mainRef, frameRef, trackRef)
  // The hovered photo's caption, shown in one fixed spot above the grid. It
  // keeps its last text while fading out, so it doesn't blank mid-fade.
  const [note, setNote] = useState({ text: '', on: false })
  const showNote = (text) => setNote({ text, on: true })
  const hideNote = () => setNote((n) => ({ ...n, on: false }))

  return (
    /* A little tighter at the top than the homepage, so the photos get as
       much of the screen as possible while the page holds still. */
    <main
      ref={mainRef}
      className="bg-noise px-[clamp(16px,2.08vw,30px)] pt-[clamp(130px,10.4vw,150px)] pb-[clamp(64px,8vw,120px)] font-sans lg:min-h-svh lg:pb-0"
    >
      {/* ── Intro ── */}
      <section className="flex flex-col gap-[30px] md:flex-row md:items-center">
        {/* Figma 528:762: the passport photo in its cream mount, exported whole. */}
        <img
          src={portrait}
          alt="Steven in glasses and a dark sweater, in black and white against a lime green backdrop"
          width={201}
          height={230}
          className="h-auto w-full max-w-[201px] shrink-0"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-[18px]">
          <AudienceBlurb />
        </div>
      </section>

      {/* ── Experience and photos ── */}
      <section className="mt-[clamp(48px,4.2vw,64px)] flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <ol
          aria-label="Experience"
          className="flex shrink-0 flex-col gap-[30px] pt-[12px] lg:w-[398px]"
        >
          {EXPERIENCE.map((e) => (
            <li
              key={`${e.when}-${e.role}`}
              className="grid grid-cols-[75px_1fr] items-center gap-5 leading-none"
            >
              <p className="font-mono text-[18px] tracking-[-0.01em] whitespace-nowrap text-[#77cf10]">
                {e.when}
              </p>
              <div className="text-[clamp(1.25rem,1.67vw,1.5rem)] tracking-[-0.01em]">
                <p className="text-black">{e.role}</p>
                <p className="text-[#acacac]">{e.org}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* The frame clips; the track inside it is what the scroll moves.
            46% wide, as in the reference, rather than the frame's full 62%. */}
        {/* It clips only top and bottom (a clip-path rather than overflow), so
            the Seattle stamp can hang off the grid's left edge. */}
        {/* Raised by its own top padding, which holds the caption above the
            grid while the photos stay where they were. */}
        <div className="relative min-w-0 pt-[44px] lg:-mt-[44px] lg:w-[46%]">
          <p
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 w-max max-w-full bg-clover px-[0.7em] py-[0.45em] text-[clamp(12px,1vw,15px)] leading-[1.2] tracking-[-0.01em] text-black transition duration-200 ${note.on ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
          >
            {note.text}
          </p>
          <div ref={frameRef} className="min-w-0 lg:[clip-path:inset(0_-20%_0_-20%)]">
            <div
              ref={trackRef}
              className="relative flex flex-col gap-[12px] pb-[9%] will-change-transform"
            >
              {ROWS.map((row, r) => (
                <div key={r} className="flex gap-[12px]">
                  {/* Each photo in a cream mount, like the portrait's. The mount is
                    a wrapper, not the img's own border, so the greyscale filter
                    on the photo doesn't grey the cream too. Hovering (or
                    focusing) a photo brings its colour back and shows its
                    caption above the grid. */}
                  {row.map((p) => (
                    <figure
                      key={p.src}
                      tabIndex={0}
                      onMouseEnter={() => showNote(p.note)}
                      onMouseLeave={hideNote}
                      onFocus={() => showNote(p.note)}
                      onBlur={hideNote}
                      style={{ flex: `${p.w} 1 0`, aspectRatio: `${p.w} / ${p.h}` }}
                      className="group relative min-w-0 bg-[#ffffed] p-[5px] outline-none focus-visible:ring-2 focus-visible:ring-ink"
                    >
                      <img
                        src={p.src}
                        alt={p.alt}
                        width={p.w}
                        height={p.h}
                        decoding="async"
                        className="block size-full object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0 group-focus-visible:grayscale-0"
                      />
                      {/* For screen readers; the visible caption is the shared one. */}
                      <figcaption className="sr-only">{p.note}</figcaption>
                    </figure>
                  ))}
                </div>
              ))}
              {STICKERS.map((k) => (
                <img
                  key={k.src}
                  src={k.src}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  draggable="false"
                  className="pointer-events-none absolute z-20 h-auto select-none"
                  style={{ left: `${k.left}%`, top: `${k.top}%`, width: `${k.width}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer inset />
    </main>
  )
}
