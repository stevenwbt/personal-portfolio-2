/*
  A soft wash of blurred colour blobs over a pale base, with a faint dot grain
  on top. Fills its positioned parent (absolute, inset 0) and sits behind
  whatever comes after it. Yellow and green by default, in the site's accents.
  The blobs drift (glow-drift in index.css), each at its own pace, unless the
  viewer prefers reduced motion.
*/

const BLOBS = [
  { color: '#fde047', opacity: 0.78, className: '-top-[14%] -left-[6%] h-[70%] w-[70%]' },
  { color: '#c0ff00', opacity: 0.6, className: 'top-[8%] right-[-8%] h-[62%] w-[62%]' },
  { color: '#facc15', opacity: 0.55, className: 'bottom-[-22%] left-[12%] h-[66%] w-[66%]' },
  { color: '#77cf10', opacity: 0.45, className: 'right-[20%] bottom-[-10%] h-[56%] w-[56%]' },
]

export default function GlowBackground({
  base = '#fffef3',
  blobs = BLOBS,
  speed = 4,
  className = '',
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ background: base }}
    >
      <div className="absolute -inset-6 blur-xl">
        {blobs.map((b, i) => (
          <div
            key={b.className}
            className={`absolute animate-[glow-drift_var(--glow-speed)_ease-in-out_infinite] rounded-full blur-3xl motion-reduce:animate-none ${b.className}`}
            style={{
              background: b.color,
              opacity: b.opacity,
              '--glow-speed': `${speed + i * 0.9}s`,
              animationDelay: `${-i * 1.3}s`,
              animationDirection: i % 2 ? 'reverse' : 'normal',
            }}
          />
        ))}
      </div>
      <div className="absolute inset-0 [background-image:radial-gradient(circle_at_center,#3f6212_1px,transparent_1px)] [background-size:4px_4px] opacity-[0.04]" />
    </div>
  )
}
