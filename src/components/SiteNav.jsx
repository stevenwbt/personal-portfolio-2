import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import Link from './Link'
import { navigate } from '../router'
import cloverMark from '../assets/canvas/clover-mark.svg'

/*
  The bar's links, shared by every page.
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
   HomeLanding picks up once it has mounted. */
const goToWork = (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  e.stopPropagation()
  const sheet = document.getElementById('work')
  if (sheet) scrollToWork(sheet)
  else navigate(WORK_HREF)
}

/* The bar's links: grey on hover; the current page in the clover's green,
   darkened so the small mono type still reads on white (about 5:1). */
const linkStyle =
  'shrink-0 rounded-[4px] transition-colors duration-150 hover:text-[#8a8a8a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111] aria-[current=page]:text-[#3f7a08] aria-[current=page]:hover:text-[#3f7a08]'

/* Which link is the page you're on: the homepage and the case studies are
   the work, the playground's projects the playground. */
const currentLink = (path) => {
  if (path === '/' || path.startsWith('/work/')) return 'work'
  if (path.startsWith('/about')) return 'about'
  if (path.startsWith('/playground')) return 'playground'
  return undefined
}

/*
  The top bar: top left, white, a hairline border,
  the clover, then the links in DM Mono. Fixed, so App renders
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
  The clover turns with the scroll, about a full turn for every 2,400px,
  easing after the scroll rather than jumping with it so it keeps pace with
  the smoothed page. Still under reduced motion.
*/
const SPIN_PER_PX = 0.15 // degrees

function useScrollSpin(spinRef) {
  useEffect(() => {
    const spin = spinRef.current
    if (!spin || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const toSpin = gsap.quickTo(spin, 'rotation', { duration: 0.6, ease: 'power2.out' })
    const update = () => toSpin(window.scrollY * SPIN_PER_PX)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      gsap.killTweensOf(spin)
    }
  }, [spinRef])
}

/*
  The site's one bar, on every page, from Figma "PORTFOLIO" (node 638:3672).
  It spans the page between the gutters and the links spread evenly across it.
*/
export default function SiteNav() {
  const spinRef = useRef(null)
  useScrollSpin(spinRef)
  const current = currentLink(window.location.pathname)

  return (
    <header
      data-home-nav
      className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 md:top-[calc(40*var(--u))] md:px-[clamp(16px,2.08vw,30px)]"
    >
      <nav
        aria-label="Main"
        data-nav-pill
        className="pointer-events-auto relative flex w-full max-w-full items-center gap-[clamp(12px,1.6vw,22px)] overflow-hidden rounded-[8px] border border-[#ededed] bg-white px-[8px] py-[7px]"
      >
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
        <ul
          data-nav-links
          className="flex min-w-0 flex-1 items-center justify-around gap-[clamp(12px,1.6vw,22px)] pr-[4px] font-mono text-[12px] leading-none tracking-[-0.01em] text-black uppercase"
        >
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
