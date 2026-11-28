import { Link } from "react-router-dom";
import { PageHero, SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { SceneCard } from "../components/SceneCard";
import { Steps } from "../components/Steps";
import { ButtonLink } from "../components/Button";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { solutionSteps } from "../content/pages";
import { solutions, technology } from "../content/site";

export function SolutionsHub() {
  usePageMeta(
    "Solutions — Nitimaan",
    "Where autonomous aerial systems do the work: infrastructure inspection, agriculture, mapping, public safety, logistics and security.",
  );
  return (
    <>
      <PageHero
        eyebrow="Solutions"
        lines={["Where autonomous", "flight does the work."]}
        slot={media.applications.hero}
        lead="Domains where aerial and autonomous systems can make hard jobs faster, safer and clearer."
      >
        <ButtonLink to="#solutions" variant="outline">
          Explore solutions
        </ButtonLink>
      </PageHero>

      <section id="solutions" className="scroll-mt-16 bg-ink py-28 md:py-40" aria-labelledby="all">
        <div className="shell">
          <SectionHead id="all" eyebrow="Solutions" lines={["Six areas", "we are working toward."]} />
          <ul className="grid gap-x-6 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {solutions.map((s, i) => (
              <Reveal as="li" key={s.id} delay={(i % 3) * 0.08}>
                <SceneCard
                  to={`/solutions/${s.id}`}
                  index={s.index}
                  title={s.title}
                  body={s.body}
                  slot={media.applications[s.media]}
                  tag={s.pending ? "Focus area TBC" : undefined}
                />
              </Reveal>
            ))}
          </ul>
          <p className="eyebrow mt-14">Focus areas are editable placeholders pending confirmation.</p>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-28 md:py-40" aria-labelledby="how">
        <div className="shell">
          <SectionHead
            id="how"
            eyebrow="How a mission works"
            lines={["The same discipline,", "every time."]}
            lead="Whatever the application, a mission follows the same careful path from question to result."
          />
          <Steps items={solutionSteps} tone="coal" />
        </div>
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="powered">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 id="powered" className="display-md">
              Built on one technology base.
            </h2>
            <p className="lead mt-6">Every solution draws on the same five engineering disciplines.</p>
          </div>
          <ul className="rule md:col-span-6 md:col-start-7">
            {technology.map((t) => (
              <li key={t.id} className="border-b border-line">
                <Link
                  to={`/technology/${t.id}`}
                  className="group flex items-baseline justify-between gap-6 py-5 transition-transform duration-500 ease-[var(--ease-out-expo)] hover:translate-x-2"
                >
                  <span className="text-[1.25rem] tracking-tight transition-colors group-hover:text-accent md:text-[1.5rem]">
                    {t.title}
                  </span>
                  <span className="eyebrow">{t.index}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        eyebrow="Start a conversation"
        lines={["Describe the", "problem."]}
        body="Tell us what you need to see, measure or move. We will tell you whether and how we can help."
        cta="Contact Us"
        to="/contact"
      />
    </>
  );
}
