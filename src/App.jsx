import Footer from './components/Footer'
import useSmoothScroll from './hooks/useSmoothScroll'
import CaseAccordant from './pages/CaseAccordant'
import CaseDelta from './pages/CaseDelta'
import CaseFlux from './pages/CaseFlux'
import CaseLoopsen from './pages/CaseLoopsen'
import CaseSwitchback from './pages/CaseSwitchback'
import CaseGoogle from './pages/CaseGoogle'
import AboutNext from './pages/AboutNext'
import SiteNav from './components/SiteNav'
import HomeLanding from './pages/HomeLanding'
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
}

// The new homepage's old address, kept working for links already shared.
if (window.location.pathname === '/home-next') {
  window.history.replaceState({}, '', `/${window.location.search}${window.location.hash}`)
}

/*
  Pages that bring their own top bar and sign-off, so they skip the site-wide
  Footer: the homepage, About and the playground, sharing the wide top bar.
*/
/* The landing page's bar spans the page (Figma "PORTFOLIO", 638:3672). */
const WideNav = () => <SiteNav wide />
const HOME = { Page: HomeLanding, Nav: WideNav }
const STANDALONE = {
  '/': HOME,
  '/about': { Page: AboutNext, Nav: WideNav },
  '/playground': { Page: Playground, Nav: WideNav },
}

export default function App() {
  const route = useRoute()
  const Page = PAGES[route]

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
          Case studies get the compact bar; the main pages bring the wide one. */}
      <SiteNav />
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
