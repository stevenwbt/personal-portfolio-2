import Footer from './components/Footer'
import Nav from './components/Nav'
import useSmoothScroll from './hooks/useSmoothScroll'
import CaseAccordant from './pages/CaseAccordant'
import CaseDelta from './pages/CaseDelta'
import CaseFlux from './pages/CaseFlux'
import CaseLoopsen from './pages/CaseLoopsen'
import CaseSwitchback from './pages/CaseSwitchback'
import CaseGoogle from './pages/CaseGoogle'
import Home from './pages/Home'
import AboutNext from './pages/AboutNext'
import HomeNext, { HomeNextNav } from './pages/HomeNext'
import HomeLanding from './pages/HomeLanding'
import HomeCanvas, { ABOUT_CANVAS_PATH, CANVAS_PATH, CanvasNav } from './pages/HomeCanvas'
import AboutCanvas from './pages/AboutCanvas'
import Luckruns from './pages/Luckruns'
import Playground from './pages/Playground'
import InspectToolbar from './inspect/InspectToolbar'
import InspectLayer from './inspect/InspectLayer'
import { useRoute } from './router'

const PAGES = {
  '/work/google-android-security': CaseGoogle,
  '/work/delta-dental': CaseDelta,
  '/work/accordant': CaseAccordant,
  '/work/flux': CaseFlux,
  '/work/switchback': CaseSwitchback,
  '/work/loopsen': CaseLoopsen,
  '/playground/luckruns': Luckruns,
  // The previous homepage, kept reachable while the new one settles in.
  '/home-old': Home,
}

// The new homepage's old address, kept working for links already shared.
if (window.location.pathname === '/home-next') {
  window.history.replaceState({}, '', `/${window.location.search}${window.location.hash}`)
}

/*
  Pages that bring their own top bar and sign-off, so they skip the site-wide
  Nav and Footer: the homepage and its About page, sharing the same top bar.
*/
/* The landing page's bar spans the page (Figma "PORTFOLIO", 638:3672). */
const WideNav = () => <HomeNextNav wide />
const HOME = { Page: HomeLanding, Nav: WideNav }
const STANDALONE = {
  '/': HOME,
  // The collage homepage, kept reachable now that the clover leads.
  '/home-collage': { Page: HomeNext, Nav: HomeNextNav },
  '/about': { Page: AboutNext, Nav: WideNav },
  '/playground': { Page: Playground, Nav: WideNav },
  // The horizontal canvas, kept for reference; nothing links to it now.
  [CANVAS_PATH]: { Page: HomeCanvas, Nav: CanvasNav },
  // About as the next stretch of the same wall. /about stays as it was.
  [ABOUT_CANVAS_PATH]: { Page: AboutCanvas, Nav: CanvasNav },
}

export default function App() {
  const route = useRoute()
  const Page = PAGES[route]
  const isOldHome = Page === Home

  // Rebuilt per route: trigger positions belong to the page that's mounted.
  useSmoothScroll(route)

  // Anything unknown lands on the homepage.
  if (!Page) {
    const { Page: Standalone, Nav: StandaloneNav } = STANDALONE[route] ?? HOME
    return (
      <>
        <StandaloneNav />
        {/* Inspect: fixed, so outside the smoothed content. */}
        <InspectLayer />
        <InspectToolbar />
        <div id="smooth-wrapper">
          <div id="smooth-content">
            <Standalone />
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      {/* Fixed, so it stays outside the smoothed content — see useSmoothScroll.
          The new bar everywhere; the old one only on the parked old homepage. */}
      {isOldHome ? <Nav /> : <HomeNextNav />}
      <InspectLayer />
      <InspectToolbar />

      <div id="smooth-wrapper">
        <div id="smooth-content">
          <Page />
          <Footer />
        </div>
      </div>
    </>
  )
}
