import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { fieldLog } from "../content/site";

/** The five tests, newest claims first. Dates and clips appear once they are added to the content. */
export function FieldLog() {
  return (
    <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="log">
      <div className="shell">
        <SectionHead id="log" eyebrow="Field log" lines={["Five tests,", "in the open."]} twoTone />
        <ol className="rule">
          {fieldLog.map((entry, i) => (
            <Reveal as="li" key={entry.title} delay={i * 0.05}>
              <div className="grid items-baseline gap-2 border-b border-line py-5 md:grid-cols-12 md:gap-6 md:py-6">
                <span className="font-mono text-sm text-accent md:col-span-1">0{i + 1}</span>
                <span className="text-[1.15rem] font-medium tracking-tight md:col-span-7 md:text-[1.35rem]">
                  {entry.title}
                </span>
                <span className="eyebrow md:col-span-3">{entry.mission}</span>
                {entry.date && <span className="eyebrow !text-fog md:col-span-1 md:text-right">{entry.date}</span>}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
