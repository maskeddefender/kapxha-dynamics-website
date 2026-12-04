import { SectionHead } from "../components/SectionHead";
import { Reveal } from "../components/Reveal";
import { StoryCanvas } from "../components/StoryCanvas";
import { problems } from "../content/site";
import { jamStory } from "../scenes/stories/jam";
import { linkStory } from "../scenes/stories/link";

const STORIES = { link: linkStory, navigation: jamStory } as const;

export function Problem() {
  return (
    <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="problem">
      <div className="shell">
        <SectionHead
          id="problem"
          eyebrow="Why on-board autonomy"
          lines={["When the link is cut,", "the mind stays on board."]}
          twoTone
          lead="Most defence robotics are still remote-controlled, which makes them fragile exactly where they are needed most."
        />
        <ul className="grid gap-8 md:gap-12">
          {problems.map((p, i) => (
            <Reveal as="li" key={p.id}>
              <article className="grid border border-line bg-coal lg:grid-cols-12">
                <div
                  className={`border-b border-line bg-ink lg:col-span-8 lg:border-b-0 ${i % 2 ? "lg:order-2 lg:border-l" : "lg:border-r"}`}
                >
                  <StoryCanvas story={STORIES[p.id]} />
                </div>
                <div className="flex flex-col justify-center p-6 md:p-9 lg:col-span-4">
                  <p className="eyebrow eyebrow-accent">{p.eyebrow}</p>
                  <h3 className="mt-5 text-[1.5rem] font-medium leading-tight tracking-tight md:text-[2rem]">
                    {p.title}
                  </h3>
                  <p className="mt-4 text-[1rem] leading-relaxed text-fog">{p.body}</p>
                  <ul className="rule mt-7">
                    {p.points.map((point) => (
                      <li key={point} className="flex items-center gap-4 border-b border-line py-3 text-[0.95rem]">
                        <span className="h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden="true" />
                        {point}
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
