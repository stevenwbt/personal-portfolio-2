import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Footer from '../components/Footer'
import MetallicClover from '../components/clover3d/MetallicClover'
import ShaderBackground from '../components/ShaderBackground'
import { FORMED_EVENT, hasFormed } from '../components/clover3d/store'
import WorkGrid from '../components/WorkGrid'

/*
  The landing page, from Figma "PORTFOLIO" (node 638:3672): one screen with
  the chrome clover in the middle and the line about me along the bottom
  left, then the selected work.

  The clover is a live three.js object (components/clover3d); the Inspect
  tool (src/inspect) shows how it and the rest of the page are built. It
  loads after the page and fades in on its first frame, so neither the
  headline nor the work below ever waits on WebGL.

  Served at `/`; it carries its own top bar and sign-off, so App renders it
  without the site-wide Nav and Footer.
*/

const GUTTER = 'clamp(16px,2.08vw,30px)'

gsap.registerPlugin(ScrollTrigger)

/*
  The scroll: the hero holds still and the work slides up over it.

  One scrubbed timeline, from the top of the page until the work's top edge
  reaches the top of the screen. The hero is moved down exactly as far as the
  page scrolls, so it reads as standing still; the work (opaque, above it)
  covers it. Over the first stretch a soft fade grows above the work's top
  edge, so the hero dissolves into it instead of meeting a hard line.

  A transform rather than a pin or position: sticky: the smoother moves the
  whole page with a transform, which sticky can't see through, and this
  effect is set up before the smoother exists. Under reduced motion none of
  it runs and the page scrolls plainly.
*/
function useHeroHold(mainRef, heroRef, workRef, shadeRef) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      // Layout distance from the page top to the work; both ride the same
      // smoother transform, so the difference is untouched by it.
      const distance = () =>
        workRef.current.getBoundingClientRect().top - mainRef.current.getBoundingClientRect().top

      gsap
        .timeline({
          scrollTrigger: {
            start: 0,
            end: () => `+=${distance()}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .to(heroRef.current, { y: () => distance(), ease: 'none', duration: 1 }, 0)
        .to(shadeRef.current, { opacity: 1, ease: 'none', duration: 0.2 }, 0)
    })

    return () => ctx.revert()
  }, [mainRef, heroRef, workRef, shadeRef])
}

/*
  The splash: on arrival only the clover shows, spinning in as its wireframe
  (CloverScene's intro). Everything else on the page, the top bar included,
  waits hidden and the page can't scroll; once the chrome has nearly formed
  the scene announces it and the rest fades in around it (index.css,
  html[data-splash]).

  Skipped when arriving for the work (#work), under reduced motion, or once
  the clover has already formed this visit. A safety timer reveals the page
  regardless, so a slow or failed load never leaves it blank.
*/
const SPLASH_MAX_MS = 7000

function useSplash() {
  useEffect(() => {
    const root = document.documentElement
    if (
      hasFormed() ||
      window.location.hash === '#work' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    root.dataset.splash = ''
    const reveal = () => delete root.dataset.splash
    window.addEventListener(FORMED_EVENT, reveal)
    const timer = setTimeout(reveal, SPLASH_MAX_MS)
    return () => {
      window.removeEventListener(FORMED_EVENT, reveal)
      clearTimeout(timer)
      reveal()
    }
  }, [])
}

export default function HomeLanding() {
  useSplash()
  const mainRef = useRef(null)
  const heroRef = useRef(null)
  const workRef = useRef(null)
  const shadeRef = useRef(null)
  useHeroHold(mainRef, heroRef, workRef, shadeRef)

  // Arriving with #work (the bar's `work` from another page): wait for the
  // smoother to settle, then glide to the work.
  useEffect(() => {
    if (window.location.hash !== '#work') return
    const t = setTimeout(() => {
      const work = workRef.current
      if (!work) return
      const smoother = ScrollSmoother.get()
      if (smoother) smoother.scrollTo(work, true, 'top top')
      else work.scrollIntoView({ behavior: 'smooth' })
    }, 700)
    return () => clearTimeout(t)
  }, [])

  return (
    <main ref={mainRef} className="bg-noise relative overflow-x-clip font-sans" style={{ paddingInline: GUTTER }}>
      {/* ── Hero ── the bar's clearance on top, the clover centred in what's
          left, the headline on the bottom edge. A little short of the screen
          on desktop, so the first row of work is already in view. */}
      <section
        ref={heroRef}
        aria-label="Introduction"
        className="relative isolate flex will-change-transform min-h-[100svh] flex-col pt-[clamp(84px,9vw,120px)] pb-[clamp(28px,4vw,48px)] lg:min-h-[calc(100svh-clamp(170px,22svh,240px))]"
      >
        {/* A faint green wash drifting behind the clover, edge to edge,
            fading out before the hero's bottom so it never ends in a line. */}
        <ShaderBackground
          data-splash-hide
          className="absolute inset-y-0 -z-10 h-full [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
          style={{ left: `calc(-1 * ${GUTTER})`, width: `calc(100% + 2 * ${GUTTER})` }}
        />
        <div className="relative flex flex-1 items-center justify-center">
          <div className="relative">
            <MetallicClover className="w-[min(86vw,60svh,680px)] lg:w-[min(48svh,560px)]" />
            {/* The splash's line: shown only while the clover spins in, then
                dissolves as the page appears (index.css, data-splash-only). */}
            <p
              data-splash-only
              aria-hidden="true"
              className="pointer-events-none absolute top-[86%] left-1/2 -translate-x-1/2 font-mono text-[12px] leading-none tracking-[0.04em] whitespace-nowrap text-[#6e6e6e]"
            >
              stay with me
            </p>
          </div>
        </div>

        <div data-splash-hide className="flex flex-col gap-6">
          <div>
            <p className="mb-[0.35em] text-[clamp(12px,0.9vw,14px)] leading-none font-medium tracking-[-0.01em] text-[#8a8a8a]">
              Steven Heng / <span lang="zh">方伟全</span> / Sté (stay) with me.
            </p>
            <h1 className="font-serif text-[clamp(1.45rem,2.5vw,2.6rem)] leading-[1.12] font-normal tracking-[-0.01em] text-[#5a5a5a]">
              Product Designer who engineers clarity, moves fast, and minds the little things.
            </h1>
            <p className="mt-[0.15em] text-[clamp(0.95rem,1.25vw,1.25rem)] leading-[1.2] tracking-[-0.02em] text-[#b0b0b0]">
              Also a perfumer, currently building a fragrance label / Prev. @ Google and Delta Dental.
            </p>
          </div>
        </div>
      </section>

      {/* ── Selected work ── full-bleed and opaque, so it covers the hero as
          it slides up over it; the padding puts the content back on the
          gutters. */}
      <section
        ref={workRef}
        id="work"
        data-splash-hide
        aria-labelledby="work-title"
        className="bg-noise relative z-10 pt-[clamp(32px,3vw,48px)] pb-[clamp(48px,6vw,80px)]"
        style={{ marginInline: `calc(-1 * ${GUTTER})`, paddingInline: GUTTER }}
      >
        {/* No hard edge where the work meets the hero: the work's own paper
            carries on above it, fading to nothing, so the hero dissolves into
            it. Faded in on scroll, once the two overlap. */}
        <div
          ref={shadeRef}
          aria-hidden="true"
          className="bg-noise pointer-events-none absolute inset-x-0 bottom-full h-[clamp(90px,11vw,170px)] opacity-0 [mask-image:linear-gradient(to_bottom,transparent,black)]"
        />
        <div className="mb-[clamp(24px,2.6vw,40px)] flex items-baseline justify-between border-t border-[#ededed] pt-[14px] font-mono text-[12px] leading-none tracking-[-0.01em] uppercase">
          <h2 id="work-title" className="text-black">
            Selected work
          </h2>
          <p className="text-[#9a9a9a]">2024 — 2026</p>
        </div>
        <WorkGrid />
        <Footer inset />
      </section>
    </main>
  )
}
