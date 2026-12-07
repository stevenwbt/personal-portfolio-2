import CaseLayout from '../components/case/CaseLayout'
import { Body, Callout, Eyebrow, H2, NumberedCard } from '../components/case/parts'
import mobbinDate from '../assets/loopsen/mobbin-date.png'
import mobbinReview from '../assets/loopsen/mobbin-review.png'
import cooking from '../assets/home2/loopsen-thumb.webp'
import hero from '../assets/loopsen/hero.webp'
import {
  AI_RULES,
  BUILD_CHANGES,
  EVAL_ROUNDS,
  HEARD,
  HERO_ALT,
  HMW,
  LEARNINGS,
  LIVE_URL,
  META,
  NEXT,
  OUTCOMES,
  PRINCIPLES,
  PROBLEM_SIDES,
  SECTIONS,
  STACK,
  TESTING,
} from '../data/case-loopsen'

/* ── the type scale of the top half (Figma, 954px column at 1440) ──── */

const GREY = 'text-[#727272]'
const LABEL = `font-mono text-[0.72rem] leading-none tracking-[0.12em] uppercase ${GREY}`
const LEAD = `text-[clamp(0.95rem,1.1vw,1.08rem)] leading-[1.5] ${GREY}`
const CARD_TITLE = 'font-serif text-[1.05rem] leading-snug tracking-[-0.01em] text-black'

const Label = ({ children, className = '' }) => (
  <p className={`${LABEL} ${className}`}>{children}</p>
)

/* Label, heading, lead: the opening of every top-half section. */
const Intro = ({ label, title, children }) => (
  <div className="space-y-5">
    <div className="space-y-[15px]">
      <Label>{label}</Label>
      {title && (
        <h2 className="font-serif text-[clamp(1.5rem,2.3vw,2.05rem)] leading-[1.18] font-normal tracking-[-0.01em] text-balance text-black">
          {title}
        </h2>
      )}
    </div>
    {children && <p className={LEAD}>{children}</p>}
  </div>
)

/* A bordered card with three rounded corners; the square one points at its pair. */
const CORNER = {
  left: 'rounded-tl-[20px] rounded-tr-[20px] rounded-br-[20px]',
  right: 'rounded-tl-[20px] rounded-tr-[20px] rounded-bl-[20px]',
}

/* ── page-local pieces ───────────────────────────────────────────── */

/*
  The competitive-table look from Switchback, for any number of columns. The
  first column carries the row's name. On a phone the header row is hidden, so
  each cell gets its own small label instead.
*/
const Table = ({ cols, rows, template }) => (
  <div className="case-block" role="table">
    <div
      role="row"
      className="hidden gap-6 pb-2 font-mono text-[0.62rem] tracking-[0.1em] text-ink-mute uppercase sm:grid"
      style={{ gridTemplateColumns: template }}
    >
      {cols.map((c) => (
        <p key={c} role="columnheader">
          {c}
        </p>
      ))}
    </div>
    {rows.map((row) => (
      <div
        key={row[0]}
        role="row"
        className="grid grid-cols-1 gap-2 border-t border-ink/12 py-3 sm:grid-cols-[var(--cols)] sm:gap-6"
        style={{ '--cols': template }}
      >
        {row.map((cell, i) => (
          <div key={cols[i]} role="cell">
            {i > 0 && (
              <p className="font-mono text-[0.6rem] tracking-[0.1em] text-ink-mute uppercase sm:hidden">
                {cols[i]}
              </p>
            )}
            <p
              className={`text-[0.95rem] leading-[1.45] whitespace-pre-line ${i === 0 ? 'text-ink' : 'text-ink-soft'}`}
            >
              {cell}
            </p>
          </div>
        ))}
      </div>
    ))}
  </div>
)

const LiveLink = () => (
  <a
    href={LIVE_URL}
    target="_blank"
    rel="noopener noreferrer"
    className="case-block inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-mono text-[0.72rem] tracking-[0.1em] text-page uppercase transition-opacity duration-200 hover:opacity-80"
  >
    Try the live app <span aria-hidden="true">&#8599;</span>
  </a>
)

/* The top half's version: a small acid pill. */
const LivePill = () => (
  <a
    href={LIVE_URL}
    target="_blank"
    rel="noopener noreferrer"
    className="case-block inline-flex items-center gap-2 rounded-full bg-acid p-[10px] font-mono text-[0.72rem] leading-[1.2] tracking-[0.1em] font-medium text-ink-soft uppercase transition-opacity duration-200 hover:opacity-80"
  >
    Try the live app <span aria-hidden="true">&#8599;</span>
  </a>
)

/* The hero: three phones rising toward the wordmark, on a citron wash
   (assets/images/Loopsen_Thumbnail.png, halved). */
const Hero = () => (
  <img
    src={hero}
    alt={HERO_ALT}
    width="2635"
    height="984"
    decoding="async"
    className="case-block block h-auto w-full rounded-tl-[30px] rounded-br-[30px]"
  />
)

/* Title and the role / timeline / team / tools row under the hero. */
const Header = () => (
  <div className="space-y-[10px]">
    <h1 className="font-serif text-[clamp(2rem,3.6vw,3.2rem)] leading-none font-normal text-black">
      Loopsen
    </h1>
    <dl className="grid grid-cols-2 gap-x-6 gap-y-7 pt-2 sm:grid-cols-4 sm:gap-x-[clamp(24px,5vw,86px)]">
      {META.map((m) => (
        <div key={m.label} className="space-y-[15px]">
          <dt className={LABEL}>{m.label}</dt>
          <dd className={`text-[clamp(0.95rem,1.1vw,1.08rem)] leading-[1.45] ${GREY}`}>
            {m.values.map((v) => (
              <div key={v}>{v}</div>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  </div>
)

/* Two bordered cards, the user's side and the business's. */
const ProblemSides = () => (
  <div className="case-block space-y-5">
    {PROBLEM_SIDES.map((s, i) => (
      <div
        key={s.label}
        className={`space-y-5 border border-[#d9d9d9] p-5 ${i ? CORNER.right : CORNER.left}`}
      >
        <Label>{s.label}</Label>
        <div className="space-y-[10px]">
          <p className={CARD_TITLE}>{s.title}</p>
          <div className={`${LEAD}`}>
            {s.body.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
      </div>
    ))}
  </div>
)

/* The question the rest of the page answers, on a citron wash. */
const HowMightWe = () => (
  <div className="space-y-[clamp(20px,2vw,28px)] rounded-[10px] border border-[#d9d9d9] bg-[#f9ffe5] px-[clamp(20px,2.8vw,40px)] py-[clamp(40px,5vw,72px)]">
    <Label>How might we</Label>
    <p className="font-serif text-[clamp(1.5rem,2.3vw,2.05rem)] leading-[1.35] text-black">{HMW}</p>
  </div>
)

/*
  Research findings in two columns. Left cards carry their number on the left,
  right cards on the right, and each card's square corner faces the gutter.
*/
const Findings = () => (
  <ol className="case-block grid grid-cols-1 items-start gap-x-[18px] gap-y-[14px] sm:grid-cols-2">
    {HEARD.map((h, i) => {
      const right = i % 2 === 1
      return (
        <li
          key={h.n}
          className={`flex items-start gap-[10px] border border-[#d9d9d9] p-5 ${
            right ? `${CORNER.right} sm:flex-row-reverse sm:gap-5` : CORNER.left
          }`}
        >
          <span className={`${LABEL} shrink-0 pt-[3px]`}>{h.n}</span>
          <div className="min-w-0 flex-1 space-y-[10px]">
            <p className={CARD_TITLE}>{h.title}</p>
            <p className={`${LEAD}`}>{h.body}</p>
          </div>
        </li>
      )
    })}
  </ol>
)

/*
  What Mobbin MCP turned up: two result sheets stacked, the second riding up
  over the first, and a pill saying there's more. Offsets are the Figma
  frame's, as fractions of the stack's width so it holds its shape.
*/
const MobbinCheck = () => (
  <div className="case-block grid grid-cols-1 gap-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,78.5%)]">
    <div className="space-y-6 sm:space-y-10">
      <Label className="leading-[1.2]!">What I checked with Mobbin MCP</Label>
      <p className={LEAD}>
        Mobbin shows what real apps shipped, not whether it performs well. I used it to confirm a
        pattern is common and familiar, then judged whether it fit Loopsen.
      </p>
    </div>
    <figure className="m-0">
      <img
        src={mobbinReview}
        alt="Mobbin results for reviewing AI-generated items as cards before saving"
        loading="lazy"
        decoding="async"
        className="block aspect-[749/551] w-full rounded-t-[20px] border border-[#eaeaea] object-cover"
      />
      <img
        src={mobbinDate}
        alt="Mobbin results for a bottom sheet to pick a date with quick options like today and tomorrow"
        loading="lazy"
        decoding="async"
        className="relative -mt-[46.7%] block aspect-[749/539] w-full rounded-t-[20px] border border-b-0 border-[#eaeaea] object-cover shadow-[0_-4px_39.5px_rgba(206,206,206,0.25)]"
      />
      <figcaption className="relative mx-[4.5%] -mt-[9.5%] mb-[3.6%] flex items-center justify-center rounded-[10px] border border-[#eaeaea] bg-white p-[10px] font-mono text-[0.72rem] leading-[1.2] tracking-[0.12em] text-[#6b6b6b]">
        AND MORE..
      </figcaption>
    </figure>
  </div>
)

/* Grey tiles, two by two. */
const Principles = () => (
  <ol className="case-block grid grid-cols-1 gap-6 sm:grid-cols-2">
    {PRINCIPLES.map((p) => (
      <li key={p.n} className="space-y-[5px] rounded-[8px] bg-[#f7f7f7] p-5">
        <p className="font-mono text-[0.78rem] font-medium text-[#6b6b6b]">{p.n}</p>
        <div>
          <p className="font-serif text-[1.05rem] leading-snug text-[#171c17]">{p.title}</p>
          <p className={`${LEAD}`}>{p.body}</p>
        </div>
      </li>
    ))}
  </ol>
)

/*
  The solution's motion is still being made: one placeholder where it will
  play, with Loopsen's listening bars as the hint of what's coming.
*/
const Cooking = () => (
  <figure className="case-block relative m-0 aspect-[16/9] w-full overflow-hidden rounded-[12px] border border-[#eaeaea] bg-white">
    {/* The animation's own frame is 16:9, so it fills the box edge to edge. */}
    <img
      src={cooking}
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 block size-full object-cover"
    />
    <figcaption className={`absolute inset-x-0 top-[68%] text-center ${LABEL}`}>
      Cooking the motion
    </figcaption>
  </figure>
)

/* What I wanted, and the instruction it became: grey rows under a mono header. */
const Rules = () => (
  <div role="table" className="case-block space-y-[10px]">
    <div
      role="row"
      className="hidden gap-6 pl-5 font-mono text-[0.78rem] font-medium text-[#6b6b6b] uppercase sm:grid sm:grid-cols-[minmax(0,40%)_minmax(0,1fr)]"
    >
      <p role="columnheader">What I wanted</p>
      <p role="columnheader">What I told AI</p>
    </div>
    {AI_RULES.map((r) => (
      <div
        key={r.wanted}
        role="row"
        className="grid grid-cols-1 gap-2 rounded-[8px] bg-[#f7f7f7] px-5 py-3 text-[clamp(0.95rem,1.1vw,1.08rem)] leading-[1.5] sm:grid-cols-[minmax(0,40%)_minmax(0,1fr)] sm:gap-6"
      >
        <p role="cell" className="text-[#171c17]">
          {r.wanted}
        </p>
        <p role="cell" className="text-[#6b6b6b]">
          {r.told}
        </p>
      </div>
    ))}
  </div>
)

/* ── the page ────────────────────────────────────────────────────── */

export default function CaseLoopsen() {
  return (
    <CaseLayout
      title="Loopsen"
      header={<Header />}
      heroNode={<Hero />}
      heroAlt={HERO_ALT}
      sections={SECTIONS}
      meta={META}
    >
      {/* ── Overview ── */}
      <section id="overview" className="case-section scroll-mt-32">
        <Intro label="Overview" title="Talk for a minute. Pick it back up tomorrow.">
          Loopsen is an iOS app for the end of a workday. You talk for a minute about what’s still
          open, and the app sorts it into loops, each with a day to pick it back up.
        </Intro>
        <LivePill />
      </section>

      {/* ── Problem ── */}
      <section id="problem" className="case-section scroll-mt-32">
        <Intro label="Problem" title="By the next morning, your work contexts are gone.">
          People end the day with half-finished work in their heads and nowhere easy to put it.
        </Intro>
        <ProblemSides />
      </section>

      <HowMightWe />

      {/* ── Research ── */}
      <section id="research" className="case-section scroll-mt-32">
        {/* TODO(Steven): the doc says "[X] interviews". Add the count if you want it here. */}
        <Intro label="Research" title="At the end of the day, organizing feels like more work.">
          Through interviews and secondary research, I explored how people wrap up their day and
          what makes it difficult to pick things back up. I also looked at existing apps with Mobbin
          MCP to understand how they reduce friction.
        </Intro>
        <Findings />
        <MobbinCheck />
      </section>

      {/* ── Principles ── */}
      <section id="principles" className="case-section scroll-mt-32">
        <Intro label="Design principles" title="Designed around people and not productivity.">
          Four principles emerged from the research, shaping how Loopsen fits into people’s lives
          without adding another responsibility.
        </Intro>
        <Principles />
      </section>

      {/* ── The solution ── */}
      <section id="solution" className="case-section scroll-mt-32">
        <Intro label="The Solution" />
        <Cooking />
      </section>

      {/* ── Designing the AI ── */}
      <section id="ai" className="case-section scroll-mt-32">
        <Intro label="Designing the AI" title="Designing how AI behaves, not just how it looks.">
          Beyond designing the interface, I defined how Claude should interpret people’s thoughts,
          make suggestions, and recognize when not to act.
        </Intro>
        <Rules />
        <p className={LEAD}>
          I structured the AI’s output to map directly to the review cards, keeping its responses
          consistent with the intended user experience.
        </p>
        <p aria-hidden="true" className="text-center text-[1.5rem] leading-none text-ink">
          &darr;
        </p>

        <Eyebrow className="mt-[40px]!">How I checked it</Eyebrow>
        <Body>
          I wrote 15 situations a real user might ramble about, each with the answer a good design
          would give. Examples include two similar loops (“Team offsite slides” and “Prototype
          presentation” when someone says “I need to update the slides tomorrow”), a feelings-only
          ramble, and a misheard word. I ran each one three times, since the AI doesn’t answer the
          same way every time.
        </Body>
        <Table {...EVAL_ROUNDS} template="minmax(0,7rem) minmax(0,1fr) minmax(0,1fr)" />
        <Body>
          The number I cared most about stayed at zero the whole time: wrong merges. A missed match
          costs a tap. A wrong merge hides your work.
        </Body>

        <Callout label="Fix the cause, not the test" accent>
          <Body>
            When the AI missed matches, I didn’t loosen the test. I looked at why it missed, found
            it was only seeing a loop’s first version, and changed what it sees.
          </Body>
        </Callout>
      </section>

      {/* ── Building it ── */}
      <section id="build" className="case-section scroll-mt-32">
        <Eyebrow>Building It</Eyebrow>
        <H2>Static frames can’t show what the AI really does.</H2>
        <Body>
          I built Loopsen as a working app so I could see what the AI really does with messy, real
          rambles.
        </Body>

        <div className="case-block grid grid-cols-1 gap-4 sm:grid-cols-2">
          {STACK.map((s) => (
            <div key={s.label} className="space-y-2 rounded-xl border border-ink/12 px-5 py-4">
              <p className="font-mono text-[0.68rem] tracking-[0.1em] text-ink-mute uppercase">
                {s.label}
              </p>
              <Body>{s.body}</Body>
            </div>
          ))}
        </div>

        <Callout label="How I worked with AI tools">
          <Body>
            AI helped me move faster. I picked what stayed. Claude Code wrote a lot of the code, and
            Mobbin MCP pulled real patterns into my research. I made the design calls, wrote the
            AI’s rules, and decided what “right” meant in every test.
          </Body>
        </Callout>

        <Eyebrow className="mt-[40px]!">What building changed in the design</Eyebrow>
        <ul className="list-disc space-y-2 pl-5 marker:text-ink-faint">
          {BUILD_CHANGES.map((b) => (
            <li key={b}>
              <Body>{b}</Body>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Testing ── */}
      <section id="testing" className="case-section scroll-mt-32">
        <Eyebrow>Testing</Eyebrow>
        <H2>Real rambles, real AI, ten testers.</H2>
        <Body>
          I put the live app in front of 10 testers and had them ramble about their own day.
          Watching real rambles hit the real AI showed me things the Figma prototype couldn’t.
        </Body>

        <Table {...TESTING} template="minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)" />
      </section>

      {/* ── Outcomes ── */}
      <section id="outcomes" className="case-section scroll-mt-32">
        <Eyebrow>Outcomes</Eyebrow>
        <H2>A live app, a clean test set, and two new directions.</H2>

        <div className="case-block grid grid-cols-1 gap-6 sm:grid-cols-3">
          {OUTCOMES.map((o) => (
            <div key={o.stat} className="metric space-y-1" style={{ '--span': 1 }}>
              <p className="font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-none">{o.stat}</p>
              <p className="text-[0.95rem] leading-snug text-ink-soft">{o.body}</p>
              <p className="font-mono text-[0.62rem] tracking-[0.08em] text-ink-faint uppercase">
                {o.source}
              </p>
            </div>
          ))}
        </div>

        <LiveLink />

        <Eyebrow className="mt-[40px]!">Learnings</Eyebrow>
        <div className="case-block grid grid-cols-1 gap-4 sm:grid-cols-2">
          {LEARNINGS.map((l) => (
            <NumberedCard key={l.n} n={l.n} title={l.title}>
              {l.body}
            </NumberedCard>
          ))}
        </div>

        <Eyebrow className="mt-[40px]!">What’s next</Eyebrow>
        <div className="case-block grid grid-cols-1 gap-3 sm:grid-cols-3">
          {NEXT.map((n) => (
            <div key={n.title} className="space-y-2 rounded-xl border border-ink/12 px-4 py-3">
              <p className="font-serif text-[1.05rem] leading-snug">{n.title}</p>
              <p className="text-[0.9rem] leading-snug text-ink-soft">{n.body}</p>
            </div>
          ))}
        </div>
      </section>
    </CaseLayout>
  )
}
