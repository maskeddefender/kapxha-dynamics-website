import { PageHero } from "../components/PageHero";
import { SectionHead } from "../components/SectionHead";
import { Reveal } from "../components/Reveal";
import { ButtonLink } from "../components/Button";
import { TeamList } from "../sections/TeamList";
import { Backers } from "../sections/Backers";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { principles } from "../content/pages";
import { site } from "../content/site";

const facts = [
  ["Legal name", site.legalName],
  ["Based in", site.contact.location],
  ["Incorporated", "May 2024"],
  ["Startup recognition", site.registration],
] as const;

export function About() {
  usePageMeta(
    "About Us — Kapxha Dynamics",
    "Kapxha Dynamics is a Jaipur-based company building physical intelligence for defence robotics. Meet the team.",
  );
  return (
    <>
      <PageHero
        eyebrow="About us"
        lines={["Physical", "intelligence for", "defence robotics."]}
        slot={media.about.hero}
        lead="We build the decision-making core that lets machines act when the link is gone."
        size="lg"
      />

      <section className="bg-ink py-24 md:py-40">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow eyebrow-accent mb-8">From remote control to cognitive awareness</p>
              <p className="display-md !font-normal text-bone/95">
                {site.name} builds virtually trained minds: a platform-agnostic software brain that turns passive
                platforms into reasoning agents.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.12} className="lg:col-span-4 lg:col-start-9">
            <dl className="rule">
              {facts.map(([k, v]) => (
                <div key={k} className="border-b border-line py-4">
                  <dt className="eyebrow">{k}</dt>
                  <dd className="mt-1 text-[1.05rem]">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="principles">
        <div className="shell">
          <SectionHead id="principles" eyebrow="Principles" lines={["How we", "think."]} />
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2">
            {principles.map((p, i) => (
              <Reveal as="li" key={p.title} delay={(i % 2) * 0.08} className="bg-coal">
                <div className="spotlight flex h-full min-h-[15rem] flex-col justify-between gap-12 p-6 md:p-10">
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

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="team">
        <div className="shell">
          <SectionHead
            id="team"
            eyebrow="Team"
            lines={["Built by scientists", "and engineers."]}
            lead="An elite deep-tech team built on DRDO, ISRO and academic rigour."
          />
          <TeamList />
          <Reveal className="mt-12 flex flex-wrap gap-3">
            <ButtonLink to="/join-us">Join the team</ButtonLink>
            <ButtonLink to="/contact" variant="outline">
              Contact us
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <Backers />
      <CtaBand />
    </>
  );
}
