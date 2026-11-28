import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { ButtonLink } from "../components/Button";
import { media } from "../content/media";

const loop = ["Design", "Build", "Test", "Fly", "Learn"];
const disciplines = [
  ["A", "Structures & airframe"],
  ["B", "Propulsion & power"],
  ["C", "Avionics & flight control"],
  ["D", "Software & autonomy"],
];

export function Engineering() {
  return (
    <section className="border-t border-line bg-ink py-28 md:py-44">
      <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-7" y={40}>
          <figure className="relative">
            <div className="aspect-[4/5] sm:aspect-[5/4]">
              <Media slot={media.engineering} />
            </div>
            {/* minimal technical annotations */}
            <ul className="absolute inset-0 hidden sm:block" aria-hidden="true">
              {[
                { l: "18%", t: "24%", k: "A" },
                { l: "62%", t: "38%", k: "B" },
                { l: "34%", t: "66%", k: "C" },
                { l: "76%", t: "72%", k: "D" },
              ].map((p) => (
                <li key={p.k} className="absolute" style={{ left: p.l, top: p.t }}>
                  <span className="flex h-6 w-6 items-center justify-center border border-bone/60 bg-ink/60 font-mono text-[0.65rem] text-bone backdrop-blur-sm">
                    {p.k}
                  </span>
                </li>
              ))}
            </ul>
            <figcaption className="eyebrow mt-4">Fig. 02 — System overview (illustrative)</figcaption>
          </figure>
        </Reveal>

        <div className="flex flex-col justify-between gap-12 lg:col-span-5">
          <div>
            <Reveal>
              <p className="eyebrow eyebrow-accent mb-8">Engineering &amp; Research</p>
            </Reveal>
            <h2 className="display-md">
              <MaskLines lines={["Engineered like an", "aircraft. Tested like", "one, too."]} />
            </h2>
            <Reveal delay={0.1}>
              <p className="lead mt-8">
                Our approach is research-driven: form a hypothesis, build it, test it in the real world, and let what
                we learn shape the next iteration.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <ul className="rule">
              {disciplines.map(([k, label]) => (
                <li key={k} className="flex items-center gap-5 border-b border-line py-4">
                  <span className="flex h-6 w-6 items-center justify-center border border-bone/40 font-mono text-[0.65rem]">
                    {k}
                  </span>
                  <span className="text-[0.98rem]">{label}</span>
                </li>
              ))}
            </ul>
            <ol className="eyebrow mt-8 flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="Engineering loop">
              {loop.map((s, i) => (
                <li key={s} className="flex items-center gap-3">
                  <span className={i === loop.length - 1 ? "text-accent" : "text-bone/80"}>{s}</span>
                  {i < loop.length - 1 && <span aria-hidden="true">→</span>}
                </li>
              ))}
            </ol>
            <ButtonLink to="/research" variant="text" className="mt-10">
              Explore our research
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
