import { Link, useParams } from "react-router-dom";
import { PageHero, SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { Steps } from "../components/Steps";
import { PrevNext } from "../components/PrevNext";
import { CtaBand } from "../sections/CtaBand";
import { NotFound } from "./NotFound";
import { usePageMeta } from "../hooks/usePageMeta";
import { splitTitle } from "../lib/text";
import { media } from "../content/media";
import { solutionSteps } from "../content/pages";
import { solutions, technology } from "../content/site";

export function SolutionDetail() {
  const { id } = useParams();
  const i = solutions.findIndex((s) => s.id === id);
  const s = solutions[i];
  usePageMeta(
    s ? `${s.title} — Solutions — Nitimaan` : "Page not found — Nitimaan",
    s ? `${s.tagline} ${s.body}` : "The page you were looking for could not be found.",
  );
  if (!s) return <NotFound />;

  const prev = solutions[i - 1];
  const next = solutions[i + 1];
  const stack = technology.filter((t) => s.technologies.includes(t.id));

  return (
    <>
      <PageHero
        eyebrow={`Solutions · ${s.index}`}
        lines={splitTitle(s.title)}
        slot={media.applications[s.media]}
        crumbs={[{ label: "Solutions", to: "/solutions" }, { label: s.title }]}
        lead={s.tagline}
        size="lg"
      />

      <section className="bg-ink py-28 md:py-40">
        <div className="shell grid gap-16 md:grid-cols-2 md:gap-20">
          <Reveal>
            <p className="eyebrow eyebrow-accent mb-8">The challenge</p>
            <p className="display-md !font-normal text-bone/95">{s.challenge}</p>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="eyebrow eyebrow-accent mb-8">Our approach</p>
            <p className="display-md !font-normal text-bone/95">{s.approach}</p>
          </Reveal>
        </div>
        {s.pending && (
          <div className="shell mt-14">
            <p className="eyebrow">This focus area is an editable placeholder pending confirmation.</p>
          </div>
        )}
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="outcomes">
        <div className="shell">
          <SectionHead id="outcomes" eyebrow="What it enables" lines={["The value", "of the view."]} />
          <ul className="grid gap-px bg-line md:grid-cols-3">
            {s.outcomes.map((o, n) => (
              <Reveal as="li" key={o.title} delay={n * 0.08} className="bg-ink">
                <div className="flex h-full min-h-[14rem] flex-col justify-between gap-10 p-6 transition-colors duration-500 hover:bg-graphite/60 md:p-8">
                  <span className="eyebrow">0{n + 1}</span>
                  <div>
                    <h3 className="text-[1.45rem] font-medium leading-snug tracking-tight">{o.title}</h3>
                    <p className="mt-3 text-[0.97rem] leading-relaxed text-fog">{o.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="workflow">
        <div className="shell">
          <SectionHead id="workflow" eyebrow="How a mission works" lines={["From question", "to result."]} />
          <Steps items={solutionSteps} tone="coal" />
        </div>
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="tech">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 id="tech" className="display-md">
              The technology behind it.
            </h2>
            <p className="lead mt-6">The disciplines this solution relies on most.</p>
          </div>
          <ul className="rule md:col-span-6 md:col-start-7">
            {stack.map((t) => (
              <li key={t.id} className="border-b border-line">
                <Link
                  to={`/technology/${t.id}`}
                  className="group flex items-baseline justify-between gap-6 py-6 transition-transform duration-500 ease-[var(--ease-out-expo)] hover:translate-x-2"
                >
                  <span>
                    <span className="block text-[1.3rem] tracking-tight transition-colors group-hover:text-accent md:text-[1.6rem]">
                      {t.title}
                    </span>
                    <span className="mt-1 block text-[0.9rem] text-ash">{t.tagline}</span>
                  </span>
                  <span className="eyebrow">{t.index}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PrevNext
        kind="solution"
        prev={prev ? { to: `/solutions/${prev.id}`, label: prev.title } : null}
        next={next ? { to: `/solutions/${next.id}`, label: next.title } : null}
      />

      <CtaBand
        eyebrow="Start a conversation"
        lines={["Describe the", "problem."]}
        body={`Tell us about your ${s.title.toLowerCase()} needs and we will say honestly how we would approach them.`}
        cta="Contact Us"
        to="/contact"
      />
    </>
  );
}
