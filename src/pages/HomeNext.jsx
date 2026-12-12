import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SplitFlap from '../components/SplitFlap'
import IdCollage from '../components/IdCollage'
import SquareTrail from '../components/SquareTrail'
import Link from '../components/Link'
import Footer from '../components/Footer'
import GlowBackground from '../components/GlowBackground'
import { navigate } from '../router'
import cloverMark from '../assets/canvas/clover-mark.svg'
import divider from '../assets/canvas/divider.svg'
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

/*
  The next homepage, from Figma "PORTFOLIO / Desktop - 9" (node 507:762).
  Served at `/`; it carries its own top bar and sign-off, so App renders it
  without the site-wide Nav and Footer.

  Positions are the Figma frame's, expressed as percentages of each 1440-wide
  box so the layout scales down instead of being pinned to pixels.
*/

gsap.registerPlugin(ScrollTrigger)

/* The ID card slides right, under the perfume, so the headline can sit over
   the collage's lower-left corner. */
const COLLAGE_LAYOUT = { card: { left: 51, top: 66.5, width: 69 } }

/* The headline's ending, cycled in order. */
const PHRASES = [
  'builds beyond pixels.',
  'embraces ambiguity.',
  'thinks in systems.',
  'questions defaults.',
  'makes things real.',
]

/*
  The bar's links, shared by the new homepage and the new About page.
  `work` is the project sheet on the homepage (see goToWork); the other two
  are routes.
*/
const WORK_HREF = '/#work'
const LINKS = [
  { label: 'work', href: WORK_HREF },
  { label: 'about', href: '/about' },
  { label: 'playground', href: '/playground' },
]

/*
  Scroll to the project sheet and stop where it has taken over the screen
  (its top at the top). Through the smoother when it's running, since a native
  jump moves the scrollbar but not the smoothed content; plain scrolling under
  reduced motion, where there's no smoother. Stops the click here so the
  site-wide in-page link handler (which lands 120px short) doesn't also fire.
*/
const scrollToWork = (sheet) => {
  const smoother = ScrollSmoother.get()
  if (smoother) smoother.scrollTo(sheet, true, 'top top')
  else sheet.scrollIntoView({ behavior: 'smooth' })
}

/* On the homepage, scroll; from any other page, go home with #work, which
   HomeNext picks up once it has mounted. */
const goToWork = (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()
  const sheet = document.getElementById('work')
  if (sheet) scrollToWork(sheet)
  else navigate(WORK_HREF)
}

/* The canvas bar's links: grey on hover, the current page underlined in
   acid green. */
const linkStyle =
  'shrink-0 rounded-[4px] transition-colors duration-150 hover:text-[#8a8a8a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111] aria-[current=page]:underline aria-[current=page]:decoration-[#b5e640] aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-[5px]'

/* Which link is the page you're on: the homepage is the work. */
const CURRENT = { '/': 'work', '/about': 'about', '/playground': 'playground' }

/*
  The top bar, in the canvas wall's style (HomeCanvas.jsx, CanvasNav), so the
  website and the canvas share one bar: top left, white, a hairline border,
  the clover, a short rule, then the links in DM Mono. Fixed, so App renders
  it outside #smooth-wrapper: ScrollSmoother transforms the content, and a
  fixed element inside a transform scrolls away with it.
*/
/* The clover on the homepage: there's nowhere to go, so scroll to the top. */
const toTop = () => {
  if (window.location.pathname !== '/') return
  const smoother = ScrollSmoother.get()
  if (smoother) smoother.scrollTo(0, true)
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

/*
  The bar doubles as a progress bar: a thin green line along its bottom edge
  (inside the bar) grows from the left as the page is scrolled, and the clover turns with the scroll, about a
  full turn for every 2,400px. Both ease after the scroll rather than jump
  with it, so they keep pace with the smoothed page. Under reduced motion the
  fill still shows progress but the clover stays still.

  The clover's Link turns, not the image, so the splash's spin (on the image)
  and this never fight over the same transform.
*/
const SPIN_PER_PX = 0.15 // degrees

function useScrollProgress(fillRef, spinRef) {
  useEffect(() => {
    const fill = fillRef.current
    const spin = spinRef.current
    if (!fill || !spin) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const toFill = gsap.quickTo(fill, 'scaleX', { duration: still ? 0 : 0.35, ease: 'power2.out' })
    const toSpin = still
      ? null
      : gsap.quickTo(spin, 'rotation', { duration: 0.6, ease: 'power2.out' })

    const update = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      toFill(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0)
      toSpin?.(y * SPIN_PER_PX)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    // The page's height changes as pages swap and media loads.
    const ro = new ResizeObserver(update)
    ro.observe(document.body)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
      gsap.killTweensOf([fill, spin])
    }
  }, [fillRef, spinRef])
}

/*
  `wide`: the landing page's variant, from Figma "PORTFOLIO" (node 638:3672).
  The bar spans the page between the gutters and the links spread evenly
  across it, with no rule after the clover.
*/
export function HomeNextNav({ wide = false }) {
  const fillRef = useRef(null)
  const spinRef = useRef(null)
  useScrollProgress(fillRef, spinRef)
  const current = CURRENT[window.location.pathname]

  return (
    <header
      data-home-nav
      className={`pointer-events-none fixed inset-x-0 top-4 z-40 px-4 md:top-[calc(40*var(--u))] ${
        wide ? 'md:px-[clamp(16px,2.08vw,30px)]' : 'md:px-[calc(72*var(--u))]'
      }`}
    >
      <nav
        aria-label="Main"
        data-nav-pill
        className={`pointer-events-auto relative flex max-w-full items-center gap-[clamp(12px,1.6vw,22px)] overflow-hidden rounded-[8px] border border-[#ededed] bg-white px-[8px] py-[7px] ${
          wide ? 'w-full' : 'w-fit'
        }`}
      >
        {/* How far down the page: a thin line along the bar's bottom edge. */}
        <span
          ref={fillRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[#77cf10]"
          style={{ transform: 'scaleX(0)' }}
        />
        {/* The way home, from any page; on the homepage, back to the top. */}
        <Link
          ref={spinRef}
          to="/"
          aria-label="Home"
          onClick={toTop}
          className="flex shrink-0 rounded-[4px] transition-opacity duration-150 hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]"
        >
          <img
            data-nav-clover
            src={cloverMark}
            alt=""
            width="20"
            height="20"
            className="size-[20px] shrink-0"
          />
        </Link>
        {/* The splash's line, shown in the bar before the links take its place. */}
        <span
          data-nav-tagline
          aria-hidden="true"
          className="invisible absolute inset-0 flex items-center justify-center font-mono text-[12px] leading-none tracking-[0.04em] whitespace-nowrap text-black uppercase opacity-0"
        >
          stay with me
        </span>
        {/* The rule rides with the links, so the splash brings it in with them. */}
        <ul
          data-nav-links
          className={`flex min-w-0 items-center gap-[clamp(12px,1.6vw,22px)] pr-[4px] font-mono text-[12px] leading-none tracking-[-0.01em] text-black uppercase ${
            wide ? 'flex-1 justify-around' : ''
          }`}
        >
          <li aria-hidden="true" className={wide ? 'hidden' : 'flex'}>
            <img src={divider} alt="" width="22" height="1" className="h-px w-[16px] shrink-0 rotate-90" />
          </li>
          {LINKS.map((l) => (
            <li key={l.label} className="flex">
              {l.href === WORK_HREF ? (
                <a
                  href={l.href}
                  onClick={goToWork}
                  aria-current={current === l.label ? 'page' : undefined}
                  className={linkStyle}
                >
                  {l.label}
                </a>
              ) : (
                <Link
                  to={l.href}
                  aria-current={current === l.label ? 'page' : undefined}
                  className={linkStyle}
                >
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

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
export const PROJECTS = [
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
    className="group relative order-(--order) flex flex-col gap-[20px] md:order-none"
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
      <p className="text-black">{title}</p>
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

/* The two columns of project cards, shared with the landing page. */
export function WorkGrid() {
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

/* The page gutter, shared by <main> and the sheet that grows out past it. */
const GUTTER = 'clamp(16px,2.08vw,30px)'

/*
  The scroll: the work sheet rises over the hero and becomes the page.

  One scrubbed timeline, from the top of the page until the sheet's top edge
  reaches the top of the screen:
    · the hero drifts down at about half the scroll speed, shrinking and
      dimming a little, so the sheet visibly slides up over it;
    · over the last stretch the sheet's surface widens from the gutters to
      the screen edges and its top corners flatten, so it arrives as the
      whole page with the glass nav floating over it.

  Only the surface (an absolutely positioned layer behind the cards) changes
  width. The cards keep theirs, so nothing reflows while you scroll. Under
  reduced motion none of this runs and the page is the static design.
*/
function useSheetTakeover(mainRef, heroRef, sheetRef, paperRef) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Layout distance from the page top to the sheet; both boxes ride the
      // same smoother transform, so the difference is untouched by it.
      const distance = () =>
        sheetRef.current.getBoundingClientRect().top - mainRef.current.getBoundingClientRect().top

      gsap
        .timeline({
          scrollTrigger: {
            start: 0,
            end: () => `+=${distance()}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(
          heroRef.current,
          {
            y: () => distance() * 0.5,
            scale: 0.94,
            autoAlpha: 0.35,
            transformOrigin: '50% 0%',
            ease: 'none',
            duration: 1,
          },
          0,
        )
        .to(
          paperRef.current,
          {
            left: 0,
            right: 0,
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
            ease: 'power1.in',
            duration: 0.45,
          },
          0.55,
        )
    })

    return () => ctx.revert()
  }, [mainRef, heroRef, sheetRef, paperRef])
}

/*
  The splash, in one motion:
    1. a clover spins alone in the middle of the screen;
    2. the bar grows out of it, reading “stay with me”;
    3. the bar rises to its place at the top;
    4. the collage is laid down piece by piece, like a scrapbook page, the
       Seattle stamp thumping down last;
    5. the work sheet rises, the headline appears, and the bar's line gives
       way to its links.

  It moves the real bar and collage, so it ends exactly on the page. It's a
  welcome, so it plays once per visit (per browser tab), and only when the
  visit starts on the homepage. Never when coming back to it: from a project,
  the clover, the browser's back button (which can reload the page), or a
  link from elsewhere on the site. Skipped under reduced motion and when
  arriving at #work; a click, tap or key press jumps to the end. Scrolling is
  held until it's done. Add ?splash to the address to see it again.
*/
const SPLASH_ORDER = ['card', 'passport', 'childhood', 'jakarta', 'perfume', 'seattle']
const SPLASH_KEY = 'ste:splash-seen'

const remember = () => {
  try {
    sessionStorage.setItem(SPLASH_KEY, '1')
  } catch {
    // Storage blocked: the in-memory flag below still covers this visit.
  }
  splashSeen = true
}

/* Decided once, when the site loads. */
let splashSeen = (() => {
  if (new URLSearchParams(window.location.search).has('splash')) return false
  try {
    if (sessionStorage.getItem(SPLASH_KEY)) return true
  } catch {
    // Storage blocked: decide from this load alone.
  }
  const nav = performance.getEntriesByType?.('navigation')[0]
  const cameBack = nav?.type === 'back_forward'
  let fromSite = false
  try {
    fromSite = !!document.referrer && new URL(document.referrer).origin === window.location.origin
  } catch {
    // An unreadable referrer counts as arriving from outside.
  }
  const landedHome = ['/', '/home-next'].includes(window.location.pathname)
  return cameBack || fromSite || !landedHome
})()
// Starting anywhere else counts as having been welcomed.
if (splashSeen) remember()

function useSplash(heroRef, headRef, sheetRef) {
  // Before the first paint, so the finished page never flashes up first.
  useLayoutEffect(() => {
    if (splashSeen || window.location.hash) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const header = document.querySelector('[data-home-nav]')
    const collage = heroRef.current?.querySelector('[data-collage]')
    if (!header || !collage) return
    const pill = header.querySelector('[data-nav-pill]')
    const clover = header.querySelector('[data-nav-clover]')
    const tagline = header.querySelector('[data-nav-tagline]')
    const links = header.querySelector('[data-nav-links]')
    const items = [...links.children]
    const pieces = SPLASH_ORDER.map((k) => collage.querySelector(`[data-piece="${k}"]`)).filter(
      Boolean,
    )
    const around = [headRef.current, sheetRef.current]
    window.scrollTo(0, 0)

    // Held scroll, without hiding the scrollbar (which would shift the page).
    const hold = (e) => e.preventDefault()
    const holdKeys = (e) => {
      if ([' ', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key))
        e.preventDefault()
    }
    let tl
    const skip = () => tl?.progress(1)
    const release = () => {
      window.removeEventListener('wheel', hold)
      window.removeEventListener('touchmove', hold)
      window.removeEventListener('keydown', holdKeys)
      window.removeEventListener('pointerdown', skip, true)
      window.removeEventListener('keydown', skip, true)
    }
    window.addEventListener('wheel', hold, { passive: false })
    window.addEventListener('touchmove', hold, { passive: false })
    window.addEventListener('keydown', holdKeys)
    window.addEventListener('pointerdown', skip, true)
    window.addEventListener('keydown', skip, true)

    const ctx = gsap.context(() => {
      // The bar's full size, and how far it sits above the screen's middle.
      const bar = pill.getBoundingClientRect()
      const toMiddle = window.innerHeight / 2 - (bar.top + bar.height / 2)
      // The bar sits top left: centre the clover alone, then the whole bar
      // as it grows, before it goes back to its corner.
      const centreClosed = window.innerWidth / 2 - (bar.left + bar.height / 2)
      const centreOpen = window.innerWidth / 2 - (bar.left + bar.width / 2)
      // Just the clover: its left padding on both sides, square.
      const closed = bar.height
      // Even space either side of the clover while the box is closed.
      const border = parseFloat(getComputedStyle(pill).borderLeftWidth) || 0
      const padLeft = getComputedStyle(pill).paddingLeft
      const centred = (closed - clover.offsetWidth) / 2 - border

      gsap.set(header, { x: centreClosed, y: toMiddle })
      gsap.set(pill, { width: closed, paddingLeft: centred, paddingRight: 0, overflow: 'hidden' })
      gsap.set([links, ...pieces, ...around], { autoAlpha: 0 })
      gsap.set(pill, { autoAlpha: 0, scale: 0.6 })

      tl = gsap.timeline({
        delay: 0.2,
        onComplete: () => {
          remember()
          release()
          // Only what the splash set: the pieces keep their own inline placement.
          gsap.set([header, collage, ...pieces, ...around, ...items], {
            clearProps: 'transform,opacity,visibility,filter',
          })
          gsap.set(pill, {
            clearProps: 'transform,opacity,visibility,width,paddingLeft,paddingRight,overflow',
          })
          gsap.set([links, clover], { clearProps: 'transform,opacity,visibility' })
          gsap.set(tagline, { clearProps: 'transform,opacity,visibility,letterSpacing' })
          // The sheet moved while the scroll was measured; measure again.
          ScrollTrigger.refresh()
        },
      })

      // 1. The clover spins in.
      tl.to(pill, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0).fromTo(
        clover,
        { rotation: -180 },
        { rotation: 720, duration: 1.6, ease: 'power2.inOut' },
        0,
      )

      // 2. The bar grows out of it, and the line spreads into place.
      tl.to(pill, { width: bar.width, duration: 0.8, ease: 'power3.inOut' }, 1.5)
        .to(header, { x: centreOpen, duration: 0.8, ease: 'power3.inOut' }, 1.5)
        .to(pill, { paddingLeft: padLeft, duration: 0.8, ease: 'power3.inOut' }, 1.5)
        .set(pill, { paddingRight: '' }, 1.5)
        .fromTo(
          tagline,
          { autoAlpha: 0, letterSpacing: '0.4em' },
          { autoAlpha: 1, letterSpacing: '0.04em', duration: 0.7, ease: 'power3.out' },
          1.9,
        )

      // 3. Up to the top.
      tl.to(header, { x: 0, y: 0, duration: 0.9, ease: 'power3.inOut' }, 3.1)

      // 4. The scrapbook: each piece lifted, turned and shadowed, then pressed
      //    flat; the stamp comes down hard and the page gives a little.
      const lifted = 'drop-shadow(0px 22px 20px rgba(0,0,0,0.22))'
      const flat = 'drop-shadow(0px 0px 0px rgba(0,0,0,0))'
      const laid = 3.6
      pieces.forEach((el, i) => {
        const at = laid + i * 0.24
        if (el.dataset.piece === 'seattle') {
          tl.fromTo(
            el,
            { autoAlpha: 0, scale: 1.9, rotation: -10 },
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.24, ease: 'power4.in' },
            at + 0.15,
          )
            .to(collage, { scale: 0.98, duration: 0.06, ease: 'power2.out' })
            .to(collage, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.35)' })
        } else {
          const turn = (i % 2 ? 1 : -1) * (7 + i * 1.5)
          tl.fromTo(
            el,
            { autoAlpha: 0, y: -36, scale: 1.18, rotation: turn, filter: lifted },
            {
              autoAlpha: 1,
              y: 0,
              scale: 1,
              rotation: 0,
              filter: flat,
              duration: 0.6,
              ease: 'back.out(1.5)',
            },
            at,
          )
        }
      })

      // 5. The rest of the landing, and the line becomes the links.
      const done = laid + pieces.length * 0.24 + 0.5
      tl.fromTo(
        sheetRef.current,
        { autoAlpha: 0, y: 140 },
        { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' },
        done,
      )
        .fromTo(
          headRef.current,
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out' },
          done + 0.15,
        )
        .to(tagline, { autoAlpha: 0, y: -10, duration: 0.35, ease: 'power2.in' }, done + 0.3)
        .set(links, { autoAlpha: 1 }, done + 0.55)
        .fromTo(
          items,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.08, ease: 'power2.out' },
          done + 0.55,
        )
    })

    return () => {
      // Leaving part-way through still counts (React's dev double-run, which
      // tears down before anything has played, doesn't).
      if (tl && tl.progress() > 0) remember()
      release()
      ctx.revert()
    }
  }, [heroRef, headRef, sheetRef])
}

export default function HomeNext() {
  const mainRef = useRef(null)
  const heroRef = useRef(null)
  const sheetRef = useRef(null)
  const paperRef = useRef(null)
  const headRef = useRef(null)
  useSheetTakeover(mainRef, heroRef, sheetRef, paperRef)
  useSplash(heroRef, headRef, sheetRef)

  /*
    Arriving with #work (the nav's `work` from another page): wait for the
    smoother to settle (it resets to the top and re-measures at ~600ms), then
    glide to the sheet.
  */
  useEffect(() => {
    if (window.location.hash !== '#work') return
    const t = setTimeout(() => sheetRef.current && scrollToWork(sheetRef.current), 700)
    return () => clearTimeout(t)
  }, [])

  /*
    The square trail belongs to the page background: never over the project
    sheet, and off once the sheet has risen past the middle of the screen.
  */
  const trailEnabled = useCallback((e) => {
    const sheet = sheetRef.current
    if (!sheet) return false
    if (e.target instanceof Node && sheet.contains(e.target)) return false
    return sheet.getBoundingClientRect().top > window.innerHeight * 0.5
  }, [])

  return (
    /* Top padding clears the fixed bar (45px down, 49px tall) and then leaves
       room to breathe: about 96px of air below it on a wide screen, where the
       frame had 32px. */
    <main
      ref={mainRef}
      className="bg-noise relative overflow-x-clip px-[clamp(16px,2.08vw,30px)] pt-[clamp(130px,10.4vw,170px)] font-sans"
    >
      {/* Three small squares in the site's colours chase the cursor. First in
          the page, so the hero's text and collage sit over them and the sheet
          (z-10) covers them. */}
      <SquareTrail targetRef={mainRef} enabled={trailEnabled} />

      {/* ── Hero ──
          The ID collage in the middle with the headline laid over its
          lower-left corner. A little short of one screen, so the top of the
          project sheet peeks up at the bottom as the cue to scroll. */}
      <section
        ref={heroRef}
        className="relative flex min-h-[calc(100svh-clamp(130px,10.4vw,170px)-clamp(110px,10vw,160px))] flex-col items-center will-change-transform"
      >
        {/* Sized against both the page width and the screen height, so the
            collage, the headline under it and the peeking sheet all fit on one screen. */}
        <div className="relative w-full max-w-[420px] lg:mb-[5%] lg:w-[min(44%,calc((100svh-330px)*0.95))] lg:max-w-[720px]">
          {/* Its own stacking context, so a raised piece can't climb over the
              headline. Each piece tips over when pressed. */}
          {/* Nudged left by half of the ID card's overhang, so the pile as a
              whole sits in the middle of the page. */}
          <IdCollage layout={COLLAGE_LAYOUT} className="isolate w-full lg:-translate-x-[6.4%]" />

          {/* Left-aligned text in a block centred on the page, pulled up over
              the ID card so the board covers its ROLE line. */}
          <div
            ref={headRef}
            className="relative z-[2] mt-8 lg:absolute lg:bottom-[-4.4%] lg:left-1/2 lg:mt-0 lg:-translate-x-1/2 lg:whitespace-nowrap"
          >
            <p className="text-[clamp(12px,0.9vw,14px)] leading-none tracking-[-0.01em] text-[#8a8a8a]">
              I’m Steven (Sté)
            </p>
            <h1
              aria-label={`Product Designer who ${PHRASES.join(' ')}`}
              className="mt-[0.12em] text-[clamp(1.6rem,2.3vw,2.4rem)] leading-none font-normal tracking-[-0.01em] text-black"
            >
              <span aria-hidden="true" className="block text-[0.66em] leading-[1.2]">
                Product Designer who
              </span>
              {/* A pale backing plate, like the board's housing. */}
              <span className="mt-[0.06em] inline-block bg-[#f1f1f1] p-[0.1em]">
                <SplitFlap phrases={PHRASES} />
              </span>
            </h1>
          </div>
        </div>
      </section>

      {/* ── Work sheet ──
          Full-bleed (pulled out over the gutters) so its surface has room to
          grow to the screen edges; the padding puts the cards back where the
          frame has them. Stacks above the hero, which slides beneath it. */}
      <section
        ref={sheetRef}
        id="work"
        aria-label="Work"
        className="relative z-10 mx-[calc(-1*clamp(16px,2.08vw,30px))] px-[calc(clamp(16px,2.08vw,30px)+clamp(14px,2.08vw,30px))] pt-[73px] pb-[clamp(48px,6vw,80px)]"
      >
        {/* The sheet's surface: inset by the gutter to start, as in the frame. */}
        <div
          ref={paperRef}
          aria-hidden="true"
          className="absolute inset-y-0 -z-10 rounded-t-[12px] border-2 border-b-0 border-[#f3f3f3] bg-noise-soft"
          style={{ left: GUTTER, right: GUTTER }}
        />
        <div
          aria-hidden="true"
          className="absolute top-[26px] left-1/2 h-[5px] w-[150px] -translate-x-1/2 rounded-[31px] bg-[#d9d9d9]"
        />

        <WorkGrid />

        <Footer inset />
      </section>
    </main>
  )
}
