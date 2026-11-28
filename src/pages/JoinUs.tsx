import { Media } from "../components/Media";
import { Reveal, MaskLines } from "../components/Reveal";
import { ButtonLink } from "../components/Button";
import { Faq } from "../components/Faq";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { joinFaqs } from "../content/pages";
import { positions, process, site, whyJoin, workAreas } from "../content/site";

const applyHref = `mailto:${site.contact.careersEmail}?subject=${encodeURIComponent("General application — Nitimaan")}`;

export function JoinUs() {
  usePageMeta(
    "Join Us — Nitimaan",
    "Work on hardware, software and intelligent systems at Nitimaan. Explore how we work, the areas we hire in, and how to apply.",
  );

  return (
    <>
      {/* Hero */}
      <section data-theme="dark" data-hero className="relative isolate flex min-h-[88svh] items-end overflow-hidden">
        <div className="absolute inset-0 -z-20">
          <Media slot={media.careers.hero} eager />
        </div>
        <div className="absolute inset-0 -z-10 bg-ink/40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="shell w-full pb-16 pt-44 md:pb-24">
          <p className="eyebrow eyebrow-accent mb-8 !text-bone/80">Join Us</p>
          <h1 className="display-xl max-w-[15ch]">
            <MaskLines lines={["Join the People", "Building Intelligent", "Systems."]} onMount delay={0.2} />
          </h1>
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink to="#openings">View Opportunities</ButtonLink>
            <ButtonLink to={applyHref} variant="outline">
              Apply Now
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="bg-ink py-28 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Mission &amp; culture</p>
          </Reveal>
          <Reveal className="md:col-span-8" delay={0.1}>
            <p className="display-md !font-normal">
              We are building technology that brings together hardware, software, and intelligent systems. We are
              looking for people who enjoy solving difficult engineering problems and turning ambitious ideas into
              real-world capabilities.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Why join */}
      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="why">
        <div className="shell">
          <h2 id="why" className="display-md mb-14 max-w-[18ch]">
            Why join Nitimaan
          </h2>
          <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {whyJoin.map((w, i) => (
              <Reveal as="li" key={w.title} delay={i * 0.07} className="bg-ink">
                <div className="flex h-full min-h-[12rem] flex-col justify-between gap-10 p-6 sm:min-h-[17rem] sm:p-7 transition-colors duration-500 hover:bg-graphite/60">
                  <span className="eyebrow">0{i + 1}</span>
                  <div>
                    <h3 className="text-[1.35rem] font-medium leading-snug tracking-tight">{w.title}</h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{w.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Areas */}
      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="areas">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 id="areas" className="display-md">
              Areas of work
            </h2>
            <p className="lead mt-6">Multidisciplinary teams, close to the full system.</p>
          </div>
          <ul className="rule md:col-span-6 md:col-start-7">
            {workAreas.map((a, i) => (
              <Reveal as="li" key={a} delay={i * 0.04} className="group border-b border-line">
                <div className="flex items-baseline justify-between gap-6 py-5 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
                  <span className="text-[1.25rem] tracking-tight md:text-[1.5rem]">{a}</span>
                  <span className="eyebrow">0{i + 1}</span>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Open positions */}
      <section id="openings" className="scroll-mt-16 border-t border-line bg-ink py-24 md:py-36" aria-labelledby="open">
        <div className="shell">
          <div className="mb-14 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 id="open" className="display-md">
              Open positions
            </h2>
            <p className="eyebrow">{positions.length ? `${positions.length} open` : "General applications"}</p>
          </div>

          {positions.length > 0 ? (
            <ul className="rule">
              {positions.map((p) => (
                <li key={p.title} className="border-b border-line">
                  <a
                    href={p.href ?? applyHref}
                    className="group grid items-center gap-2 py-7 transition-colors hover:bg-graphite/50 md:grid-cols-12 md:gap-6 md:px-3"
                  >
                    <span className="text-xl font-medium tracking-tight md:col-span-5 md:text-2xl">{p.title}</span>
                    <span className="eyebrow md:col-span-3">{p.team}</span>
                    <span className="eyebrow md:col-span-3">
                      {p.location} · {p.type}
                    </span>
                    <span className="hidden justify-self-end transition-transform duration-500 group-hover:translate-x-1 group-hover:text-accent md:block">
                      →
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <Reveal>
              <div className="grid gap-10 border border-line p-6 sm:p-8 md:grid-cols-12 md:p-14">
                <div className="md:col-span-7">
                  <h3 className="display-md max-w-[16ch]">No listed vacancies right now.</h3>
                  <p className="lead mt-6">
                    We are always interested in exceptional engineers, researchers and designers. Send us a general
                    application with your background and the work you are proudest of.
                  </p>
                </div>
                <div className="flex flex-col items-start justify-end gap-4 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
                  <ButtonLink to={applyHref}>General Application</ButtonLink>
                  <p className="eyebrow">{site.contact.careersEmail}</p>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Process */}
      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="process">
        <div className="shell">
          <h2 id="process" className="display-md mb-14">
            How we hire
          </h2>
          <ol className="grid gap-px bg-line md:grid-cols-4">
            {process.map((s, i) => (
              <Reveal as="li" key={s.step} delay={i * 0.08} className="bg-coal">
                <div className="h-full p-6 md:min-h-[15rem] md:p-7">
                  <span className="font-mono text-sm text-accent">{s.step}</span>
                  <h3 className="mt-6 md:mt-10 text-[1.4rem] font-medium tracking-tight">{s.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="faq">
        <div className="shell grid gap-12 md:grid-cols-12">
          <h2 id="faq" className="display-md md:col-span-4">
            Questions about joining
          </h2>
          <div className="md:col-span-7 md:col-start-6">
            <Faq items={joinFaqs} />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section data-theme="dark" className="relative isolate overflow-hidden border-t border-line py-32 md:py-48">
        <div className="absolute inset-0 -z-20">
          <Media slot={media.careers.culture} />
        </div>
        <div className="absolute inset-0 -z-10 bg-ink/75" />
        <div className="shell">
          <h2 className="display-lg max-w-[14ch]">
            <MaskLines lines={["Ready to build", "what comes next?"]} />
          </h2>
          <Reveal delay={0.15} className="mt-12 flex flex-wrap gap-3">
            <ButtonLink to={applyHref}>Apply Now</ButtonLink>
            <ButtonLink to="/research" variant="outline">
              Read our research
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
