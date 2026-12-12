import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import stillClover from '../../assets/canvas/chrome-clover.png'
import { announceFormed, nudge } from './store'

/*
  The landing page's centrepiece: the chrome clover, live.

  What loads, and when:
  · Nothing shows until the live clover's first finished frame, which fades
    in; there's no static placeholder flashing first on a refresh.
  · three.js and the scene are a separate chunk, fetched only once the
    browser is idle and the clover is on screen, and only where WebGL 2
    works.
  · The still render (the image the 3D was traced from) is only the
    fallback: shown where WebGL 2 isn't available or the scene fails.
  · Off screen, the render loop stops (frameloop "never"), so scrolling to
    the work costs no GPU time.
  · If the scene fails to load or throws, the still simply stays.
*/

const CloverScene = lazy(() => import('./CloverScene'))

const hasWebGL2 = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

class Fallback extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError?.()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const KEY_TURN = 1.6 // rad/s kick per arrow press

export default function MetallicClover({ className = '' }) {
  const boxRef = useRef(null)
  const [canRender] = useState(hasWebGL2)
  const [load, setLoad] = useState(false)
  const [active, setActive] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const showStill = !canRender || failed

  // No live clover coming: let the page reveal itself straight away.
  useEffect(() => {
    if (showStill) announceFormed()
  }, [showStill])
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  // Visible or not: drives both the first load and the pause.
  useEffect(() => {
    const box = boxRef.current
    if (!box || !canRender) return
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '80px' })
    io.observe(box)
    return () => io.disconnect()
  }, [canRender])

  // Start fetching three.js once the page has settled.
  useEffect(() => {
    if (!canRender || !active || load) return
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 200))
    const cancel = window.cancelIdleCallback ?? clearTimeout
    const id = idle(() => setLoad(true), { timeout: 1200 })
    return () => cancel(id)
  }, [canRender, active, load])

  const onKeyDown = (e) => {
    const k = {
      ArrowLeft: [-KEY_TURN, 0],
      ArrowRight: [KEY_TURN, 0],
      ArrowUp: [0, -KEY_TURN],
      ArrowDown: [0, KEY_TURN],
    }[e.key]
    if (!k) return
    e.preventDefault()
    nudge(k[0], k[1])
  }

  return (
    <div
      ref={boxRef}
      data-inspect="clover"
      // Focusable only when it can actually be turned.
      tabIndex={ready ? 0 : undefined}
      role="img"
      aria-label={
        ready
          ? 'A chrome clover in 3D. Drag, or use the arrow keys, to turn it.'
          : 'A chrome clover.'
      }
      onKeyDown={ready ? onKeyDown : undefined}
      className={`relative aspect-square rounded-[12px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111] ${className}`}
    >
      {/* The fallback still, sized to match the live clover's framing. */}
      {showStill && (
        <img
          src={stillClover}
          alt=""
          width="880"
          height="880"
          draggable="false"
          className="pointer-events-none absolute inset-[19%] size-[62%] select-none"
        />
      )}
      {load && !failed && (
        <Fallback onError={() => setFailed(true)}>
          <Suspense fallback={null}>
            <div
              className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
            >
              <CloverScene active={active} still={still} onReady={() => setReady(true)} />
            </div>
          </Suspense>
        </Fallback>
      )}
    </div>
  )
}
