import { Link } from "react-router-dom";
import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { ButtonLink } from "../components/Button";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { cognitiveLayers, product, technology } from "../content/site";

const Arrow = () => (
  <span aria-hidden="true" className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">
    →
  </span>
);

/** Short front door for Technology: the core, the four systems, nothing else. */
export function TechnologyHome() {
  usePageMeta(
    "Technology — Kapxha Dynamics",
    "ARISMONO, the cognitive core for autonomous systems, and four portable systems built on it.",
  );
  return (
    <>
      <section className="relative overflow-hidden bg-ink pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="dotgrid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="shell relative">
          <p className="eyebrow eyebrow-accent mb-6">Technology</p>
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <h1 className="display-lg md:col-span-7">
              <MaskLines lines={["One mind.", "Four systems."]} onMount delay={0.2} />
            </h1>
            <Reveal delay={0.25} className="md:col-span-4 md:col-start-9">
              <p className="lead">A software-first core, and the portable systems that put it to work.</p>
            </Reveal>
          </div>

          {/* the core */}
          <Reveal delay={0.1} className="mt-12 md:mt-16">
            <Link
              to="/technology/arismono"
              className="spotlight lift group grid gap-8 border border-line bg-coal p-6 md:p-10 lg:grid-cols-12 lg:items-center"
            >
              <span className="lg:col-span-5">
                <span className="eyebrow block !text-accent">The cognitive core</span>
                <span className="mt-4 block text-[2.4rem] font-medium leading-none tracking-tight md:text-[3.4rem]">
                  {product.name}
                </span>
                <span className="mt-4 block text-[1.05rem] text-fog">{product.headline}</span>
              </span>
              <span className="flex flex-wrap gap-2 lg:col-span-5">
                {cognitiveLayers.map((l) => (
                  <span key={l.title} className="eyebrow border border-line px-3 py-2 !text-bone">
                    {l.title}
                  </span>
                ))}
              </span>
              <span className="eyebrow flex items-center gap-3 !text-bone group-hover:!text-accent lg:col-span-2 lg:justify-end">
                How it works <Arrow />
              </span>
            </Link>
          </Reveal>

          {/* the four systems */}
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {technology.map((t, i) => (
              <Reveal as="li" key={t.id} delay={i * 0.07}>
                <Link to={`/technology/${t.id}`} className="spotlight lift group flex h-full flex-col border border-line bg-coal">
                  <span className="relative block aspect-[16/9] overflow-hidden border-b border-line lg:aspect-[4/3]">
                    <span className="absolute inset-0 block transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-110">
                      <Media slot={media.technology[t.media]} />
                    </span>
                  </span>
                  <span className="flex flex-1 flex-col p-5 md:p-6">
                    <span className="eyebrow">{t.index}</span>
                    <span className="mt-3 block text-[1.4rem] font-medium leading-snug tracking-tight transition-colors group-hover:text-accent">
                      {t.title}
                    </span>
                    <span className="mt-2 block text-[0.9rem] leading-relaxed text-fog">{t.kicker}</span>
                    <span className="eyebrow mt-auto flex items-center gap-3 pt-6 !text-bone group-hover:!text-accent">
                      Explore <Arrow />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>

          <Reveal className="mt-14 flex flex-col gap-6 border-t border-line pt-10 md:flex-row md:items-center md:justify-between">
            <p className="text-[1.15rem] tracking-tight md:text-[1.35rem]">Have a platform that needs a mind?</p>
            <ButtonLink to="/contact">Contact us</ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
