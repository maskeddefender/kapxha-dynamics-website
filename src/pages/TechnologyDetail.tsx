import { Link, useParams } from "react-router-dom";
import { PageHero, SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { StackDiagram } from "../components/StackDiagram";
import { SceneCard } from "../components/SceneCard";
import { PrevNext } from "../components/PrevNext";
import { CtaBand } from "../sections/CtaBand";
import { NotFound } from "./NotFound";
import { usePageMeta } from "../hooks/usePageMeta";
import { splitTitle } from "../lib/text";
import { media } from "../content/media";
import { researchAreas, solutions, technology } from "../content/site";

export function TechnologyDetail() {
  const { id } = useParams();
  const i = technology.findIndex((t) => t.id === id);
  const t = technology[i];
  usePageMeta(
    t ? `${t.title} — Technology — Nitimaan` : "Page not found — Nitimaan",
    t ? `${t.tagline} ${t.overview[0]}` : "The page you were looking for could not be found.",
  );
  if (!t) return <NotFound />;

  const prev = technology[i - 1];
  const next = technology[i + 1];
  const related = researchAreas.filter((a) => t.research.includes(a.index));
  const used = solutions.filter((s) => s.technologies.includes(t.id));

  return (
    <>
      <PageHero
        eyebrow={`Technology · ${t.index}`}
        lines={splitTitle(t.title)}
        slot={media.technology[t.media]}
        crumbs={[{ label: "Technology", to: "/technology" }, { label: t.title }]}
        lead={t.tagline}
        size="lg"
      />

      <section className="bg-ink py-28 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Overview</p>
          </Reveal>
          <div className="md:col-span-8">
            <Reveal delay={0.1}>
              <p className="display-md !font-normal text-bone/95">{t.overview[0]}</p>
            </Reveal>
            {t.overview.slice(1).map((p) => (
              <Reveal key={p} delay={0.15} className="mt-8">
                <p className="lead">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="capabilities">
        <div className="shell">
          <SectionHead id="capabilities" eyebrow="Capabilities" lines={["What this", "covers."]} />
          <ul className="grid gap-px bg-line md:grid-cols-3">
            {t.capabilities.map((c, n) => (
              <Reveal as="li" key={c.title} delay={n * 0.08} className="bg-ink">
                <div className="flex h-full min-h-[16rem] flex-col justify-between gap-12 p-6 transition-colors duration-500 hover:bg-graphite/60 md:p-8">
                  <span className="font-mono text-sm text-accent">{String.fromCharCode(65 + n)}</span>
                  <div>
                    <h3 className="text-[1.45rem] font-medium leading-snug tracking-tight">{c.title}</h3>
                    <p className="mt-3 text-[0.97rem] leading-relaxed text-fog">{c.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="in-system">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow eyebrow-accent mb-8">In the system</p>
            </Reveal>
            <h2 id="in-system" className="display-md">
              Where it sits in the stack.
            </h2>
            <p className="lead mt-6">No layer works alone. Select another to see how it connects.</p>
          </div>
          <div className="lg:col-span-8">
            <StackDiagram active={t.id} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="related-research">
          <div className="shell">
            <SectionHead id="related-research" eyebrow="Related research" lines={["The questions", "behind it."]} />
            <ul className="rule">
              {related.map((a) => (
                <li key={a.index} className="border-b border-line">
                  <Link
                    to="/research"
                    className="group grid gap-3 py-8 transition-colors duration-500 hover:bg-graphite/40 md:grid-cols-12 md:gap-8 md:px-3"
                  >
                    <span className="eyebrow md:col-span-1">{a.index}</span>
                    <span className="text-[1.6rem] font-medium tracking-tight transition-transform duration-700 ease-[var(--ease-out-expo)] md:col-span-5 md:text-[2rem] md:group-hover:translate-x-2">
                      {a.title}
                    </span>
                    <span className="text-[0.97rem] leading-relaxed text-fog md:col-span-5">{a.body}</span>
                    <span aria-hidden="true" className="hidden justify-self-end transition-colors group-hover:text-accent md:block">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {used.length > 0 && (
        <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="used-in">
          <div className="shell">
            <SectionHead id="used-in" eyebrow="Applied in" lines={["Where it", "gets used."]} />
            <ul className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {used.map((s, n) => (
                <Reveal as="li" key={s.id} delay={(n % 3) * 0.08}>
                  <SceneCard
                    to={`/solutions/${s.id}`}
                    index={s.index}
                    title={s.title}
                    body={s.body}
                    slot={media.applications[s.media]}
                    aspect="aspect-[16/10]"
                  />
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <PrevNext
        kind="discipline"
        prev={prev ? { to: `/technology/${prev.id}`, label: prev.title } : null}
        next={next ? { to: `/technology/${next.id}`, label: next.title } : null}
      />

      <CtaBand
        eyebrow="Talk to us"
        lines={["Want to know", "more?"]}
        body="Tell us about your project and we will say honestly how we would approach it."
        cta="Contact Us"
        to="/contact"
      />
    </>
  );
}
