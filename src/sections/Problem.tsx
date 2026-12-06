import { SectionHead } from "../components/SectionHead";
import { Reveal } from "../components/Reveal";
import { StoryCanvas } from "../components/StoryCanvas";
import { problems } from "../content/site";
import { jamStory } from "../scenes/stories/jam";
import { linkStory } from "../scenes/stories/link";

const STORIES = { link: linkStory, navigation: jamStory } as const;

/** Why the autonomy runs on board: two cards, one line each. */
export function Problem() {
  return (
    <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="problem">
      <div className="shell">
        <SectionHead
          id="problem"
          eyebrow="Why on-board"
          lines={["When the link is cut,", "the mind stays on board."]}
          twoTone
        />
        <ul className="grid gap-6 md:grid-cols-2">
          {problems.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 0.08}>
              <article className="flex h-full flex-col border border-line bg-ink">
                <div className="border-b border-line">
                  <StoryCanvas story={STORIES[p.id]} />
                </div>
                <div className="p-6 md:p-8">
                  <p className="eyebrow eyebrow-accent">{p.eyebrow}</p>
                  <h3 className="mt-4 text-[1.4rem] font-medium leading-tight tracking-tight md:text-[1.7rem]">
                    {p.title}
                  </h3>
                  <p className="mt-3 text-[1rem] leading-relaxed text-fog">{p.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
