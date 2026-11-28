import { SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { PlaceholderScene } from "../components/PlaceholderScene";
import { problems } from "../content/site";

/** A radio link between operator and aircraft that keeps getting cut. */
function CutLink() {
  return (
    <svg viewBox="0 0 640 300" className="block h-full w-full" aria-hidden="true">
      <g className="stroke-bone/70" fill="none" strokeWidth={1.5}>
        <rect x={60} y={190} width={86} height={56} rx={4} />
        <path d="M78 246l-12 22h74l-12-22M103 190v-26" />
        <circle cx={103} cy={158} r={6} />
        <g transform="translate(486 70)">
          <rect x={22} y={26} width={58} height={22} rx={8} />
          <path d="M22 32L0 18M80 32l22-14M51 48v12" />
          <ellipse cx={0} cy={16} rx={24} ry={5} />
          <ellipse cx={102} cy={16} rx={24} ry={5} />
        </g>
      </g>
      <path d="M118 154C230 60 370 40 478 94" fill="none" strokeWidth={1.5} strokeDasharray="5 9" className="link-flow stroke-accent" />
      <g className="link-cut">
        <circle cx={300} cy={77} r={22} className="fill-ink" />
        <path d="M290 67l20 20M310 67l-20 20" strokeWidth={2.5} className="stroke-danger" fill="none" />
        <circle cx={300} cy={77} r={22} fill="none" className="pulse-ring stroke-danger" />
      </g>
      <text x={103} y={290} textAnchor="middle" className="fill-ash font-mono text-[11px] tracking-[0.18em]">OPERATOR</text>
      <text x={537} y={160} textAnchor="middle" className="fill-ash font-mono text-[11px] tracking-[0.18em]">PLATFORM</text>
    </svg>
  );
}

export function Problem() {
  return (
    <section className="border-t border-line bg-ink py-24 md:py-40" aria-labelledby="problem">
      <div className="shell">
        <SectionHead
          id="problem"
          eyebrow="The problem"
          lines={["When the link is cut,", "the mission fails."]}
          lead="Most defence robotics are still remote-controlled. That makes them fragile exactly where they are needed most."
        />
        <ul className="grid gap-6 lg:grid-cols-2">
          {problems.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 0.12}>
              <article className="spotlight lift flex h-full flex-col border border-line bg-coal">
                <div className="dotgrid relative aspect-[32/15] overflow-hidden border-b border-line">
                  {p.id === "tether" ? <CutLink /> : <PlaceholderScene kind="contours" />}
                  {p.id === "blackout" && (
                    <span className="jam-band pointer-events-none absolute inset-x-0 h-8 border-y border-danger/60 bg-danger/10" aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-9">
                  <p className="eyebrow eyebrow-accent">{p.eyebrow}</p>
                  <h3 className="mt-5 text-[1.6rem] font-medium leading-tight tracking-tight md:text-[2rem]">{p.title}</h3>
                  <p className="mt-4 text-[1rem] leading-relaxed text-fog">{p.body}</p>
                  <ul className="rule mt-auto pt-0">
                    {p.points.map((t) => (
                      <li key={t} className="flex items-center gap-4 border-b border-line py-3 text-[0.95rem] first:mt-7">
                        <span className="h-1.5 w-1.5 shrink-0 bg-danger" aria-hidden="true" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
