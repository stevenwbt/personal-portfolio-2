import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import Footer from '../components/Footer'
import ImageAccordion from '../components/ImageAccordion'
import portrait from '../assets/about-next/passport.webp'
import sparkler from '../assets/about-next/sparkler.png'
import poodle from '../assets/about-next/poodle.png'
import badminton from '../assets/about-next/badminton.png'
import huddle from '../assets/about-next/huddle.png'
import friends from '../assets/about-next/friends.png'
import perfume from '../assets/about-next/perfume.png'
import singing from '../assets/about-next/singing.webp'

/*
  The About page, from Figma "PORTFOLIO / Desktop - 29" (node 640:3757).
  Served at /about with the homepage's top bar.

  Top: who I am, in the version written for whoever's reading (picked in the
  READ THIS AS chips under the heading). Middle: the photos, as an image
  accordion. Bottom: the timeline in five columns.
*/

const GUTTER = 'clamp(16px,2.08vw,30px)'

/*
  Who's reading: one heading and a few paragraphs for each, picked with the
  READ THIS AS chips. The curious visitor's is the Figma frame's own copy.
*/
const AUDIENCES = [
  {
    label: 'A curious visitor',
    heading: 'I’m drawn to the little things people don’t always notice, but always feel.',
    text: [
      'That curiosity takes me to human behavior, engineering, fragrance, music, and everything in between.',
      'I like understanding how things work, questioning why they work that way, and making them feel a little more right.',
      'As a designer and perfumer, I’ve grown to appreciate craft and the intention behind every little detail. I embrace AI as a way to explore more, build faster, and spend more time on the things that deserve care.',
      'Born and raised in Indonesia, I’m currently based in Seattle.',
    ],
  },
  {
    label: 'A recruiter',
    heading: 'I like making sense of complicated things.',
    text: [
      'I’m a product designer from Indonesia, currently based in Seattle. I studied Informatics and Psychology at the University of Washington, where I became interested in how technology shapes human behavior and vice versa.',
      'I’ve designed enrollment experiences at Delta Dental, explored AI-powered security workflows through a capstone with Google, and taught design and technology at the UW Information School.',
      'I’m drawn to ambiguous problems, complex systems, and human-AI interaction. I enjoy getting my hands dirty with code and exploring how AI can help me move faster without compromising the craft behind what I build.',
    ],
  },
  {
    label: 'A teammate',
    heading: 'I like figuring things out together.',
    text: [
      'I enjoy bringing people into the process early, sharing unfinished ideas, and asking questions that sometimes challenge my own assumptions.',
      'I like getting into the technical details with engineers just as much as I enjoy discussing the bigger picture with PMs. I’d rather make something tangible early, whether that’s a quick sketch, a prototype, or a few lines of code, than spend too long talking about it.',
      'I appreciate honest feedback, curious people, and teammates who care about what they’re building. I don’t mind being wrong if it gets us somewhere better.',
    ],
  },
  {
    label: 'A fragrance enthusiast',
    heading: 'I make things you can smell, too.',
    text: [
      'I took my first perfumery class three years ago and have been blending my own fragrances ever since. I’m fascinated by how different ingredients come together and how even the smallest adjustment can change an entire composition.',
      'What I love about perfumery is that it’s both technical and intuitive. There’s chemistry, experimentation, and a lot of trial and error, but there’s also a point where you just have to trust your nose.',
      'I’m currently building my own fragrance label, LUCKRUNS. It’s something I’ve wanted to do for a while, and I’m excited to see where it takes me.',
    ],
  },
]

/*
  The photos, in the accordion's order. `note` is the caption shown when a
  photo is opened (hovered or focused); `colour` keeps it out of greyscale.
*/
const PHOTOS = [
  {
    src: portrait,
    colour: true,
    note: 'Hi, that’s me!',
    alt: 'Passport-style photo of Steven in a dark sweater, in black and white against a lime green backdrop',
  },
  {
    src: sparkler,
    note: 'Playing fireworks at my grandma’s house',
    alt: 'Steven as a small child holding a lit sparkler',
  },
  {
    src: poodle,
    note: 'Maple, my cute gray poodle!',
    alt: 'Maple, a toy poodle with a bow, sitting on a table',
  },
  {
    src: badminton,
    note: 'Been playing badminton since I was 9 (almost trained professionally)',
    alt: 'Steven mid-smash on an indoor badminton court',
  },
  {
    src: huddle,
    note: 'Love adventures and outdoors',
    alt: 'Five friends in ski helmets huddled in a circle, seen from below',
  },
  {
    src: friends,
    note: 'Friends!',
    alt: 'A group of friends posing on the grass under tall evergreens',
  },
  {
    src: perfume,
    note: 'I make perfumes on the side, currently building my own fragrance label',
    alt: 'Measuring fragrance oil into a glass bottle on a digital scale, surrounded by small vials',
  },
  {
    src: singing,
    note: 'Singing covers with friends',
    alt: 'Steven singing into a microphone beside a friend on keys and another on guitar',
  },
]

const TIMELINE = [
  {
    when: '2022-26',
    org: 'University of Washington',
    lines: ['Pursued Psychology,', 'then Informatics focusing on', 'HCI and Biomedical Informatics.'],
  },
  {
    when: '2025-26',
    org: 'UW Information School',
    lines: ['Teaching Assistant for', 'INFO 498: AI and UX', 'INFO 468: Health Design'],
  },
  {
    when: '2025',
    org: 'Google',
    lines: ['Product Designer/Engineer', 'Capstone, Created AI tooling', 'to automate security patch-porting'],
  },
  {
    when: '2025',
    org: 'Delta Dental',
    lines: ['Product Design Intern,', 'Enhanced enrollment experiences', 'for brokers and employers.'],
  },
  {
    when: '2024',
    org: 'Januity',
    lines: ['First Product Intern,', 'Designed for hospital kiosk', 'system and user app.'],
  },
]

/*
  The heading, the READ THIS AS chips under it, then the paragraphs.

  Every version is rendered, stacked in one grid cell (one cell for the
  headings, one for the paragraphs), and only the chosen one is shown, so
  each cell is always as tall as its longest version and switching never
  moves the chips or the collage below. The chosen version fades up into place.
*/
function Intro() {
  const [active, setActive] = useState(0)
  const refs = useRef([])

  const choose = (i) => {
    if (i === active) return
    setActive(i)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = refs.current[i]
    if (els?.length)
      gsap.fromTo(
        els,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
        },
      )
  }

  // Each version registers its heading and its paragraphs, so both fade in.
  const keep = (i, slot) => (el) => {
    refs.current[i] ??= []
    refs.current[i][slot] = el
  }

  const layer = (i) => `col-start-1 row-start-1 ${i === active ? 'visible' : 'invisible'}`

  return (
    <section>
      <p className="text-[clamp(14px,1.1vw,16px)] leading-none font-medium tracking-[-0.01em] text-[#555]">
        Steven Heng / 方伟全 / Sté (stay) with me.
      </p>

      <div className="mt-[clamp(8px,0.7vw,10px)] grid">
        {AUDIENCES.map((a, i) => {
          // Only the shown version is the page's h1.
          const H = i === active ? 'h1' : 'p'
          return (
            <H
              key={a.label}
              ref={keep(i, 0)}
              aria-hidden={i !== active}
              className={`${layer(i)} font-serif text-[clamp(1.6rem,2.15vw,1.95rem)] leading-[1.1] font-normal tracking-[-0.01em] text-[#555]`}
            >
              {a.heading}
            </H>
          )
        })}
      </div>

      <nav
        aria-labelledby="read-as"
        className="mt-[clamp(14px,1.3vw,20px)] flex flex-wrap items-center gap-x-[18px] gap-y-2"
      >
        <p id="read-as" className="font-mono text-[13px] leading-none tracking-[0.02em] text-[#8a8a8a] uppercase">
          Read this as
        </p>
        <ul className="flex flex-wrap gap-[10px]">
          {AUDIENCES.map((a, i) => (
            <li key={a.label}>
              <button
                type="button"
                aria-pressed={i === active}
                aria-controls="audience-blurb"
                onClick={() => choose(i)}
                className={`cursor-pointer rounded-[4px] border px-[6px] py-[5px] text-[15px] leading-none tracking-[-0.01em] transition-colors duration-200 ${
                  i === active
                    ? 'border-[#c9ec9b] bg-[#f1fbe3] text-[#4c8a0b]'
                    : 'border-[#dcdcdc] text-[#8a8a8a] hover:border-[#bdbdbd] hover:text-black'
                }`}
              >
                {a.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div id="audience-blurb" aria-live="polite" className="mt-[clamp(18px,1.7vw,24px)] grid">
        {AUDIENCES.map((a, i) => (
          <div
            key={a.label}
            ref={keep(i, 1)}
            aria-hidden={i !== active}
            className={`${layer(i)} flex max-w-[720px] flex-col gap-[1em] text-[16px] leading-[1.1] tracking-[-0.01em] text-[#555]`}
          >
            {a.text.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

/*
  The photos. On wide screens, an image accordion across the page (see
  ImageAccordion): every photo a slice, the one under the pointer or focus
  opening while the rest make room, greyscale until it's open (the portrait
  stays in colour). Below 768px, where there's no pointer to open them, the
  same photos fall into a plain two-column grid.
*/
function Collage({ sectionRef }) {
  // The open photo's caption, above the photos on the left: its number in the
  // row (01, 02…), then the note, in grey mono. It keeps its last text while
  // fading out, so it doesn't blank mid-fade.
  const [note, setNote] = useState({ text: '', on: false })
  const show = (p) => {
    const n = String(PHOTOS.indexOf(p) + 1).padStart(2, '0')
    setNote({ text: `${n}. ${p.note}`, on: true })
  }
  const hide = () => setNote((n) => ({ ...n, on: false }))

  return (
    <section ref={sectionRef} aria-label="Photos" className="relative mt-[clamp(64px,6vw,88px)]">
      <p
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[2em] left-0 z-10 w-max max-w-full font-mono text-[13px] leading-[1.2] tracking-[0.01em] text-[#8a8a8a] transition-opacity duration-200 ${note.on ? 'opacity-100' : 'opacity-0'}`}
      >
        {note.text}
      </p>

      {/* Wide screens: the accordion. `open` is turned up from the default
          50 because eight photos share the strip rather than five, and at 50
          the open one would still be too narrow to show its picture. */}
      <div className="hidden md:block">
        <ImageAccordion
          pics={PHOTOS}
          open={70}
          reach={35}
          bounce={10}
          gap={8}
          width="100%"
          height="clamp(320px, 34vw, 500px)"
          onOpen={(p) => (p ? show(p) : hide())}
          className="acc--mono"
        />
      </div>

      {/* Phones: the same photos, two to a row. */}
      <div className="grid grid-cols-2 gap-2 md:hidden">
        {PHOTOS.map((p) => (
          <figure
            key={p.src}
            tabIndex={0}
            onMouseEnter={() => show(p)}
            onMouseLeave={hide}
            onFocus={() => show(p)}
            onBlur={hide}
            className="group relative aspect-[4/3] min-w-0 overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <img
              src={p.src}
              alt={p.alt}
              decoding="async"
              draggable="false"
              className={`block size-full object-cover transition-[filter] duration-300 ${p.colour ? '' : 'grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0'}`}
            />
            <figcaption className="sr-only">{p.note}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

/*
  The timeline, under a heading in the same style as the homepage's
  "Selected work": a hairline, then small mono caps with the years on the right.
*/
function Timeline({ listRef }) {
  return (
    <section id="experience" aria-labelledby="experience-title" className="mt-[clamp(64px,8vw,120px)]">
      <div className="mb-[clamp(24px,2.6vw,40px)] flex items-baseline justify-between border-t border-[#ededed] pt-[14px] font-mono text-[12px] leading-none tracking-[-0.01em] uppercase">
        <h2 id="experience-title" className="text-black">
          Work experience
        </h2>
        <p className="text-[#9a9a9a]">2022 — 2026</p>
      </div>
      <ol ref={listRef} className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:flex lg:justify-between">
        {TIMELINE.map((t) => (
          <li key={t.org} className="text-[16px] leading-[1.05] tracking-[-0.01em]">
            <p className="font-mono text-[15px] tracking-[0.01em] text-[#77cf10]">{t.when}</p>
            <p className="mt-[6px] text-black">{t.org}</p>
            <p className="mt-[8px] text-[#a6a6a6]">
              {t.lines.map((l, i) => (
                <span key={l}>
                  {i > 0 && <br />}
                  {l}
                </span>
              ))}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}

/*
  A cue pinned low on the left edge (below the intro text it would otherwise cross), so it's clear there's more
  below the photos: shown while the collage is on screen and the timeline
  isn't yet. Rotated to read bottom to top, its arrow pointing down; a click
  glides to the timeline.

  Portalled to <body>: inside the smoothed content a fixed element would
  scroll with the page.
*/
function ExperienceCue({ collageRef, timelineRef }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const seen = { collage: false, timeline: false }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen[e.target === collageRef.current ? 'collage' : 'timeline'] = e.isIntersecting
      setShown(seen.collage && !seen.timeline)
    })
    if (collageRef.current) io.observe(collageRef.current)
    if (timelineRef.current) io.observe(timelineRef.current)
    return () => io.disconnect()
  }, [collageRef, timelineRef])

  const go = (e) => {
    e.preventDefault()
    const target = timelineRef.current
    if (!target) return
    const smoother = ScrollSmoother.get()
    if (smoother) smoother.scrollTo(target, true, 'center center')
    else target.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return createPortal(
    <a
      href="#experience"
      onClick={go}
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      className={`fixed top-[68%] left-[clamp(6px,1vw,14px)] z-40 -translate-y-1/2 rotate-180 font-mono text-[12px] leading-none tracking-[0.04em] whitespace-nowrap text-[#8a8a8a] uppercase transition-[opacity,color] duration-300 [writing-mode:vertical-rl] hover:text-black ${shown ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <span aria-hidden="true">← </span>Work experience
    </a>,
    document.body,
  )
}

export default function AboutNext() {
  const collageRef = useRef(null)
  const timelineRef = useRef(null)
  return (
    <main className="bg-noise pt-[clamp(96px,7.4vw,106px)] font-sans" style={{ paddingInline: GUTTER }}>
      <Intro />
      <Collage sectionRef={collageRef} />
      <Timeline listRef={timelineRef} />
      <ExperienceCue collageRef={collageRef} timelineRef={timelineRef} />
      <Footer inset />
    </main>
  )
}
