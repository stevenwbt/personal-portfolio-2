import CaseLayout from '../components/case/CaseLayout'
import { Body, Callout, Eyebrow, Figure, H2, NumberedCard } from '../components/case/parts'
import { FRICTIONS, IMAGES, META, PHASES, SECTIONS } from '../data/case-delta'

export default function CaseDelta() {
  return (
    <CaseLayout
      title="Delta Dental"
      hero={IMAGES.hero}
      heroAlt="Delta Dental’s online enrollment platform"
      heroFit="contain"
      sections={SECTIONS}
      meta={META}
    >
      {/* ── Overview ── */}
      <section id="overview" className="case-section scroll-mt-32">
        <Eyebrow>Overview</Eyebrow>
        <H2>Redesigning enrollment for brokers and employers.</H2>
        <Body>
          A UX internship at Delta Dental. The company was expanding into ancillary insurance, and
          the broker and employer enrollment flow hadn’t kept up. Repeated steps and unclear
          progress made an already demanding B2B flow harder to get through.
        </Body>
        <Body>
          I joined a cross-functional team mid-project and owned the design from research to
          developer handoff, including wireframes, hi-fi screens and usability testing.
        </Body>
      </section>

      {/* ── Problem ── */}
      <section id="problem" className="case-section scroll-mt-32">
        <Eyebrow>Problem</Eyebrow>
        <H2>A growing product line. An enrollment flow that didn&rsquo;t grow with it.</H2>
        <Body>
          Delta Dental is expanding beyond dental into vision and other insurance products. Each new
          product added more options and setup decisions to an enrollment flow that was already
          complex.
        </Body>
        <Body>
          Brokers and employers are the ones who enroll groups into coverage. With every new product
          line, the old flow&rsquo;s repeated steps got harder to ignore.
        </Body>

        <dl className="case-block space-y-3">
          {FRICTIONS.map((f) => (
            <NumberedCard key={f.n} n={f.n} title={f.title}>
              {f.body}
            </NumberedCard>
          ))}
        </dl>

        <Callout label="Design question">
          <Body>
            How might we help brokers and employers always know where they are and what comes next,
            even as the list of products keeps growing?
          </Body>
        </Callout>
      </section>

      {/* ── Design process ── */}
      <section id="design-process" className="case-section scroll-mt-32">
        <Eyebrow>Design Process</Eyebrow>
        <H2>Five phases, with some improvising along the way.</H2>
        <Body>
          Our UX researcher was on leave, so discovery took some improvising. Each phase built on
          the one before it.
        </Body>

        <dl className="case-block space-y-3">
          {PHASES.map((p) => (
            <NumberedCard key={p.n} n={p.n} title={p.title}>
              {p.body}
            </NumberedCard>
          ))}
        </dl>

        <Callout label="The brief">
          <Body>
            Redesign enrollment end to end for brokers and employers. Cut the repeated steps, make
            it clear where people are, and leave room for ancillary products without breaking the
            flow.
          </Body>
        </Callout>
      </section>

      {/* ── Reflection ── */}
      <section id="reflection" className="case-section scroll-mt-32">
        <Eyebrow>Reflection</Eyebrow>
        <H2>A summer in Seattle.</H2>
        <Body>
          This summer I interned at Delta Dental of Washington on Triforza&rsquo;s Digital Platform
          Team, where I led the design of the new enrollment flow for brokers and employers.
        </Body>
        <Body>
          I started by breaking down the existing workflow to find the pain points. Then I worked
          with the PM intern to sharpen our interview questions and the product requirements doc.
        </Body>
        <Body>
          From there I turned what we learned into mid-fi and hi-fi designs, and ran usability tests
          to check the direction.
        </Body>
        <Body>
          Before taking on the enrollment flow, I worked on other projects, including refining the
          multi-factor authentication experience and the provider claims dashboard.
        </Body>
        <Body>
          I also worked closely with engineers in Ireland, and started a design change log so they
          could review updates on their own time. The product is in development now, and I&rsquo;ll
          share more once it ships.
        </Body>

        <Figure
          src={IMAGES.team}
          alt="The Digital Platform Team, summer 2025"
          className="rounded-lg"
        />

        <Callout label="Thank you">
          <Body>
            I&rsquo;m grateful I got to work alongside designers, PMs, engineers and everyone else
            who shaped this project. A special thank you to my mentors, Jessie Brown (Designer) and
            Kimberly Lum (UX Marketing Manager). Lots of lessons, lots of caffeine, and a great
            summer in Seattle.
          </Body>
        </Callout>
      </section>
    </CaseLayout>
  )
}
