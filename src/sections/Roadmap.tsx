import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { roadmap, statement } from "../content/site";

/** Said plainly: five systems tested separately, now moving onto one shared core. */
export function Roadmap() {
  return (
    <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="where">
      <div className="shell">
        <SectionHead
          id="where"
          eyebrow={statement.eyebrow}
          lines={[...statement.lines]}
          twoTone
          lead={statement.body}
        />
        <p className="eyebrow eyebrow-accent mb-6">What&rsquo;s next</p>
        <ul className="grid gap-px border border-line bg-line md:grid-cols-3">
          {roadmap.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08} className="bg-ink">
              <div className="flex h-full min-h-[13rem] flex-col justify-between gap-10 p-6 md:p-8">
                <span className="eyebrow w-fit border border-accent/60 px-2 py-1 !text-[0.62rem] !text-accent">
                  {item.status}
                </span>
                <div>
                  <h3 className="text-[1.35rem] font-medium leading-snug tracking-tight">{item.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{item.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
