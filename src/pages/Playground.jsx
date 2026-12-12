import Clip from '../components/case/Clip'
import Footer from '../components/Footer'
import Link from '../components/Link'
import { PIECES } from '../data/playground'

/*
  The playground, laid out like the homepage: the same grain, gutters and
  full-width bar (App renders it standalone, with WideNav). Luckruns across
  the full width, then the graphics in rows of three.

  Each tile keeps its artwork's own frame (`ratio`) rather than a shared box,
  so posters aren't cropped; the rows in data/playground.js are grouped by
  shape so each comes out level. Flux is left out: it's a case study, and
  already sits in the homepage's work.
*/

const GUTTER = 'clamp(16px,2.08vw,30px)'
const GAP = 'clamp(10px,1.33vw,16px)'

const SHOWN = PIECES.filter((p) => p.id !== 'flux')

/* Tiles that lead somewhere become links; the rest stay plain. */
function Tile({ piece, children }) {
  if (!piece.href) return children
  return (
    <Link to={piece.href} aria-label={piece.caption} className="block h-full w-full">
      {children}
    </Link>
  )
}

function Piece({ p, wide }) {
  return (
    <figure
      style={{ aspectRatio: p.ratio }}
      className={`group relative m-0 overflow-hidden rounded-[4px] bg-[#d9d9d9] ${wide ? 'sm:col-span-3' : ''}`}
    >
      <Tile piece={p}>
        {!p.ready ? (
          <span className="block h-full w-full" />
        ) : p.video ? (
          /* The still doubles as the poster, so the tile is filled before
             the video loads. */
          <Clip
            src={p.video}
            poster={p.still}
            label={p.caption}
            className="h-full rounded-none object-cover"
          />
        ) : (
          /* A GIF can't be paused, so reduced motion gets the still. */
          <picture className="block h-full w-full">
            {p.still && <source media="(prefers-reduced-motion: reduce)" srcSet={p.still} />}
            <img
              src={p.image}
              alt={p.caption}
              loading={wide ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </picture>
        )}
      </Tile>
    </figure>
  )
}

export default function Playground() {
  return (
    <main
      className="bg-noise pt-[clamp(96px,10.6vw,140px)] font-sans"
      style={{ paddingInline: GUTTER }}
    >
      <header>
        <h1 className="font-serif text-[clamp(1.45rem,2.5vw,2.6rem)] leading-[1.12] font-normal tracking-[-0.01em] text-[#5a5a5a]">
          Welcome to my playground!
        </h1>
        <p className="mt-[0.6em] max-w-[34em] text-[clamp(13px,1.25vw,16px)] leading-[1.15] tracking-[-0.01em] text-[#5a5a5a]">
          I’m currently tinkering around with AI tools (more visuals + motion design coming soon),
          and building my own fragrance label.
        </p>
      </header>

      <div
        className="mt-[clamp(24px,2.9vw,40px)] grid grid-cols-1 items-start sm:grid-cols-3"
        style={{ gap: GAP }}
      >
        {SHOWN.map((p) => (
          <Piece key={p.id} p={p} wide={p.id === 'luckruns'} />
        ))}
      </div>

      <Footer inset />
    </main>
  )
}
