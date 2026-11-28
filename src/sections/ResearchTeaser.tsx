import { Link } from "react-router-dom";
import { SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { ButtonLink } from "../components/Button";
import { researchAreas } from "../content/site";

export function ResearchTeaser() {
  return (
    <section className="border-t border-line bg-ink py-28 md:py-44" aria-labelledby="research-teaser">
      <div className="shell">
        <SectionHead
          id="research-teaser"
          eyebrow="Research"
          lines={["Advancing the", "intelligence of flight."]}
          lead="The questions we are working on, from autonomy and control to aerial intelligence."
        />
        <ul className="rule">
          {researchAreas.map((a, i) => (
            <Reveal as="li" key={a.index} delay={i * 0.04} className="border-b border-line">
              <Link
                to="/research"
                className="group grid gap-3 py-6 transition-colors duration-500 hover:bg-graphite/40 md:grid-cols-12 md:items-baseline md:gap-8 md:px-3"
              >
                <span className="eyebrow md:col-span-1">{a.index}</span>
                <span className="text-[1.5rem] font-medium tracking-tight transition-transform duration-700 ease-[var(--ease-out-expo)] md:col-span-6 md:text-[2rem] md:group-hover:translate-x-2">
                  {a.title}
                </span>
                <span className="eyebrow md:col-span-4">{a.tags.join(" · ")}</span>
                <span aria-hidden="true" className="hidden justify-self-end transition-colors group-hover:text-accent md:block">
                  →
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
        <Reveal className="mt-14">
          <ButtonLink to="/research" variant="text">
            Explore our research
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
