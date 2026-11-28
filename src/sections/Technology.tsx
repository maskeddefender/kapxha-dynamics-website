import { useState } from "react";
import { Link } from "react-router-dom";
import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { media } from "../content/media";
import { technology } from "../content/site";
import { ButtonLink } from "../components/Button";

export function Technology() {
  const [active, setActive] = useState(0);

  return (
    <section id="technology" className="scroll-mt-16 border-t border-line bg-coal py-28 md:py-40">
      <div className="shell">
        <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12">
          <div className="md:col-span-7">
            <Reveal>
              <p className="eyebrow eyebrow-accent mb-8">Our Technology</p>
            </Reveal>
            <h2 className="display-lg">
              <MaskLines lines={["Systems that sense,", "decide, and fly."]} />
            </h2>
          </div>
          <Reveal className="md:col-span-4 md:col-start-9 md:self-end" delay={0.1}>
            <p className="lead">
              Five areas of engineering, developed together so the aircraft, its software and its intelligence work as
              one system.
            </p>
          </Reveal>
        </div>

        <div className="flex flex-col gap-px bg-line lg:h-[min(72vh,44rem)] lg:flex-row">
          {technology.map((t, i) => {
            const isActive = active === i;
            const slot = media.technology[t.media as keyof typeof media.technology];
            return (
              <article
                key={t.id}
                data-theme="dark"
                tabIndex={0}
                aria-label={t.title}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`group relative isolate min-h-[22rem] cursor-pointer overflow-hidden bg-ink transition-[flex-grow] duration-[900ms] ease-[var(--ease-out-expo)] lg:min-h-0 lg:basis-0 ${
                  isActive ? "lg:grow-[4]" : "lg:grow-[1]"
                }`}
              >
                <div
                  className={`absolute inset-0 -z-10 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-out-expo)] ${
                    isActive ? "scale-100 opacity-100" : "scale-105 opacity-45"
                  } max-lg:opacity-100`}
                >
                  <Media slot={slot} />
                </div>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />

                <div className="flex h-full min-h-[22rem] flex-col justify-between p-6 lg:min-h-0 lg:p-8">
                  <span className="eyebrow !text-bone/70">{t.index}</span>
                  <div>
                    <h3
                      className={`text-2xl font-medium leading-tight tracking-tight lg:text-[1.6rem] ${
                        isActive ? "" : "lg:rotate-180 lg:whitespace-nowrap lg:text-xl lg:[writing-mode:vertical-rl]"
                      }`}
                    >
                      {t.title}
                    </h3>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-[900ms] ease-[var(--ease-out-expo)] max-lg:grid-rows-[1fr] ${
                        isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      } max-lg:opacity-100`}
                    >
                      <div className="overflow-hidden lg:min-w-[22rem] lg:max-w-sm">
                        <p className="pt-4 text-[0.95rem] leading-relaxed text-bone/75">{t.body}</p>
                        <Link
                          to={`/technology/${t.id}`}
                          className={`eyebrow mt-4 inline-flex min-h-11 items-center gap-2 !text-bone transition-colors hover:!text-accent ${
                            isActive ? "" : "lg:invisible"
                          }`}
                        >
                          Explore <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-12">
          <ButtonLink to="/technology" variant="text">
            See all technology
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
