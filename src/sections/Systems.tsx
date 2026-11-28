import { useState } from "react";
import { Link } from "react-router-dom";
import { SectionHead } from "../components/PageHero";
import { Media } from "../components/Media";
import { ButtonLink } from "../components/Button";
import { media } from "../content/media";
import { technology } from "../content/site";

/** Four systems as panels that open on hover / focus (stacked below the lg breakpoint). */
export function Systems() {
  const [active, setActive] = useState(0);

  return (
    <section id="systems" className="scroll-mt-16 border-t border-line bg-ink py-24 md:py-40" aria-labelledby="systems-h">
      <div className="shell">
        <SectionHead
          id="systems-h"
          eyebrow="Four portable systems"
          lines={["One autonomy,", "four systems."]}
          lead="Interoperable autonomy across four highly portable systems."
        />

        <div className="flex flex-col gap-px border border-line bg-line lg:h-[min(76vh,46rem)] lg:flex-row">
          {technology.map((t, i) => {
            const on = active === i;
            return (
              <article
                key={t.id}
                tabIndex={0}
                aria-label={t.title}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onClick={() => setActive(i)}
                className={`spotlight group relative isolate min-h-[26rem] cursor-pointer overflow-hidden bg-ink transition-[flex-grow] duration-[900ms] ease-[var(--ease-out-expo)] lg:min-h-0 lg:basis-0 ${
                  on ? "lg:grow-[3.6]" : "lg:grow-[1]"
                }`}
              >
                <div
                  className={`absolute inset-0 -z-10 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-out-expo)] ${
                    on ? "scale-100 opacity-100" : "scale-110 opacity-40"
                  } max-lg:scale-100 max-lg:opacity-100`}
                >
                  <Media slot={media.technology[t.media]} />
                </div>
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-accent transition-transform duration-700 ease-[var(--ease-out-expo)] ${on ? "scale-x-100" : "scale-x-0"}`}
                />

                <div className="flex h-full min-h-[26rem] flex-col justify-between p-6 lg:min-h-0 lg:p-8">
                  <span className={`eyebrow transition-colors duration-500 ${on ? "!text-accent" : ""}`}>{t.index}</span>
                  <div>
                    <h3
                      className={`text-[1.6rem] font-medium leading-tight tracking-tight lg:text-[2rem] ${
                        on ? "" : "lg:rotate-180 lg:whitespace-nowrap lg:text-xl lg:[writing-mode:vertical-rl]"
                      }`}
                    >
                      {t.title}
                    </h3>
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-[900ms] ease-[var(--ease-out-expo)] max-lg:grid-rows-[1fr] ${
                        on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      } max-lg:opacity-100`}
                    >
                      <div className="overflow-hidden lg:min-w-[22rem] lg:max-w-md">
                        <p className="eyebrow pt-3">{t.kicker}</p>
                        <p className="pt-3 text-[0.98rem] leading-relaxed text-fog">{t.body}</p>
                        <Link
                          to={`/technology/${t.id}`}
                          className={`eyebrow mt-4 inline-flex min-h-11 items-center gap-2 !text-bone transition-colors hover:!text-accent ${
                            on ? "" : "lg:invisible"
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
