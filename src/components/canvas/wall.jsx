import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Ruler from './Ruler'
import Minimap from './Minimap'
import CanvasToolbar from './CanvasToolbar'
import { lodFor, ZOOM_PRESETS } from './camera'
import { createTools, TOOLS } from './tools'
import { navigate } from '../../router'

/*
  The wall: everything a canvas page shares, whatever hangs on it.

  HomeCanvas (Work) and AboutCanvas (About) are two regions of one portfolio
  wall. Each page only declares its objects and how to draw them; the way
  the wall scrolls, zooms, is measured, arranged and inspected, and how the
  camera travels from one region to the next, all live here so the two can
  never behave differently.

    useMedia             a media query as state
    useCanvasSource      one interface over the horizontal or vertical scroll
    useCanvasBehaviour   wheel, pinch, keys, grab-to-pan, position memory
    useCanvasTools       Browse / Arrange / Inspect, zoom, selection
    useTravel            the camera's glide between regions
    CanvasChrome         marks, readout, toolbar, ruler and map
*/

export const DESKTOP = '(min-width: 768px)'
const REDUCED = '(prefers-reduced-motion: reduce)'
export const reduced = () => window.matchMedia(REDUCED).matches

/* Controls inside an object (sliders, the perspective index, experiments)
   keep their own pointer and keys: the wall never pans or steps from them. */
const OWN_POINTER = '[data-no-pan], input, textarea, select, [role="slider"]'
const OWN_KEYS =
  'input, textarea, select, [contenteditable], [role="slider"], [role="radio"], [data-keys]'

export function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatches(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return matches
}

/* Where visitors have moved things, for this session only. */
export const readMoved = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key)) ?? {}
  } catch {
    return {}
  }
}

/* Puts an object at its grid place on desktop; on a phone it just flows. */
export const placeIn = (moved) => (o) => {
  const [dx, dy] = moved[o.key] ?? [0, 0]
  const style = { '--x': o.x, '--y': o.y, '--ow': o.w, '--dx': dx, '--dy': dy }
  if (o.rot) style['--rot'] = o.rot
  return style
}

/* ── Scroll source ────────────────────────────────────────────────────────
   One interface over whichever axis the canvas is using, so the ruler, the
   keyboard and the position memory never need to know which. */
export function useCanvasSource(scrollerRef, worldRef, frameRefs, horizontal) {
  return useMemo(() => {
    const frames = () => frameRefs.current.filter(Boolean)
    const read = () => {
      const scroller = scrollerRef.current
      if (horizontal && scroller) {
        const max = Math.max(0, scroller.scrollWidth - scroller.clientWidth)
        const fs = frames()
        // Zoomed out until the whole wall is in the window: nothing to
        // scroll, so the ruler shows where each object sits on the wall,
        // all of it in view.
        if (max < 1 && worldRef.current) {
          const wr = worldRef.current.getBoundingClientRect()
          const stops = fs.map((f) => {
            const r = f.getBoundingClientRect()
            return Math.round(((r.left + r.width / 2 - wr.left) / wr.width) * 1000)
          })
          return { pos: 0, max: 1000, stops, whole: true }
        }
        // A stop centres its object in the window; the first and last
        // come to rest against the wall's two ends. Measured from the real
        // boxes, so a moved object or a new zoom moves its stop with it.
        const half = scroller.clientWidth / 2
        const base = scroller.scrollLeft - scroller.getBoundingClientRect().left
        const stops = fs.map((f) => {
          const r = f.getBoundingClientRect()
          return Math.round(Math.min(Math.max(base + r.left + r.width / 2 - half, 0), max))
        })
        return { pos: scroller.scrollLeft, max, stops }
      }
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      // Where each frame's label reaches a little below the top bar.
      const stops = frames().map((f) =>
        Math.min(Math.max(f.getBoundingClientRect().top + window.scrollY - 96, 0), max),
      )
      return { pos: window.scrollY, max, stops }
    }
    const scrollTo = (pos, smooth) => {
      const behavior = smooth && !reduced() ? 'smooth' : 'instant'
      if (horizontal) scrollerRef.current?.scrollTo({ left: pos, behavior })
      else window.scrollTo({ top: pos, behavior })
    }
    // Layout changes (resize, zoom, a moved object) reach every listener.
    const LAYOUT = ['resize', 'canvas:camera', 'canvas:moved']
    const subscribe = (fn, kind = 'scroll') => {
      const target = horizontal ? scrollerRef.current : window
      if (kind === 'scroll') target?.addEventListener('scroll', fn, { passive: true })
      LAYOUT.forEach((t) => window.addEventListener(t, fn))
      return () => {
        if (kind === 'scroll') target?.removeEventListener('scroll', fn)
        LAYOUT.forEach((t) => window.removeEventListener(t, fn))
      }
    }
    return { read, scrollTo, subscribe }
  }, [scrollerRef, worldRef, frameRefs, horizontal])
}

/* Next and previous frame from wherever the canvas is, including between two. */
const neighbour = ({ pos, stops }, dir) => {
  if (dir > 0) return stops.find((s) => s > pos + 2) ?? stops[stops.length - 1]
  for (let i = stops.length - 1; i >= 0; i--) if (stops[i] < pos - 2) return stops[i]
  return 0
}

/* The position as a fractional frame index, so it survives a resize. */
export const toIndex = ({ pos, stops }) => {
  for (let i = 0; i < stops.length - 1; i++) {
    if (pos < stops[i + 1]) return i + (pos - stops[i]) / (stops[i + 1] - stops[i] || 1)
  }
  return stops.length - 1
}
const fromIndex = (f, stops) => {
  const i = Math.min(Math.floor(f), stops.length - 1)
  const next = stops[i + 1] ?? stops[i]
  return stops[i] + (next - stops[i]) * (f - i)
}

/* ── Canvas behaviour ─────────────────────────────────────────────────────
   Native horizontal scrolling does the real work; this only fills the gaps:

   - A vertical wheel pans sideways, since there's nothing to scroll
     vertically. Horizontal trackpad swipes stay native and untouched;
     pinch (ctrl + wheel) zooms the camera about the pointer.
   - Left/Right, PageUp/PageDown, Home and End step between frames.
   - A mouse can grab the canvas and drag it. A drag that moves more than a
     few pixels swallows the click at its end, so it never opens a project.
     Controls inside objects (OWN_POINTER) keep their own drags.
   - The position is remembered for the session, so coming back from a case
     study lands where you left. */
export function useCanvasBehaviour(mainRef, scrollerRef, source, horizontal, camera, storeKey) {
  useEffect(() => {
    if (!horizontal) return
    const main = mainRef.current
    const scroller = scrollerRef.current
    if (!main || !scroller) return

    // Restore where the canvas was left.
    const saved = Number.parseFloat(sessionStorage.getItem(storeKey))
    if (Number.isFinite(saved)) {
      scroller.scrollTo({
        left: fromIndex(saved, source.read().stops),
        behavior: 'instant',
      })
    }

    /* Where the canvas is, in frames. Kept on every scroll, so a resize (which
       changes every frame's width but not scrollLeft) can put the canvas back
       on the same spot instead of letting it drift between frames. */
    let at = toIndex(source.read())
    let saveTimer = 0
    const onScroll = () => {
      at = toIndex(source.read())
      clearTimeout(saveTimer)
      saveTimer = setTimeout(() => sessionStorage.setItem(storeKey, at.toFixed(3)), 120)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    const onResize = () => {
      const keep = at
      scroller.scrollTo({
        left: fromIndex(keep, source.read().stops),
        behavior: 'instant',
      })
      at = keep
    }
    window.addEventListener('resize', onResize)

    const onWheel = (e) => {
      const inside = scroller.contains(e.target)
      // A pinch (which arrives as ctrl + wheel) zooms the camera about the
      // pointer. The keyboard's browser zoom is left alone.
      if (e.ctrlKey) {
        if (!inside) return
        e.preventDefault()
        const k = e.deltaMode === 1 ? 0.05 : 0.0125
        camera.zoomAt(camera.zoom * Math.exp(-e.deltaY * k), e.clientX, e.clientY)
        return
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? scroller.clientWidth : 1
      const vertical = Math.abs(e.deltaY) > Math.abs(e.deltaX)
      // Sideways gestures over the canvas are the browser's own, and so is
      // vertical scrolling once the zoom makes the wall taller than the window.
      const tall = scroller.scrollHeight > scroller.clientHeight + 1
      if (inside && (!vertical || tall)) return
      e.preventDefault()
      scroller.scrollLeft += (vertical ? e.deltaY : e.deltaX) * unit
    }
    main.addEventListener('wheel', onWheel, { passive: false })
    // Safari's pinch.
    let gz = 1
    const onGestureStart = (e) => {
      e.preventDefault()
      gz = camera.zoom
    }
    const onGesture = (e) => {
      e.preventDefault()
      camera.zoomAt(gz * e.scale, e.clientX, e.clientY)
    }
    main.addEventListener('gesturestart', onGestureStart)
    main.addEventListener('gesturechange', onGesture)

    const onKey = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target.closest?.(OWN_KEYS)) return
      const state = source.read()
      let to
      if (e.key === 'ArrowRight' || e.key === 'PageDown') to = neighbour(state, 1)
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') to = neighbour(state, -1)
      else if (e.key === 'Home') to = 0
      else if (e.key === 'End') to = state.max
      else return
      e.preventDefault()
      source.scrollTo(to, true)
    }
    window.addEventListener('keydown', onKey)

    // Grab and drag, for a mouse.
    const onPointerDown = (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      if (e.target.closest?.(OWN_POINTER)) return
      const startX = e.clientX
      const startLeft = scroller.scrollLeft
      let panning = false
      const move = (ev) => {
        const dx = ev.clientX - startX
        if (!panning && Math.abs(dx) < 5) return
        if (!panning) {
          panning = true
          scroller.dataset.panning = ''
        }
        scroller.scrollLeft = startLeft - dx
      }
      const up = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        if (!panning) return
        delete scroller.dataset.panning
        // The click that ends a drag isn't a click on whatever it ended over.
        const swallow = (ev) => {
          ev.preventDefault()
          ev.stopPropagation()
        }
        window.addEventListener('click', swallow, {
          capture: true,
          once: true,
        })
        setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    }
    const noDrag = (e) => e.preventDefault()
    scroller.addEventListener('pointerdown', onPointerDown)
    scroller.addEventListener('dragstart', noDrag)

    return () => {
      clearTimeout(saveTimer)
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      main.removeEventListener('wheel', onWheel)
      main.removeEventListener('gesturestart', onGestureStart)
      main.removeEventListener('gesturechange', onGesture)
      window.removeEventListener('keydown', onKey)
      scroller.removeEventListener('pointerdown', onPointerDown)
      scroller.removeEventListener('dragstart', noDrag)
    }
  }, [mainRef, scrollerRef, source, horizontal, camera, storeKey])
}

/* ── Tools ────────────────────────────────────────────────────────────────
   Selection, arranging, inspecting and their marks (tools.js), the zoom
   from the toolbar and keyboard, and the overview's click-to-focus. */
const MODE_KEYS = Object.fromEntries(TOOLS.map((t) => [t.key.toLowerCase(), t.id]))
const typing = (t) => t.closest?.('input, textarea, select, [contenteditable]')

export function useCanvasTools({
  horizontal,
  camera,
  objects,
  moved,
  movedKey,
  scrollerRef,
  worldRef,
  mainRef,
  overlayRef,
  readoutRef,
}) {
  const toolsRef = useRef(null)
  const [chosenMode, setMode] = useState('browse')
  const mode = horizontal ? chosenMode : 'browse'
  const modeRef = useRef(mode)
  const [zoom, setZoom] = useState(1)
  const [selected, setSelected] = useState(null)
  const [undoState, setUndoState] = useState({ steps: 0, moved: 0 })

  useEffect(() => {
    if (!horizontal) return
    const tools = createTools({
      camera,
      objects,
      moved,
      save: () => sessionStorage.setItem(movedKey, JSON.stringify(moved)),
      scroller: () => scrollerRef.current,
      world: () => worldRef.current,
      main: () => mainRef.current,
      overlay: () => overlayRef.current,
      readout: () => readoutRef.current,
      onHistory: (steps, count) => setUndoState({ steps, moved: count }),
    })
    toolsRef.current = tools
    tools.setMode(modeRef.current)
    mainRef.current.dataset.lod = lodFor(camera.zoom)
    return () => {
      tools.destroy()
      toolsRef.current = null
    }
  }, [horizontal, camera, objects, moved, movedKey, scrollerRef, worldRef, mainRef, overlayRef, readoutRef])

  useEffect(() => {
    modeRef.current = mode
    toolsRef.current?.setMode(mode)
  }, [mode])

  useEffect(() => {
    const onCamera = (e) => setZoom(Math.round(e.detail * 100) / 100)
    const onSelect = (e) => setSelected(e.detail)
    window.addEventListener('canvas:camera', onCamera)
    window.addEventListener('canvas:select', onSelect)
    return () => {
      window.removeEventListener('canvas:camera', onCamera)
      window.removeEventListener('canvas:select', onSelect)
    }
  }, [])

  /* Zoom from the toolbar or the keyboard: about the selection when there
     is one, otherwise the middle of the window. */
  const zoomTo = useCallback(
    (action) => {
      const tools = toolsRef.current
      if (!tools) return
      const sel = tools.selected && tools.boxOf(tools.selected)
      const [ox, oy] = sel ? camera.toScreen(sel.x + sel.w / 2, sel.y + sel.h / 2) : camera.centre()
      const z = camera.zoom
      if (action === 'in') {
        const next = ZOOM_PRESETS.find((p) => p > z + 0.001) ?? z * 1.25
        camera.zoomAt(next, ox, oy, 200)
      } else if (action === 'out') {
        const prev = [...ZOOM_PRESETS].reverse().find((p) => p < z - 0.001) ?? z / 1.25
        camera.zoomAt(prev, ox, oy, 200)
      } else if (action === 'fit') camera.fit(tools.bounds(), 320)
      else if (action === 'selection' && sel) camera.frame(sel, undefined, 320)
      else if (typeof action === 'number') camera.zoomAt(action, ox, oy, 220)
    },
    [camera],
  )

  // Keys: V / M / I for the tools; + and − to zoom; ⇧0 100%, ⇧1 fit,
  // ⇧2 the selection. Cmd/Ctrl combinations stay the browser's.
  useEffect(() => {
    if (!horizontal) return
    const onKey = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      const k = e.key.toLowerCase()
      if (!e.shiftKey && MODE_KEYS[k]) setMode(MODE_KEYS[k])
      else if (e.key === '=' || e.key === '+') zoomTo('in')
      else if (e.key === '-' || e.key === '_') zoomTo('out')
      else if (e.shiftKey && e.code === 'Digit0') zoomTo(1)
      else if (e.shiftKey && e.code === 'Digit1') zoomTo('fit')
      else if (e.shiftKey && e.code === 'Digit2') zoomTo('selection')
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [horizontal, zoomTo])

  /* From the overview, a click on an object glides in to it instead of
     opening it; outside Browse, so does a double-click. */
  useEffect(() => {
    const world = worldRef.current
    if (!horizontal || !world) return
    const keyAt = (t) => t.closest?.('[data-obj]')?.dataset.obj
    const focus = (key) => {
      const b = toolsRef.current?.boxOf(key)
      if (b) camera.frame(b, undefined, 360)
    }
    const onClick = (e) => {
      const key = keyAt(e.target)
      if (!key || modeRef.current !== 'browse' || mainRef.current.dataset.lod !== 'overview') return
      e.preventDefault()
      e.stopPropagation()
      focus(key)
    }
    const onDouble = (e) => {
      const key = keyAt(e.target)
      if (key && modeRef.current !== 'browse') focus(key)
    }
    world.addEventListener('click', onClick, true)
    world.addEventListener('dblclick', onDouble)
    return () => {
      world.removeEventListener('click', onClick, true)
      world.removeEventListener('dblclick', onDouble)
    }
  }, [horizontal, camera, worldRef, mainRef])

  // A silhouette picked on the map: select it and bring it to the middle.
  const pick = useCallback(
    (key) => {
      const tools = toolsRef.current
      const b = tools?.boxOf(key)
      if (!b) return
      tools.select(key)
      camera.frame(b, camera.zoom, 320)
    },
    [camera],
  )

  return { mode, setMode, modeRef, zoom, selected, undoState, toolsRef, zoomTo, pick }
}

/* ── Travel between regions ───────────────────────────────────────────────
   Work and About are two stretches of one wall, About to the right of
   Work. Going from one to the other, the camera carries on in that
   direction: the wall you're on slides away under the fixed bars, the
   next one slides in from the same side, and the URL changes in between,
   so the back button, direct links and new tabs all still work.

   `travel` asks whichever wall is mounted to leave; with none mounted (or
   on a phone, or under reduced motion) it simply navigates. */
const TRAVEL_KEY = 'ste:travel'
const TRAVEL = 'cubic-bezier(.55,0,.75,.2)'
const ARRIVE = 'cubic-bezier(.16,.84,.3,1)'

/* True while a page is being arrived at by travel (read before effects). */
export const arriving = () => Boolean(sessionStorage.getItem(TRAVEL_KEY))

export function travel(to, dir) {
  const ev = new CustomEvent('canvas:depart', { detail: { to, dir }, cancelable: true })
  if (window.dispatchEvent(ev)) navigate(to)
}

export function useTravel(stageRef, horizontal) {
  // Leaving: slide away in the direction of travel, then change the URL.
  useEffect(() => {
    const onDepart = (e) => {
      const stage = stageRef.current
      if (!horizontal || !stage || reduced()) return
      e.preventDefault()
      const { to, dir } = e.detail
      sessionStorage.setItem(TRAVEL_KEY, String(dir))
      stage.style.pointerEvents = 'none'
      const anim = stage.animate(
        [
          { transform: 'translate3d(0,0,0)', opacity: 1 },
          { transform: `translate3d(${-dir * 22}vw,0,0)`, opacity: 0 },
        ],
        { duration: 340, easing: TRAVEL, fill: 'forwards' },
      )
      anim.onfinish = () => navigate(to)
    }
    window.addEventListener('canvas:depart', onDepart)
    return () => window.removeEventListener('canvas:depart', onDepart)
  }, [stageRef, horizontal])

  // Arriving: carry on from the same side, before the first paint.
  useLayoutEffect(() => {
    const dir = Number(sessionStorage.getItem(TRAVEL_KEY))
    // Cleared a beat later, so StrictMode's second run still sees it.
    const clear = setTimeout(() => sessionStorage.removeItem(TRAVEL_KEY), 0)
    const stage = stageRef.current
    if (!dir || !horizontal || !stage || reduced()) return () => clearTimeout(clear)
    const anim = stage.animate(
      [
        { transform: `translate3d(${dir * 22}vw,0,0)`, opacity: 0 },
        { transform: 'translate3d(0,0,0)', opacity: 1 },
      ],
      { duration: 620, easing: ARRIVE },
    )
    return () => {
      clearTimeout(clear)
      anim.cancel()
    }
  }, [stageRef, horizontal])
}

/* ── Ruler and map ────────────────────────────────────────────────────────
   The ruler, and above it the map it expands into (Minimap). The map opens
   on intent, not on passing: a pointer resting on the ruler for a moment,
   keyboard focus arriving in it, or the MAP toggle, which keeps it open
   until pressed again or Escape. It closes a moment after the pointer
   leaves both. It rises out of the ruler's right end, beside its toggle,
   small enough to leave the work in view. Desktop only: a phone has no
   wall to map. */
const OPEN_DELAY = 380
const CLOSE_DELAY = 320
const MAP_W = 264

function RulerAndMap({ source, horizontal, scrollerRef, worldRef, onPick, objects, labels }) {
  const [hovering, setHovering] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const timer = useRef(0)
  const open = horizontal && (pinned || hovering || focused)

  useEffect(() => () => clearTimeout(timer.current), [])

  const intend = (next, delay) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setHovering(next), delay)
  }

  return (
    <div
      className="canvas-ruler relative w-full md:pointer-events-auto"
      onPointerEnter={(e) => e.pointerType === 'mouse' && intend(true, OPEN_DELAY)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && intend(false, CLOSE_DELAY)}
      onFocus={(e) => e.target.matches(':focus-visible') && setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setPinned(false)
        setHovering(false)
        setFocused(false)
      }}
    >
      {horizontal && (
        <div
          aria-hidden={!open}
          inert={!open}
          className={`absolute right-0 bottom-[calc(100%+10px)] origin-bottom-right rounded-[6px] border border-[#ececec] bg-white/92 p-[6px] backdrop-blur-[6px] transition-[opacity,clip-path,translate] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none ${
            open
              ? 'translate-y-0 opacity-100 [clip-path:inset(0_0_0_0_round_8px)]'
              : 'pointer-events-none translate-y-[6px] opacity-0 [clip-path:inset(100%_0_0_0_round_8px)]'
          }`}
        >
          <Minimap
            open={open}
            width={MAP_W}
            scrollerRef={scrollerRef}
            worldRef={worldRef}
            objects={objects}
            onPick={onPick}
          />
        </div>
      )}
      <Ruler source={source} labels={labels} className="w-full" />
      {horizontal && (
        <button
          type="button"
          aria-pressed={pinned}
          aria-label="Map of the canvas"
          onClick={() => {
            setPinned((p) => !p)
            if (pinned) setHovering(false)
          }}
          className={`absolute top-[7px] left-[calc(100%+16px)] flex items-center gap-[6px] rounded-[4px] font-mono text-[10px] leading-none tracking-[0.02em] uppercase transition-colors duration-150 outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#111] ${
            open ? 'text-[#111]' : 'text-[#9b9b9b] hover:text-[#111]'
          }`}
        >
          <svg aria-hidden="true" width="14" height="10" viewBox="0 0 14 10" fill="none">
            <rect x="0.5" y="0.5" width="13" height="9" rx="1" stroke="currentColor" />
            <rect
              x="3.5"
              y="2.5"
              width="4"
              height="5"
              fill="currentColor"
              opacity={pinned ? 1 : 0.35}
            />
          </svg>
          Map
        </button>
      )}
    </div>
  )
}

/* ── Chrome ───────────────────────────────────────────────────────────────
   Everything fixed over the wall: the construction marks (one SVG sheet,
   drawn by tools.js in screen space from world geometry), the readout of
   real numbers, the toolbar, and the ruler at the foot of the window. */
export function CanvasChrome({
  tools: { mode, setMode, zoom, selected, undoState, toolsRef, zoomTo, pick },
  overlayRef,
  readoutRef,
  source,
  horizontal,
  scrollerRef,
  worldRef,
  objects,
  labels,
}) {
  return (
    <>
      <svg
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 hidden size-full overflow-visible font-mono text-[10px] tracking-[0.02em] md:block"
      />

      {mode !== 'browse' && (
        <div
          ref={readoutRef}
          className="canvas-readout pointer-events-none fixed z-30 hidden md:block"
        />
      )}

      <CanvasToolbar
        mode={mode}
        onMode={setMode}
        zoom={zoom}
        onZoom={zoomTo}
        hasSelection={Boolean(selected)}
        canUndo={undoState.steps > 0}
        canReset={undoState.moved > 0}
        onUndo={() => toolsRef.current?.undo()}
        onReset={() => toolsRef.current?.reset()}
      />

      {/* The ruler: fixed at the foot of the window while the wall moves
          behind it. A white wash under it on a phone, where content scrolls
          up beneath it; none on desktop, where the wall leaves it room. */}
      <nav
        aria-label="Canvas"
        className="fixed inset-x-0 bottom-0 z-30 flex justify-center bg-white/90 px-6 pt-3 pb-[max(8px,env(safe-area-inset-bottom))] md:pointer-events-none md:bottom-[clamp(10px,calc(24*var(--u)),28px)] md:bg-transparent md:p-0"
      >
        <RulerAndMap
          source={source}
          horizontal={horizontal}
          scrollerRef={scrollerRef}
          worldRef={worldRef}
          onPick={pick}
          objects={objects}
          labels={labels}
        />
      </nav>
    </>
  )
}
