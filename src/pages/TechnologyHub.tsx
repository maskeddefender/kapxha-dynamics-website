import { PageHero, SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { Schematic } from "../components/Schematic";
import { StackDiagram } from "../components/StackDiagram";
import { SceneCard } from "../components/SceneCard";
import { Steps } from "../components/Steps";
import { ButtonLink } from "../components/Button";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { buildProcess } from "../content/pages";
import { technology } from "../content/site";

export function TechnologyHub() {
  usePageMeta(
    "Technology — Nitimaan",
    "Unmanned aerial systems, autonomous flight, intelligent control, drone software and advanced engineering, developed together as one system.",
  );
  return (
    <>
      <PageHero
        eyebrow="Technology"
        lines={["One system.", "Five disciplines."]}
        slot={media.technology.hero}
        lead="An aircraft only works when its structure, electronics, control, software and autonomy are designed together. That is how we build."
      >
        <ButtonLink to="#disciplines" variant="outline">
          Explore the disciplines
        </ButtonLink>
      </PageHero>

      <section className="bg-ink py-28 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Our approach</p>
          </Reveal>
          <Reveal className="md:col-span-8" delay={0.1}>
            <p className="display-md !font-normal text-bone/95">
              We do not treat hardware, software and intelligence as separate products. Each decision in one layer
              changes what is possible in the others, so the same engineers work across all of them.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-ink py-28 md:py-40" aria-labelledby="anatomy">
        <div className="shell">
          <SectionHead
            id="anatomy"
            eyebrow="Anatomy of an aircraft"
            lines={["Where each discipline", "meets the airframe."]}
            lead="Hover or focus a discipline to see where it shows up in the aircraft."
          />
          <Schematic />
        </div>
      </section>

      <section className="border-t border-line bg-coal py-28 md:py-40" aria-labelledby="stack">
        <div className="shell">
          <SectionHead
            id="stack"
            eyebrow="System stack"
            lines={["Layers that", "depend on each other."]}
            lead="From the engineering foundation to the operator, every layer relies on the one below it."
          />
          <StackDiagram />
        </div>
      </section>

      <section id="disciplines" className="scroll-mt-16 border-t border-line bg-ink py-28 md:py-40" aria-labelledby="disciplines-h">
        <div className="shell">
          <SectionHead id="disciplines-h" eyebrow="Disciplines" lines={["Explore each", "area in depth."]} />
          <ul className="grid gap-x-6 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
            {technology.map((t, i) => (
              <Reveal as="li" key={t.id} delay={(i % 3) * 0.08}>
                <SceneCard
                  to={`/technology/${t.id}`}
                  index={t.index}
                  title={t.title}
                  body={t.body}
                  slot={media.technology[t.media]}
                />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-28 md:py-40" aria-labelledby="process">
        <div className="shell">
          <SectionHead id="process" eyebrow="How we build" lines={["From concept", "to flight."]} />
          <Steps items={buildProcess} tone="coal" />
        </div>
      </section>

      <CtaBand
        eyebrow="Talk to us"
        lines={["Have a mission", "in mind?"]}
        body="Tell us what you want an aircraft to do. We will tell you honestly how we would approach it."
        cta="Contact Us"
        to="/contact"
      />
    </>
  );
}
