import Link from './Link'
/* Google's thumbnail is the Vidar Android animation: the agent at work, then
   the Google and Android marks over the warm glow. */
import googleVideo from '../assets/images/work-google.webm'
import googlePoster from '../assets/images/work-google-poster.jpg'
/* Loopsen's thumbnail is its motion piece: the loop drawn, the wordmark, then
   the voice note becoming a card. An animated WebP, so it plays and loops on
   its own like an image. */
import loopsenThumb from '../assets/home2/loopsen-thumb.webp'
/* Accordant, Switchback and Flux reuse their motion thumbnails from the old
   homepage. Delta Dental's is its own animation: the wordmark, then the
   enrollment screen under the logo. */
import switchbackVideo from '../assets/images/work-switchback.webm'
import switchbackPoster from '../assets/images/work-switchback-poster.jpg'
import fluxVideo from '../assets/images/work-flux.webm'
import fluxPoster from '../assets/images/work-flux.png'
import ddVideo from '../assets/images/work-dd.webm'
import ddPoster from '../assets/images/work-dd-poster.jpg'
import accordantVideo from '../assets/images/work-accordant.webm'
import accordantPoster from '../assets/images/work-accordant.png'

/* Every card is one moving thumbnail filling the card: an animated WebP
   (Loopsen) or a muted looping video (Google, Delta Dental, Accordant,
   Switchback, Flux). */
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
/* Accordant's clip is wider than the card, and its old cover carries its own
   rounded frame line. It sits whole across the card's middle (its white ground
   meets the card's above and below), zoomed a touch inside a clipping box so
   that frame line falls outside it. */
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
/* Delta Dental's clip is 16:9 in a 4:3 card: it fills the card, its sides
   cropped, the logo and screen staying in the middle. No frame line, so no zoom. */
const DeltaArt = () => (
  <video
    src={ddVideo}
    poster={ddPoster}
    autoPlay
    muted
    loop
    playsInline
    preload="metadata"
    className="absolute inset-0 size-full object-cover"
  />
)

/* Google's clip carries no frame line of its own, so it fills the card unzoomed. */
const GoogleArt = () => (
  <video
    src={googleVideo}
    poster={googlePoster}
    autoPlay
    muted
    loop
    playsInline
    preload="metadata"
    className="absolute inset-0 size-full object-cover"
  />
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
