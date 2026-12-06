import { PageHero } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { media } from "../content/media";
import { SystemGrid } from "../components/SystemGrid";
import { ButtonLink } from "../components/Button";
import { usePageMeta } from "../hooks/usePageMeta";

/** Short front door for Technology: the core, the three missions, nothing else. */
export function TechnologyHome() {
  usePageMeta(
    "Technology — Kapxha Dynamics",
    "Camera-guided strike and intercept, ground autonomy and swarm: five systems tested, now moving onto one core, ARISMONO.",
  );
  return (
    <>
      <PageHero
        eyebrow="Technology"
        lines={["Three missions.", "One approach."]}
        slot={media.technologyHome.hero}
        lead="Five systems tested, grouped by mission. One team, one approach."
        size="lg"
      />

      <section className="bg-ink pb-16 pt-14 md:pb-24 md:pt-20">
        <div className="shell">
          <SystemGrid />

          <Reveal className="mt-14 flex flex-col gap-6 border-t border-line pt-10 md:flex-row md:items-center md:justify-between">
            <p className="text-[1.15rem] tracking-tight md:text-[1.35rem]">Have a platform that needs a mind?</p>
            <ButtonLink to="/contact">Contact us</ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
