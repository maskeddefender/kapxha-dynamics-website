import { PageHero, SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { Steps } from "../components/Steps";
import { ButtonLink } from "../components/Button";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { buildProcess, people, principles } from "../content/pages";
import { site } from "../content/site";

export function Company() {
  usePageMeta(
    "Company — Nitimaan",
    "Nitimaan is an Indian drone and autonomous systems company. Learn how we work, what we believe and who is building it.",
  );
  const mail = `mailto:${site.contact.pressEmail}?subject=${encodeURIComponent("Press kit request")}`;

  return (
    <>
      <PageHero
        eyebrow="Company"
        lines={["Serious flight", "technology, from India."]}
        slot={media.company.hero}
        lead="We are a drone and autonomous systems company that believes aircraft should be engineered as complete, dependable systems."
      />

      <section className="bg-ink py-28 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Mission</p>
          </Reveal>
          <div className="md:col-span-8">
            <Reveal delay={0.1}>
              <p className="display-md !font-normal text-bone/95">
                To build advanced aerial systems through precision engineering, intelligent software and autonomous
                technology, and to do it with the rigour serious aerospace demands.
              </p>
            </Reveal>
            <Reveal delay={0.18} className="mt-8">
              <p className="lead">{site.description}</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="principles">
        <div className="shell">
          <SectionHead id="principles" eyebrow="Principles" lines={["How we", "think."]} />
          <ul className="grid gap-px bg-line sm:grid-cols-2">
            {principles.map((p, i) => (
              <Reveal as="li" key={p.title} delay={(i % 2) * 0.08} className="bg-ink">
                <div className="flex h-full min-h-[15rem] flex-col justify-between gap-12 p-6 transition-colors duration-500 hover:bg-graphite/60 md:p-10">
                  <span className="eyebrow">0{i + 1}</span>
                  <div>
                    <h3 className="text-[1.6rem] font-medium leading-snug tracking-tight">{p.title}</h3>
                    <p className="mt-3 max-w-md text-[0.97rem] leading-relaxed text-fog">{p.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="process">
        <div className="shell">
          <SectionHead id="process" eyebrow="How we build" lines={["From concept", "to flight."]} />
          <Steps items={buildProcess} tone="coal" />
        </div>
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="people">
        <div className="shell">
          <SectionHead
            id="people"
            eyebrow="Leadership"
            lines={["The people", "behind the work."]}
            lead="Founders and leaders who are accountable for what we build."
          />
          {people.length > 0 ? (
            <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {people.map((p) => (
                <Reveal as="li" key={p.name}>
                  <div className="aspect-[4/5] overflow-hidden bg-graphite">
                    {p.photo && <img src={p.photo} alt={p.name} loading="lazy" className="h-full w-full object-cover" />}
                  </div>
                  <h3 className="mt-5 text-[1.4rem] font-medium tracking-tight">{p.name}</h3>
                  <p className="eyebrow mt-1">{p.role}</p>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{p.bio}</p>
                  {p.linkedin && (
                    <a
                      href={p.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="eyebrow mt-3 inline-flex min-h-11 items-center hover:!text-accent"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </Reveal>
              ))}
            </ul>
          ) : (
            <Reveal>
              <ul className="grid gap-px bg-line sm:grid-cols-3">
                {["Founder", "Founder", "Leadership"].map((r, i) => (
                  <li key={i} className="bg-ink">
                    <div className="p-6 md:p-8">
                      <div className="aspect-[4/5] border border-dashed border-line" aria-hidden="true" />
                      <p className="mt-5 text-[1.2rem] tracking-tight text-fog">Profile to be added</p>
                      <p className="eyebrow mt-1">{r}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="eyebrow mt-6">Add entries in src/content/pages.ts → people</p>
            </Reveal>
          )}
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="presence">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 id="presence" className="display-md">
              Where to find us.
            </h2>
            <p className="lead mt-6">
              {site.contact.location ? site.contact.location : "Our location will be listed here."}
            </p>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <ul className="rule">
              <li className="flex items-center justify-between gap-6 border-b border-line py-1">
                <span className="eyebrow">General</span>
                <a href={`mailto:${site.contact.email}`} className="inline-flex min-h-11 items-center break-all text-right hover:text-accent">
                  {site.contact.email}
                </a>
              </li>
              <li className="flex items-center justify-between gap-6 border-b border-line py-1">
                <span className="eyebrow">Careers</span>
                <a href={`mailto:${site.contact.careersEmail}`} className="inline-flex min-h-11 items-center break-all text-right hover:text-accent">
                  {site.contact.careersEmail}
                </a>
              </li>
              <li className="flex items-center justify-between gap-6 border-b border-line py-1">
                <span className="eyebrow">Press</span>
                <a href={`mailto:${site.contact.pressEmail}`} className="inline-flex min-h-11 items-center break-all text-right hover:text-accent">
                  {site.contact.pressEmail}
                </a>
              </li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to="/contact">Contact Us</ButtonLink>
              <ButtonLink to={mail} variant="outline">
                Request press kit
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
