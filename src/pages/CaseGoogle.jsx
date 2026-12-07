import CaseLayout from '../components/case/CaseLayout'
import {
  Body,
  Callout,
  Eyebrow,
  Figure,
  H2,
  MotionFigure,
  NumberedCard,
} from '../components/case/parts'
import {
  IMAGES,
  META,
  METRICS,
  PIPELINE_STAGES,
  PIVOT,
  PRINCIPLES,
  PROBLEM_STATS,
  SECTIONS,
} from '../data/case-google'

export default function CaseGoogle() {
  return (
    <CaseLayout
      title="Google Android Security"
      hero={IMAGES.hero}
      heroAlt="The patch-porting tool: the CLI open in an editor beside the stepper screens"
      heroFit="contain"
      sections={SECTIONS}
      meta={META}
    >
      {/* ── Overview ── */}
      <section id="overview" className="case-section scroll-mt-32">
        {/* The capstone team, as the capstone team actually looked. */}
        <Figure
          src={IMAGES.bereal}
          alt="Five BeReal captures from the capstone: the team at their desks, a Google office, and someone face-down on the floor"
          className="rounded-xl"
        />
        <Eyebrow>Overview</Eyebrow>
        <H2>Automating Android security patch porting with LLMs.</H2>
        <Body>
          A capstone project with Google. Backporting security patches across Android is slow and
          easy to get wrong, so we built a system that uses LLMs and agentic workflows to handle the
          parts engineers used to fix by hand.
        </Body>
      </section>

      {/* ── Problem ── */}
      <section id="problem" className="case-section scroll-mt-32">
        <Eyebrow>Problem</Eyebrow>
        <H2>Porting one security patch to every Android branch takes a lot of hand work.</H2>
        <Body>
          Security patches are written upstream, then ported to dozens of downstream branches that
          OEM partners maintain. git cherry-pick handles the simple cases, but many patches don’t
          apply cleanly because of structural or API differences. Fixing each one by hand takes
          about 30 minutes.
        </Body>
        <Body>
          That slows releases down and leaves coverage uneven across devices, and it adds up with
          every OEM partner.
        </Body>

        <dl className="case-block grid grid-cols-1 gap-8 sm:grid-cols-3">
          {PROBLEM_STATS.map((s) => (
            <div key={s.caption}>
              <dt className="font-serif text-[clamp(1.5rem,2.4vw,2.1rem)] leading-none">
                {s.figure}
              </dt>
              <dd className="mt-3">
                <Eyebrow>{s.caption}</Eyebrow>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Pipeline ── */}
      <section className="case-section">
        <H2>Four stages, so engineers get a patch instead of a conflict.</H2>
        <Body>
          The pipeline takes Vanir vulnerability reports and runs each one through four steps:
          parse, apply, fix, and validate. What engineers get back is a patch that’s ready to merge.
        </Body>

        <MotionFigure
          src={IMAGES.pipeline}
          still={IMAGES.pipelineStill}
          alt="Patches flow from upstream Android branches through Vanir and the automated patch port, out to each downstream OEM branch"
          className="rounded-lg"
        />

        <dl className="case-block space-y-5">
          {PIPELINE_STAGES.map((s) => (
            <div key={s.title}>
              <dt className="font-serif text-[1.05rem]">{s.title}</dt>
              <dd>
                <Body className="mt-1">{s.body}</Body>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Evaluation ── */}
      <section className="case-section">
        <H2>Tested across 128 downstream versions.</H2>
        <Body>
          We ran it on 262 merge conflicts and compared each result with the patch a human had
          written for the same conflict, using the metrics below.
        </Body>

        {/* Alternating widths, the way the comp staggers them. */}
        <dl className="case-block metric-grid grid grid-cols-1 gap-3 sm:grid-cols-10">
          {METRICS.map((m) => (
            <div
              key={m.title}
              style={{ '--span': m.span }}
              className="metric rounded-md border border-dashed border-ink/20 px-4 py-3"
            >
              <dt className="font-serif text-[1.02rem]">{m.title}</dt>
              <dd>
                <Body className="mt-0.5">{m.body}</Body>
              </dd>
            </div>
          ))}
        </dl>

        <div className="case-block">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-serif text-[clamp(1.4rem,2.2vw,1.95rem)] leading-none">
            <span>30 min</span>
            <span aria-hidden="true" className="text-ink-mute">
              &#10230;
            </span>
            <span>5 min</span>
            <span
              aria-hidden="true"
              className="hidden w-24 border-t border-dashed border-ink/35 sm:block"
            />
            <span>83% faster</span>
          </p>
          <Body className="mt-3">Average patch-porting time per vulnerability</Body>
        </div>
      </section>

      {/* ── Design process ── */}
      <section id="design-process" className="case-section scroll-mt-32">
        <Eyebrow>Design Process</Eyebrow>
        <H2>Mapping the workflow before drawing any screens.</H2>

        <Figure
          src={IMAGES.workflow}
          alt="The full patch-porting workflow mapped out as ten sequential stages"
          className="rounded-lg"
        />

        <Body>
          Before designing anything, I mapped the whole workflow as ten stages, from taking in a
          vulnerability to validating the patch. Laying them out in order showed what the system
          actually did at each step, and which decisions came from rules and which came from the
          model.
        </Body>
        <Body>
          In the GUI, each stage became its own card in a stepper. Every card made it clear whether
          the engineer needed to do anything at that step.
        </Body>

        <div className="case-block flex flex-col gap-3 rounded-lg border border-ink/15 px-5 py-4 sm:flex-row sm:items-center sm:gap-8">
          <p className="shrink-0 font-mono text-[0.72rem] tracking-[0.1em] text-ink-mute uppercase">
            Each card answered one question:
          </p>
          <p className="font-serif text-[clamp(1rem,1.35vw,1.2rem)] leading-[1.35] text-ink-soft">
            What does the engineer need to know, and what do they need to be able to do, at this
            exact step?
          </p>
        </div>
      </section>

      {/* ── Principles ── */}
      <section className="case-section">
        <H2>Three principles behind every screen.</H2>

        <Figure
          src={IMAGES.gui}
          alt="The GUI stepper: one card per stage, beside the patch diff"
          className="rounded-lg"
        />

        <dl className="case-block space-y-3">
          {PRINCIPLES.map((p) => (
            <NumberedCard key={p.n} n={p.n} title={p.title}>
              {p.body}
            </NumberedCard>
          ))}
        </dl>
      </section>

      {/* ── The pivot ── */}
      <section className="case-section">
        <H2>The GUI did its job. It was just in the wrong place.</H2>
        <Body>
          We ran usability sessions with Android security engineers and checked the GUI against
          those three principles. It held up. The bigger problem was that it was a GUI at all.
        </Body>

        <div className="case-block grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <div className="space-y-2 rounded-lg border border-ink/15 px-5 py-4">
            <Eyebrow>{PIVOT[0].label}</Eyebrow>
            <p className="font-serif text-[1.05rem]">{PIVOT[0].title}</p>
            <Body>{PIVOT[0].body}</Body>
          </div>

          <span aria-hidden="true" className="justify-self-center text-2xl text-ink-mute">
            &#10230;
          </span>

          <div className="space-y-2 rounded-lg border border-ink/15 px-5 py-4">
            <Eyebrow>{PIVOT[1].label}</Eyebrow>
            <p className="font-serif text-[1.05rem]">{PIVOT[1].title}</p>
            <Body>{PIVOT[1].body}</Body>
          </div>
        </div>

        <Callout label="The pivot" accent>
          <Body>
            The engineers we tested with live in their terminal. Switching to a GUI broke their
            flow, however well it was designed. So we rebuilt the interface as a CLI, and it finally
            fit the way they work.
          </Body>
        </Callout>
      </section>

      {/* ── Reflection ── */}
      <section id="reflection" className="case-section scroll-mt-32">
        <Eyebrow>Reflection</Eyebrow>
        <H2>The best interface was the one they already had open.</H2>
        <Body>
          This was my first time working on the technical side of a project, and I was excited about
          it. I wrote LLM prompts, shaped the context we fed the model, and helped design our
          evaluation metrics. Seeing the technology I use every day from the inside was fascinating.
        </Body>
        <Body>
          Early on, I designed a GUI for Android security engineers, assuming a visual tool would
          make patch porting easier to approach. Their feedback moved us to a command-line
          interface, because that’s where they already worked.
        </Body>
        <Body>
          Learning to build a CLI was a technical stretch. The bigger lesson was about design: a
          polished GUI that pulls an engineer out of their terminal adds friction, however good it
          looks.
        </Body>
        <Body>
          It also changed how I think about AI tools. When the system underneath is a black box,
          like an LLM deciding how to fix a patch, a familiar interface around it does a lot of the
          explaining. Engineers could read the output, follow its reasoning, and step in right where
          they’d normally review a diff.
        </Body>
        <Body>
          In the terminal, the AI felt like one more tool in their pipeline, rather than a separate
          system asking for their trust.
        </Body>
      </section>

      {/* ── What's next ── */}
      <section className="case-section">
        <H2>Next up: a research paper and an open-source release.</H2>
        <Body>
          The team is writing a research paper on the approach and results. We’re also still
          developing the pipeline, and plan to open source it so the Android security community can
          build on it.
        </Body>
        <Body>
          For me, it changed where I think design fits in systems-level engineering. You can shape a
          very technical product without losing sight of the human judgment each step still needs.
        </Body>
      </section>
    </CaseLayout>
  )
}
