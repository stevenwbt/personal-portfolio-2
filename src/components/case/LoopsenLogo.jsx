/*
  The Loopsen wordmark, written out by hand once when it mounts.

  From loopsen-logo-animated.svg: one continuous stroke drawn via
  stroke-dashoffset, then the dot. SMIL with fill="freeze", so it plays once
  and holds. Anyone who asked for less motion gets the finished mark.
*/
const PATH =
  'M9.64453 163.177C36.2763 175.013 62.9081 168.551 84.1834 150.486C107.635 130.574 124.578 96.5639 127.839 57.4236C134.06 1.43657 90.5147 -4.78421 71.8523 38.7612C50.8489 91.2697 59.3932 129.989 84.1834 150.486C103.447 166.414 132.521 171.337 165.164 163.177C174.267 160.143 182.711 155.793 190.445 150.475C230.278 123.086 251.244 70.0176 246.034 38.7612C239.813 -4.78421 196.268 1.43657 177.606 51.2028C157.728 97.5833 166.079 131.614 190.445 150.475C211.832 167.031 245.556 171.9 283.359 163.177C296.06 159.366 307.465 153.481 317.521 146.209C356.712 117.868 375.4 68.4649 370.45 38.7612C364.229 -4.78421 320.684 1.43657 302.021 51.2028C283.561 94.2755 292.491 126.697 317.521 146.209C343.1 166.15 385.495 172.609 432.658 163.177H488.645'

export default function LoopsenLogo({ className = '' }) {
  const calm =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  return (
    <svg
      viewBox="-10 -10 519 265"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Loopsen"
      className={className}
    >
      <path
        d={PATH}
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={calm ? 0 : 1}
        stroke="#111111"
        strokeWidth="19.2844"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {!calm && (
          <animate
            attributeName="stroke-dashoffset"
            from="1"
            to="0"
            dur="2s"
            begin="0.4s"
            calcMode="spline"
            keyTimes="0;1"
            keySplines="0.55 0.05 0.35 1"
            fill="freeze"
          />
        )}
      </path>
      <circle cx="252.257" cy="225.385" r={calm ? 19.284 : 0} fill="#111111">
        {!calm && (
          <animate
            attributeName="r"
            values="0;23;19.284"
            keyTimes="0;0.65;1"
            dur="0.4s"
            begin="2.45s"
            fill="freeze"
          />
        )}
      </circle>
    </svg>
  )
}
