import { Reveal } from "../components/Reveal";
import { team } from "../content/site";

/** Names and roles, no photographs. */
export function TeamList() {
  return (
    <ul className="rule">
      {team.map((p, i) => (
        <Reveal as="li" key={p.name} delay={i * 0.05} className="border-b border-line">
          <div className="row-sweep group grid gap-2 py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:px-3 md:py-9">
            <span className="eyebrow md:col-span-1">0{i + 1}</span>
            <div className="md:col-span-5">
              <h3 className="text-[1.7rem] font-medium leading-tight tracking-tight transition-transform duration-700 ease-[var(--ease-out-expo)] md:text-[2.3rem] md:group-hover:translate-x-2">
                {p.name}
              </h3>
              <p className="eyebrow mt-2 !text-accent">{p.role}</p>
            </div>
            <p className="text-[1rem] leading-relaxed text-fog md:col-span-5 md:col-start-8">{p.focus}</p>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
