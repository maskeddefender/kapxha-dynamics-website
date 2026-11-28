import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { ButtonLink } from "../components/Button";
import { media } from "../content/media";

export function About() {
  return (
    <section id="about" className="bg-ink py-28 md:py-44">
      <div className="shell">
        <div className="grid gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <Reveal>
              <p className="eyebrow eyebrow-accent mb-8">About Nitimaan</p>
            </Reveal>
            <h2 className="display-lg">
              <MaskLines lines={["Technology Built", "for the Real World."]} />
            </h2>
          </div>
          <div className="flex flex-col justify-end gap-8 md:col-span-4 md:col-start-9">
            <Reveal delay={0.1}>
              <p className="lead">
                Nitimaan is an Indian drone and autonomous systems company. We bring together hardware, software and
                intelligent control to build aerial systems designed for real environments, not demonstrations.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <ButtonLink to="/company" variant="text">
                About the company
              </ButtonLink>
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-16 md:mt-24" y={40}>
          <figure>
            <div className="aspect-[4/3] md:aspect-[21/9]">
              <Media slot={media.about} />
            </div>
            <figcaption className="eyebrow mt-4 flex justify-between">
              <span>Fig. 01 — Engineering</span>
              <span>Replace with final imagery</span>
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
