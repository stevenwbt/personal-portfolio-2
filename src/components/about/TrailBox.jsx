import { useRef } from 'react'
import { TRAIL } from '../../data/about'
import ImageTrail from '../ImageTrail'

/*
  The shared display surface.

  Wandering the cursor across it lays down snapshots (ImageTrail: the next
  photo appears wherever the pointer has travelled far enough from the last
  one, and the one nine places back is taken down). Hovering a dotted word in
  the copy pins a single image instead (`peek`).

  The gap of 40 is about half of 1/20th of the viewport, so the trail reads as
  one ribbon rather than visible steps; the tail of 9 rises to match, or a
  denser trail would just be a shorter one.
*/
export default function TrailBox({ peek, className = '' }) {
  const boxRef = useRef(null)

  return (
    <div
      ref={boxRef}
      className={`trailbox relative mt-10 flex min-h-[clamp(240px,26vw,420px)] items-center justify-center overflow-hidden rounded-[10px] max-[900px]:hidden ${className}`}
    >
      {/* An SVG stroke is the only way to hold a 7px dash while the box resizes. */}
      <svg className="trailbox-frame" aria-hidden="true">
        <rect />
      </svg>

      <ImageTrail targetRef={boxRef} photos={TRAIL} gap={40} tail={9} life={1000} />

      {peek && (
        <div className="peek-card" style={{ aspectRatio: peek.ratio }}>
          <img src={peek.src} alt="" style={{ objectFit: peek.fit ?? 'cover' }} />
          {peek.label && <span className="tc-label">{peek.label}</span>}
        </div>
      )}
    </div>
  )
}
