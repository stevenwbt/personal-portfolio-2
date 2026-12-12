import { useSyncExternalStore } from 'react'

/*
  The site-wide tool: 'cursor' (the plain portfolio, the default on every
  load) or 'inspect' (the technical layer over it). Global, so Inspect stays
  on as you move between pages, and readable outside React: the clover's
  render loop checks it every frame.
*/

let mode = 'cursor'
const listeners = new Set()

export const inspectStore = {
  get: () => mode,
  set(next) {
    if (next === mode) return
    mode = next
    // A hook for CSS: no text selection, plain arrows instead of link hands.
    if (next === 'inspect') document.documentElement.dataset.inspect = ''
    else delete document.documentElement.dataset.inspect
    listeners.forEach((l) => l(mode))
  },
  subscribe(l) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export const useInspectMode = () => useSyncExternalStore(inspectStore.subscribe, inspectStore.get)
