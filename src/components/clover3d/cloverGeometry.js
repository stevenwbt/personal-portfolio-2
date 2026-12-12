import { BufferAttribute, BufferGeometry } from 'three'
import { RADII, radiusAt } from './cloverProfile'

/*
  The clover as a closed, inflated solid: a sphere whose every latitude ring
  is the traced outline, scaled.

  Parametrised by θ (around the outline) and φ (front pole → rim → back pole):

      x = R(θ) · S(φ) · cos θ          S = |sin φ|^(2/n)
      y = R(θ) · S(φ) · sin θ          C = sign(cos φ) · |cos φ|^(2/n)
      z = D · C(φ) · dip(θ, φ) − crease(x, y)

  · n > 2 makes the cross-section a superellipse rather than a lens, so the
    rim stays full and rounded like an inflated balloon instead of pinching
    to a knife edge.
  · The lobes belong to the rim: toward the poles each ring relaxes to a
    circle of the outline's mean radius (weighted by S^LOBE), so the middle
    is one round puff and no creases run in from the notches.
  · dip lowers the surface where the outline is narrow (the notches between
    lobes), so each lobe reads as its own puff and the notches as valleys.
  · crease is the curved fold on the upper-left lobe of the reference: a
    groove pressed into the front face along a curve.

  The grid wraps in θ (shared seam vertices) and closes on a single vertex at
  each pole, so computeVertexNormals() gives a seamless, smooth surface. No
  UVs: the material is reflective and needs none.
*/

const N = 3.2 // superellipse exponent of the cross-section
const DEPTH = 0.36 // half-thickness at the centre, in outline radii
const DIP = 0.18 // how much narrow stretches of the outline sink
const LOBE = 5 // how close to the rim the lobes take over
const MEAN = RADII.reduce((a, b) => a + b, 0) / RADII.length

/* The fold: a curve across the upper-left lobe (outline units, y up), from the
   left tip down through the bottom of the V and up to the right tip. */
const CREASE = { p0: [-0.66, 0.6], p1: [-0.2, -0.12], p2: [-0.13, 0.8], width: 0.085, depth: 0.12 }
const CREASE_PTS = Array.from({ length: 48 }, (_, i) => {
  const t = i / 47
  const u = 1 - t
  const { p0, p1, p2 } = CREASE
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ]
})

function creaseAt(x, y) {
  let best = Infinity
  let at = 0
  for (let i = 0; i < CREASE_PTS.length; i++) {
    const dx = x - CREASE_PTS[i][0]
    const dy = y - CREASE_PTS[i][1]
    const d = dx * dx + dy * dy
    if (d < best) {
      best = d
      at = i / (CREASE_PTS.length - 1)
    }
  }
  // Shallower toward the tips, so the fold fades out instead of stopping.
  const taper = Math.sin(Math.PI * at) ** 0.6
  return CREASE.depth * taper * Math.exp(-best / (CREASE.width * CREASE.width))
}

const spow = (v, p) => Math.sign(v) * Math.abs(v) ** p

export function createCloverGeometry({ segments = 160, rings = 80 } = {}) {
  const e = 2 / N
  // Front pole, rings − 1 latitude rings of `segments` vertices, back pole.
  const count = 2 + (rings - 1) * segments
  const pos = new Float32Array(count * 3)

  pos.set([0, 0, DEPTH - creaseAt(0, 0)], 0)
  let v = 1
  for (let j = 1; j < rings; j++) {
    const phi = (j / rings) * Math.PI
    const s = Math.abs(Math.sin(phi)) ** e
    const c = spow(Math.cos(phi), e)
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      const r = MEAN + (radiusAt(theta) - MEAN) * s ** LOBE
      const x = r * s * Math.cos(theta)
      const y = r * s * Math.sin(theta)
      let z = DEPTH * c * (1 - DIP * (1 - r) * s)
      // The fold is pressed into the front only.
      if (c > 0) z -= creaseAt(x, y) * c
      pos.set([x, y, z], v * 3)
      v++
    }
  }
  pos.set([0, 0, -DEPTH], v * 3)

  const tris = segments * 2 * (rings - 1)
  const index = new (count > 65535 ? Uint32Array : Uint16Array)(tris * 3)
  let k = 0
  const ring = (j, i) => 1 + (j - 1) * segments + (i % segments)
  // Front cap: fan from the pole to the first ring.
  for (let i = 0; i < segments; i++) index.set([0, ring(1, i), ring(1, i + 1)], (k++) * 3)
  // Bands between rings.
  for (let j = 1; j < rings - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const a = ring(j, i)
      const b = ring(j, i + 1)
      const c = ring(j + 1, i)
      const d = ring(j + 1, i + 1)
      index.set([a, c, b], (k++) * 3)
      index.set([b, c, d], (k++) * 3)
    }
  }
  // Back cap.
  const last = count - 1
  for (let i = 0; i < segments; i++) index.set([last, ring(rings - 1, i + 1), ring(rings - 1, i)], (k++) * 3)

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(pos, 3))
  geometry.setIndex(new BufferAttribute(index, 1))
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}
