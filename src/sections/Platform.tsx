import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { highlights, platformStory } from "../content/site";

/** The vision in one statement, then what the company stands on. */
export function Platform() {
  return (
    <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="platform">
      <div className="shell">
        <SectionHead
          id="platform"
          eyebrow={platformStory.eyebrow}
          lines={[...platformStory.lines]}
          twoTone
          lead={platformStory.body}
        />
        <ul className="grid gap-x-8 gap-y-10 md:grid-cols-3">
          {highlights.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.1}>
              <div className="border-t-2 border-accent pt-6">
                <h3 className="text-[1.5rem] font-medium leading-snug tracking-tight md:text-[1.75rem]">
                  {item.title}
                </h3>
                <p className="mt-4 text-[1rem] leading-relaxed text-fog">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
