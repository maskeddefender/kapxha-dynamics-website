import { Link } from "react-router-dom";
import { Media } from "../components/Media";
import { Steps } from "../components/Steps";
import { SectionHead } from "../components/PageHero";
import { Reveal, MaskLines } from "../components/Reveal";
import { PlaceholderScene } from "../components/PlaceholderScene";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { researchAreas, stories } from "../content/site";
import { publications, researchMethod } from "../content/pages";

export function Research() {
  usePageMeta(
    "Research — Nitimaan",
    "Nitimaan's research and engineering mindset: autonomous systems, flight control, robotics and AI, aerial intelligence, and hardware–software integration.",
  );

  return (
    <>
      {/* Hero */}
      <section data-theme="dark" data-hero className="relative isolate flex min-h-[78svh] items-end overflow-hidden">
        <div className="absolute inset-0 -z-20">
          <Media slot={media.research.hero} eager />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />
        <div className="shell w-full pb-16 pt-44 md:pb-24">
          <p className="eyebrow eyebrow-accent mb-8 !text-bone/80">Research</p>
          <h1 className="display-xl max-w-[13ch]">
            <MaskLines lines={["Advancing the", "Intelligence", "of Flight."]} onMount delay={0.2} />
          </h1>
        </div>
      </section>

      {/* Statement */}
      <section className="bg-ink py-28 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Our approach</p>
          </Reveal>
          <Reveal className="md:col-span-8" delay={0.1}>
            <p className="display-md !font-normal text-bone/95">
              We treat flight as an engineering discipline and a research question: every system we build is a way of
              learning how aircraft can perceive, decide and act more intelligently.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Method */}
      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="method">
        <div className="shell">
          <SectionHead
            id="method"
            eyebrow="How we research"
            lines={["From question", "to flight."]}
            lead="Every idea earns its place by surviving simulation, the bench and the test field."
          />
          <Steps items={researchMethod} tone="coal" />
        </div>
      </section>

      {/* Research areas */}
      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="areas">
        <div className="shell">
          <div className="mb-14 flex items-end justify-between gap-6">
            <h2 id="areas" className="display-md">
              Research areas
            </h2>
            <p className="eyebrow hidden sm:block">{String(researchAreas.length).padStart(2, "0")} focus areas</p>
          </div>
          <ul className="rule">
            {researchAreas.map((a) => (
              <Reveal as="li" key={a.index} className="group border-b border-line">
                <div className="grid gap-4 py-9 transition-colors duration-500 md:grid-cols-12 md:gap-8 md:py-12 md:group-hover:bg-graphite/40">
                  <span className="eyebrow md:col-span-1 md:pl-3">{a.index}</span>
                  <h3 className="text-3xl font-medium tracking-tight transition-transform duration-700 ease-[var(--ease-out-expo)] md:col-span-5 md:text-[2.4rem] md:leading-none md:group-hover:translate-x-2 lg:text-[2.6rem]">
                    {a.title}
                  </h3>
                  <p className="text-[1rem] leading-relaxed text-fog md:col-span-6 lg:col-span-4">{a.body}</p>
                  <ul className="flex flex-wrap gap-2 md:col-span-11 md:col-start-2 lg:col-span-2 lg:col-start-auto lg:justify-end lg:pr-3">
                    {a.tags.map((t) => (
                      <li key={t} className="eyebrow whitespace-nowrap border border-line px-2.5 py-1 !text-[0.62rem]">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="eyebrow mt-6">Research areas shown are editable placeholders pending confirmation.</p>
        </div>
      </section>

      {/* Stories */}
      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="stories">
        <div className="shell">
          <div className="mb-14 grid gap-6 md:grid-cols-12">
            <h2 id="stories" className="display-md md:col-span-6">
              Research stories
            </h2>
            <p className="lead md:col-span-4 md:col-start-9">
              Experiments, field tests and engineering insights, published as we learn.
            </p>
          </div>

          {stories.length === 0 ? (
            <p className="border border-line p-10 text-fog">First publications are on their way.</p>
          ) : (
            <ul className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((s, i) => (
                <Reveal as="li" key={s.slug} delay={(i % 3) * 0.08}>
                  <Link to={`/research/${s.slug}`} className="group block">
                    <div className="ticks relative aspect-[4/3] overflow-hidden bg-ink">
                      <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-105">
                        <PlaceholderScene kind={s.scene} />
                      </div>
                      {s.placeholder && (
                        <span className="eyebrow absolute left-3 top-3 bg-ink/80 px-2 py-1 !text-[0.6rem]">
                          Placeholder
                        </span>
                      )}
                    </div>
                    <div className="eyebrow mt-5 flex items-center justify-between">
                      <span>{s.category}</span>
                      <span>{s.date ?? "Date TBC"}</span>
                    </div>
                    <h3 className="mt-3 text-[1.5rem] font-medium leading-snug tracking-tight transition-colors duration-300 group-hover:text-accent">
                      {s.title}
                    </h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{s.excerpt}</p>
                  </Link>
                </Reveal>
              ))}
            </ul>
          )}
          <p className="eyebrow mt-12">Add entries in src/content/site.ts → stories</p>
        </div>
      </section>

      {/* Publications */}
      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="pubs">
        <div className="shell">
          <SectionHead
            id="pubs"
            eyebrow="Publications"
            lines={["Papers &", "technical reports."]}
            lead="Peer-reviewed papers, preprints and technical reports will be listed here."
          />
          {publications.length > 0 ? (
            <ul className="rule">
              {publications.map((p) => (
                <li key={p.title} className="border-b border-line">
                  <a
                    href={p.href}
                    className="group grid gap-2 py-7 transition-colors hover:bg-graphite/40 md:grid-cols-12 md:gap-8 md:px-3"
                  >
                    <span className="eyebrow md:col-span-2">{p.year}</span>
                    <span className="text-[1.3rem] font-medium tracking-tight group-hover:text-accent md:col-span-6">{p.title}</span>
                    <span className="text-[0.92rem] text-ash md:col-span-4">
                      {p.authors} · {p.venue}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Reveal>
              <p className="border border-dashed border-line p-8 text-fog md:p-12">
                First publications are on their way. Add entries in <code className="font-mono">src/content/pages.ts</code>{" "}
                → publications.
              </p>
            </Reveal>
          )}
        </div>
      </section>

      <CtaBand
        eyebrow="Work with us"
        lines={["Help us push", "flight forward."]}
        body="If these are the problems you want to spend your career on, we would like to hear from you."
        cta="Join Us"
      />
    </>
  );
}
