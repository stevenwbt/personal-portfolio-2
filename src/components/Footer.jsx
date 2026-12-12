import wordmark from '../assets/images/thanks-for-steing.svg'
import { RESUME_URL } from '../data/stage'

/*
  The sign-off every page ends on.

  The run-out before it lives here rather than on each page, so every page ends
  with the same breathing room. Pages that already pad their sides (the
  homepage's sheet, About) pass `inset` so it doesn't pad twice.
*/
export default function Footer({ inset = false }) {
  const outer = inset
    ? 'w-full pt-[clamp(5rem,14vw,15rem)] pb-12'
    : 'mx-auto w-full max-w-[1800px] px-5 pt-[clamp(5rem,14vw,15rem)] pb-12 sm:px-[2.2%]'

  return (
    <footer className={`${outer} font-sans`}>
      <h2>
        <img
          src={wordmark}
          alt="thanks for sté-ing"
          width="262"
          height="34"
          className="h-auto w-[clamp(10rem,21vw,20.5rem)]"
        />
      </h2>

      <p className="mt-[0.4em] max-w-[34rem] text-[clamp(0.95rem,1.05vw,1.125rem)] leading-[1.3] text-[#999]">
        Sté is short for Steven, and a little play on the word &ldquo;stay.&rdquo; I like making
        things that stay with people, whether it&rsquo;s something they use, something they see, or
        something they smell.
      </p>

      <hr className="mt-8 border-0 border-t border-ink/15" />

      <div className="mt-5 flex items-baseline justify-between gap-3 font-mono text-[clamp(0.75rem,0.95vw,0.9rem)] tracking-[0.08em] text-blush uppercase">
        <p>© 2026 Steven Heng + Iced Americanos + Vite</p>
        <a
          href={RESUME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors duration-200 hover:text-ink"
        >
          Resume
        </a>
      </div>
    </footer>
  )
}
