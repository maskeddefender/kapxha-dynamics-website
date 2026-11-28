import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { media } from "../content/media";
import { Link } from "react-router-dom";
import { ButtonLink } from "../components/Button";
import { solutions as applications } from "../content/site";

export function Applications() {
  const [active, setActive] = useState(0);
  const current = applications[active];

  return (
    <section className="border-t border-line bg-coal py-28 md:py-44">
      <div className="shell">
        <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12">
          <div className="md:col-span-7">
            <Reveal>
              <p className="eyebrow eyebrow-accent mb-8">Real-World Applications</p>
            </Reveal>
            <h2 className="display-lg">
              <MaskLines lines={["Where autonomous", "flight does the work."]} />
            </h2>
          </div>
          <Reveal className="md:col-span-4 md:col-start-9 md:self-end" delay={0.1}>
            <p className="lead">Domains where aerial and autonomous systems can make hard jobs faster, safer and clearer.</p>
          </Reveal>
        </div>

        <div className="grid gap-12 lg:grid-cols-12">
          <ul className="rule lg:col-span-6">
            {applications.map((a, i) => (
              <li key={a.id} className="border-b border-line">
                <button
                  type="button"
                  className="group w-full pt-7 text-left"
                  aria-expanded={active === i}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                >
                  <span className="flex items-baseline gap-6">
                    <span className="eyebrow w-8 shrink-0">0{i + 1}</span>
                    <span
                      className={`text-2xl font-medium tracking-tight transition-colors duration-500 md:text-4xl ${
                        active === i ? "text-bone" : "text-ash group-hover:text-fog"
                      }`}
                    >
                      {a.title}
                    </span>
                  </span>
                </button>
                <div
                  className={`grid pl-14 transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out-expo)] ${
                    active === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-md pt-4 text-[1rem] leading-relaxed text-fog">{a.body}</p>
                    <Link
                      to={`/solutions/${a.id}`}
                      tabIndex={active === i ? 0 : -1}
                      className="eyebrow mt-3 inline-flex min-h-11 items-center gap-2 !text-bone transition-colors hover:!text-accent"
                    >
                      Explore <span aria-hidden="true">→</span>
                    </Link>
                    {/* mobile-only inline image */}
                    <div className="mb-2 mt-4 aspect-video lg:hidden">
                      <Media slot={media.applications[a.media]} />
                    </div>
                  </div>
                </div>
                <div className="pb-7" />
              </li>
            ))}
          </ul>

          <div className="relative hidden lg:col-span-6 lg:block">
            <div className="sticky top-28 aspect-[4/5] overflow-hidden">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={current.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Media slot={media.applications[current.media]} />
                </motion.div>
              </AnimatePresence>
              <span data-theme="dark" className="eyebrow absolute left-4 top-4 !text-bone/80">Fig. 03 — {current.title}</span>
            </div>
          </div>
        </div>
        <div className="mt-14">
          <ButtonLink to="/solutions" variant="text">
            See all solutions
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
