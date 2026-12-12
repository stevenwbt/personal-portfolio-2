import { RESUME_URL } from '../data/stage'
import ShaderBackground from './ShaderBackground'

/*
  The sign-off every page ends on: the sign-off and its line about the name on
  the left, the links stacked on the right, a hairline, the credit and the day
  the site was last built, then "stewithme.com" as a faint green outline running
  off the bottom of the page.

  The run-out before it lives here rather than on each page, so every page ends
  with the same breathing room. Pages that already pad their sides (the
  homepage, About, the playground) pass `inset` so it doesn't pad twice.
*/

const LINKEDIN_URL = 'https://www.linkedin.com/in/steheng'
const EMAIL = 'tostevenheng@gmail.com'

// Set at build time (vite.config.js).
const LAST_SHIPPED = typeof __LAST_SHIPPED__ === 'undefined' ? '' : __LAST_SHIPPED__
const YEAR = new Date().getFullYear()

const LINK =
  'rounded-[3px] transition-colors duration-200 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111]'

export default function Footer({ inset = false }) {
  const outer = inset
    ? 'w-full pt-[clamp(5rem,14vw,15rem)]'
    : 'mx-auto w-full max-w-[1800px] px-5 pt-[clamp(5rem,14vw,15rem)] sm:px-[2.2%]'

  return (
    <footer className={`${outer} overflow-hidden font-sans`}>
      {/* The links sit in a row at the far right, on the description's last line. */}
      <div className="flex items-end justify-between gap-6">
        <div className="min-w-0">
          <h2 className="text-[clamp(17px,1.35vw,20px)] leading-[1.2] font-normal tracking-[-0.01em] text-black">
            Thanks for sté-ing
          </h2>
          <p className="mt-[0.5em] max-w-[37rem] text-[clamp(14px,1.15vw,17px)] leading-[1.12] tracking-[-0.01em] text-[#a6a6a6]">
            Sté is short for Steven, and a little play on the word &ldquo;stay.&rdquo;
            <br />I like making things that stay with people, whether it&rsquo;s something they
            use, something they see, or something they smell.
          </p>
        </div>
        <ul className="flex shrink-0 flex-wrap justify-end gap-x-[clamp(20px,2.4vw,36px)] gap-y-2 pb-[0.2em] font-mono text-[clamp(12px,1.05vw,15px)] leading-none tracking-[0.02em] text-[#9a9a9a] uppercase">
          <li>
            <a href={RESUME_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              Resume
            </a>
          </li>
          <li>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={LINK}>
              LinkedIn
            </a>
          </li>
          <li>
            <a href={`mailto:${EMAIL}`} className={LINK}>
              Email
            </a>
          </li>
        </ul>
      </div>

      <hr className="mt-[clamp(22px,2.4vw,36px)] border-0 border-t border-[#e2e2e2]" />

      <div className="mt-[clamp(14px,1.4vw,20px)] flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 text-[clamp(13px,1.1vw,16px)] leading-none tracking-[0.01em] text-[#7a7a7a] uppercase">
        <p>
          &copy;{YEAR}&nbsp; Steven (Sté) Heng
        </p>
        <p>Last pushed: {LAST_SHIPPED}</p>
      </div>

      {/* Outline only, cut off by the page's bottom edge. Decorative. Sized (not
          stretched) so Recoleta's natural ink spans the width at -3% tracking: 156.5 units ≈ 1000 wide. */}
      <div className="relative isolate mt-[clamp(8px,1vw,16px)]">
      {/* The homepage's slow green drift, rising from the page's bottom edge behind the word. */}
      <ShaderBackground
        aria-hidden="true"
        strength={0.2}
        className="absolute inset-x-0 bottom-0 -z-10 h-[180%] w-full [mask-image:radial-gradient(ellipse_85%_100%_at_50%_100%,black_35%,transparent_80%)]"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 101"
        className="block h-auto w-full select-none"
      >
        <text
          x="-5.2"
          y="122.5"
          fill="none"
          stroke="#7D934A"
          strokeOpacity="0.22"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="font-serif"
          fontSize="156.5"
          letterSpacing="-0.03em"
        >
          stewithme.com
        </text>
      </svg>
      </div>
    </footer>
  )
}
