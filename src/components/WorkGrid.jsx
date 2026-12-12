import Link from './Link'
import GlowBackground from './GlowBackground'
import googleLogo from '../assets/home2/google-logo.png'
import android from '../assets/home2/android.png'
/* Loopsen's thumbnail is its motion piece: the loop drawn, the wordmark, then
   the voice note becoming a card. An animated WebP, so it plays and loops on
   its own like an image. */
import loopsenThumb from '../assets/home2/loopsen-thumb.webp'
/* Delta Dental, Accordant, Switchback and Flux reuse their motion thumbnails
   from the old homepage. */
import switchbackVideo from '../assets/images/work-switchback.webm'
import switchbackPoster from '../assets/images/work-switchback-poster.jpg'
import fluxVideo from '../assets/images/work-flux.webm'
import fluxPoster from '../assets/images/work-flux.png'
import ddMotion from '../assets/images/work-dd.webp'
import accordantVideo from '../assets/images/work-accordant.webm'
import accordantPoster from '../assets/images/work-accordant.png'

/* Google is composed from its pieces over a glow. Every other card is one
   moving thumbnail filling the card: an animated WebP (Loopsen, Delta Dental)
   or a muted looping video (Accordant, Switchback, Flux). */
const imageArt = (src) =>
  function ImageArt() {
    return <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
  }
const LoopsenArt = imageArt(loopsenThumb)

/* A muted looping clip filling the card, its still shown until it plays. The
   old covers carry their own rounded frame line, so the clip is zoomed a touch
   to push that line past the card's edge, where the card clips it. */
const videoArt = (src, poster) =>
  function VideoArt() {
    return (
      <video
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 size-full scale-[1.04] object-cover"
      />
    )
  }
const SwitchbackArt = videoArt(switchbackVideo, switchbackPoster)
const FluxArt = videoArt(fluxVideo, fluxPoster)
/* Accordant's clip is wider than the card, and both old covers carry their own
   rounded frame line. Accordant sits whole across the card's middle (its white
   ground meets the card's above and below), zoomed a touch inside a clipping
   box so that frame line falls outside it. Delta Dental fills the card from
   the top, keeping its wordmark, zoomed the same way. */
const AccordantArt = () => (
  <div className="absolute inset-x-0 top-1/2 aspect-[1600/790] -translate-y-1/2 overflow-hidden">
    <video
      src={accordantVideo}
      poster={accordantPoster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className="size-full scale-[1.04] object-cover"
    />
  </div>
)
const DeltaArt = () => (
  <img
    src={ddMotion}
    alt=""
    className="absolute inset-0 size-full origin-[50%_30%] scale-[1.04] object-cover object-top"
  />
)

const GoogleArt = () => (
  <>
    {/* A warm yellow-and-green glow behind the logos. */}
    <GlowBackground />
    <img
      src={googleLogo}
      alt=""
      className="absolute top-[18.2%] left-1/2 h-[55.2%] w-[48.8%] -translate-x-1/2 object-cover"
    />
    <img
      src={android}
      alt=""
      className="absolute top-[66.9%] left-1/2 h-[61.6%] w-[30.9%] -translate-x-1/2 object-cover"
    />
  </>
)

/*
  `ratio` varies by card so the two columns fall out of step, a staggered wall
  rather than a grid.
*/
const PROJECTS = [
  {
    href: '/work/google-android-security',
    title: (
      <>
        Designing AI-Powered Workflows
        <br />
        for Google Android Security Patching
      </>
    ),
    year: '2025',
    ratio: '16 / 9',
    Art: GoogleArt,
  },
  {
    href: '/work/delta-dental',
    title: (
      <>
        Enhancing Enrollment Experiences for
        <br />
        Delta Dental’s Brokers and Employers
      </>
    ),
    year: '2025',
    ratio: '4 / 3',
    Art: DeltaArt,
  },
  {
    href: '/work/loopsen',
    title: (
      <>
        Designing AI-Powered Experiences
        <br />
        for Everyday Task Continuity with Loopsen
      </>
    ),
    year: '2026',
    ratio: '3 / 2',
    Art: LoopsenArt,
  },
  {
    href: '/work/accordant',
    title: (
      <>
        Simplifying Design System Discovery and Adoption
        <br />
        through AI with Accordant
      </>
    ),
    year: '2025',
    ratio: '16 / 9',
    Art: AccordantArt,
  },
  {
    href: '/work/switchback',
    title: (
      <>
        Designing a Hiking App
        <br />
        for the Trip, Not the Trail, with Switchback
      </>
    ),
    year: '2026',
    ratio: '4 / 3',
    Art: SwitchbackArt,
  },
  {
    href: '/work/flux',
    title: (
      <>
        Designing a Unified Workspace
        <br />
        for Distributed Teams with Flux
      </>
    ),
    year: '2025',
    ratio: '3 / 2',
    Art: FluxArt,
  },
]

const ProjectCard = ({ href, title, year, ratio, Art, order }) => (
  <Link
    to={href}
    // Inspect can select and drag it (src/inspect).
    data-inspect="card"
    style={{ '--order': order }}
    className="group relative order-(--order) flex flex-col gap-[10px] md:order-none"
  >
    <div
      style={{ aspectRatio: ratio }}
      className="relative overflow-hidden border border-[#ececec] bg-white"
    >
      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.02]">
        <Art />
      </div>
    </div>
    {/* Title on the left, year in the same size on the right. */}
    <div className="flex items-start justify-between gap-6 text-[clamp(0.95rem,1.15vw,1.0625rem)] leading-[1.15] tracking-[-0.03em]">
      <p className="text-[#4d4d4d]">{title}</p>
      <p className="shrink-0 text-[#6e6e6e]">{year}</p>
    </div>
  </Link>
)

/* Alternate projects between the two columns: evens left, odds right. On a
   phone the columns dissolve (display: contents) and `order` puts the cards
   back in their listed order. */
const COLUMNS = [0, 1].map((c) =>
  PROJECTS.map((p, i) => ({ ...p, order: i })).filter((_, i) => i % 2 === c),
)

/* The two columns of project cards, on the homepage. */
export default function WorkGrid() {
  return (
    <div className="flex flex-col gap-[48px] md:flex-row md:items-start md:gap-[clamp(16px,1.6vw,24px)]">
      {COLUMNS.map((col, c) => (
        <div key={c} className="contents md:flex md:flex-1 md:flex-col md:gap-[56px]">
          {col.map((p) => (
            <ProjectCard key={p.href} {...p} />
          ))}
        </div>
      ))}
    </div>
  )
}
