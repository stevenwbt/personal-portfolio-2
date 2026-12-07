import CaseLayout from '../components/case/CaseLayout'
import Clip from '../components/case/Clip'
import { Body, Callout, Eyebrow, H2, NumberedCard } from '../components/case/parts'
import { FEATURES, FRICTIONS, IMAGES, META, PAGES, SECTIONS, VALUES } from '../data/case-flux'

export default function CaseFlux() {
  return (
    <CaseLayout
      title="FLUX"
      hero={IMAGES.hero}
      heroAlt="FLUX: a unified workspace for distributed teams"
      heroFit="contain"
      sections={SECTIONS}
      meta={META}
    >
      {/* ── Overview ── */}
      <section id="overview" className="case-section scroll-mt-32">
        <Eyebrow>Overview</Eyebrow>
        <H2>A unified platform for distributed teams.</H2>
        <Body>
          FLUX is a personal project. I wanted to see what a productivity platform for remote teams
          could look like if it brought communication, scheduling and task tracking together,
          without the noise most async tools pile up.
        </Body>
        <Body>
          It covers user research, information architecture and UI design, all built around one
          tension: staying connected while staying focused across time zones.
        </Body>
      </section>

      {/* ── Problem ── */}
      <section id="problem" className="case-section scroll-mt-32">
        <Eyebrow>Problem</Eyebrow>
        <H2>Remote work brought more tools, and more places for things to get lost.</H2>
        <Body>
          Distributed teams kept running into the same problems. Updates were spread across
          platforms, important context got buried in long chat logs, and scheduling across time
          zones led to miscommunication.
        </Body>

        <Callout label="The brief">
          <Body>
            Design one platform that helps remote teams feel clear, connected and in control,
            without piling on complexity.
          </Body>
        </Callout>
      </section>

      {/* ── Research ── */}
      <section id="research" className="case-section scroll-mt-32">
        <Eyebrow>Research</Eyebrow>
        <H2>Eight remote professionals. Four recurring frictions.</H2>
        <Body>
          I interviewed eight remote professionals across product, design, marketing and
          engineering. Four themes kept coming up.
        </Body>

        <dl className="case-block grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FRICTIONS.map((f) => (
            <NumberedCard key={f.n} n={f.n} title={f.title}>
              {f.body}
            </NumberedCard>
          ))}
        </dl>
      </section>

      <section className="case-section">
        <H2>Slack, Notion, Teams. None do all three.</H2>
        <Body>
          Slack, Notion and Teams each cover part of the remote workflow. None of them handle
          communication, task management and time zone coordination together, so distributed teams
          end up switching between tools.
        </Body>

        {/*
          The frame spans the column; the diagram inside stays at ~38rem and
          centres. Sizing the frame to the artwork instead would leave a narrow
          box floating in a wide column — and the artwork can't grow, because
          at full width its own labels dwarf the prose around it.
        */}
        <div className="case-block rounded-sm border border-ink/15 p-6">
          <img
            src={IMAGES.landscape}
            alt="Competitive analysis of Slack, Notion and Teams against clarity, connection and control"
            loading="lazy"
            decoding="async"
            className="mx-auto block w-full max-w-[38rem]"
          />
        </div>

        <Body>
          FLUX puts Smart Threads, time zone awareness, and built-in calling and support in one
          place, designed around three values.
        </Body>

        <dl className="case-block grid grid-cols-1 gap-3 sm:grid-cols-3">
          {VALUES.map((v) => (
            <NumberedCard key={v.n} n={v.n} title={v.title}>
              {v.body}
            </NumberedCard>
          ))}
        </dl>
      </section>

      {/* ── Design process ── */}
      <section id="design-process" className="case-section scroll-mt-32">
        <Eyebrow>Design Process</Eyebrow>
        <H2>Four pages, one async-first rhythm.</H2>
        <Body>
          FLUX is built around four main pages. Each one branches into its own set of features.
        </Body>

        <dl className="case-block grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PAGES.map((p) => (
            <NumberedCard key={p.n} n={p.n} title={p.title}>
              {p.body}
            </NumberedCard>
          ))}
        </dl>
      </section>

      <section className="case-section">
        <H2>Six interactions that make async feel intentional.</H2>

        {FEATURES.map((f) => (
          <div
            key={f.n}
            className="case-block grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]"
          >
            <div className="space-y-3">
              <p className="font-mono text-[0.68rem] tracking-[0.1em] text-ink-mute uppercase">
                {f.n} &middot; {f.area}
              </p>
              <p className="font-serif text-[clamp(1.25rem,1.8vw,1.6rem)] leading-[1.15] text-balance">
                {f.title}
              </p>
              <Body>{f.body}</Body>
            </div>
            <Clip src={f.clip} label={`${f.area}: ${f.title}`} />
          </div>
        ))}
      </section>

      {/* ── Reflection ── */}
      <section id="reflection" className="case-section scroll-mt-32">
        <Eyebrow>Reflection</Eyebrow>
        <H2>Even async teams need to feel connected.</H2>
        <Body>
          FLUX was personal. It came from working remotely during my second internship, where I saw
          how often things got lost across tools, time zones and threads.
        </Body>
        <Body>
          I learned a lot about designing for async teams, and about where AI should help and where
          people should stay in control.
        </Body>
        <Body>
          A professor I tested with suggested adding team &ldquo;pulse&rdquo; features. It was a
          good reminder that even in async teams, how people feel and whether they&rsquo;re aligned
          matters as much as getting things done.
        </Body>
        <Body>
          If I took FLUX further, I&rsquo;d lean into that. Fewer new tools, more care in the ones
          people already use.
        </Body>
      </section>
    </CaseLayout>
  )
}
