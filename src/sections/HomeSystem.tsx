import { SectionHead } from "../components/PageHero";
import { Schematic } from "../components/Schematic";
import { ButtonLink } from "../components/Button";
import { Reveal } from "../components/Reveal";

export function HomeSystem() {
  return (
    <section className="border-t border-line bg-ink py-28 md:py-44" aria-labelledby="anatomy">
      <div className="shell">
        <SectionHead
          id="anatomy"
          eyebrow="Anatomy of an aircraft"
          lines={["Where each discipline", "meets the airframe."]}
          lead="Hover or focus a discipline to see where it shows up in the aircraft."
        />
        <Schematic />
        <Reveal className="mt-14">
          <ButtonLink to="/technology" variant="text">
            See all technology
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
