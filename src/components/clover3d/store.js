import { useSyncExternalStore } from 'react'

/*
  The clover's settings and live facts, shared between the 3D scene and the
  Inspect panel.

  A plain object with subscribers rather than React state: the scene reads
  the settings inside useFrame (no re-render), and publishes what it really
  is (renderer, geometry, material, counts) once mounted, plus its rotation
  while it turns. Only the panel subscribes. Nothing here is editable from
  the page: Inspect reads, it doesn't tweak.
*/

export const SETTINGS = Object.freeze({
  metalness: 1,
  roughness: 0.06,
  envIntensity: 1.15,
  dispersion: 0.6,
  light: Object.freeze({ x: -2.2, y: 2.6, z: 3.4 }),
  // Degrees, XYZ order. A slight turn, so it reads as an object at rest
  // rather than a face-on icon.
  rotation: Object.freeze({ x: -8, y: 14, z: 0 }),
})

let state = { rotation: { ...SETTINGS.rotation }, info: null }
const listeners = new Set()

export const cloverStore = {
  get: () => state,
  set(patch) {
    state = { ...state, ...patch }
    listeners.forEach((l) => l(state))
  },
  subscribe(l) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export const useClover = () => useSyncExternalStore(cloverStore.subscribe, cloverStore.get)

/*
  The splash: the scene announces once that the chrome has (nearly) formed,
  so the page can reveal itself around it. The wrapper announces it too when
  the scene can't run, so the page never waits on a clover that won't come.
*/
export const FORMED_EVENT = 'clover:formed'
let formed = false
export function announceFormed() {
  if (formed) return
  formed = true
  window.dispatchEvent(new Event(FORMED_EVENT))
}
export const hasFormed = () => formed

/*
  Keyboard turns: the wrapper queues an angular kick, the scene takes it on
  its next frame and lets it coast like a throw.
*/
let pending = null
export function nudge(yaw, pitch) {
  pending = { yaw: (pending?.yaw ?? 0) + yaw, pitch: (pending?.pitch ?? 0) + pitch }
}
export function takeNudge() {
  const n = pending
  pending = null
  return n
}
