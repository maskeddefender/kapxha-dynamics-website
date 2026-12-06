import { ButtonLink } from "../components/Button";
import { FeedOverlay } from "../components/FeedOverlay";
import { LoopVideo } from "../components/LoopVideo";
import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { StoryCanvas } from "../components/StoryCanvas";
import { media, type MissionClip } from "../content/media";
import { technology } from "../content/site";
import { systemStory } from "../scenes/stories/systems";

const footage: Partial<Record<string, MissionClip>> = media.missions;

/** The three missions: each a clip (or its drawing), a headline, one line and any confirmed numbers. */
export function Missions() {
  return (
    <section id="missions" className="scroll-mt-16 bg-ink py-24 md:py-36" aria-labelledby="missions-h">
      <div className="shell">
        <SectionHead
          id="missions-h"
          eyebrow="What we have built"
          lines={["Three missions.", "One approach."]}
          twoTone
          lead="Camera-guided strike and intercept, ground autonomy, and swarm."
        />
        <ul className="grid gap-6 lg:grid-cols-3">
          {technology.map((t, i) => {
            const clip = footage[t.id];
            return (
              <Reveal as="li" key={t.id} delay={i * 0.08}>
                <article className="spotlight flex h-full flex-col border border-line bg-coal">
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-line bg-black">
                    {clip ? (
                      <>
                        <LoopVideo
                          src={clip.video.mp4}
                          poster={clip.image}
                          label={clip.alt}
                          className="scale-[1.025]"
                          control="bottom-6 right-6"
                        />
                        <FeedOverlay feed={clip.feed} />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-ink">
                        <StoryCanvas story={systemStory(t)} compact />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-8">
                    <p className="eyebrow eyebrow-accent">
                      {t.index} · {t.kicker}
                    </p>
                    <h3 className="mt-5 text-[1.6rem] font-medium leading-tight tracking-tight md:text-[1.9rem]">
                      {t.tagline}
                    </h3>
                    <p className="mt-3 text-[1rem] leading-relaxed text-fog">{t.body}</p>
                    {t.figures.length > 0 && (
                      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
                        {t.figures.map((f) => (
                          <div key={f.label}>
                            <dd className="text-[1.3rem] font-medium tracking-tight">{f.value}</dd>
                            <dt className="eyebrow mt-1 !text-[0.6rem]">{f.label}</dt>
                          </div>
                        ))}
                      </dl>
                    )}
                    <p className="eyebrow mt-6 !text-[0.62rem]">{clip ? clip.caption : "Drawing of the system"}</p>
                    <div className="mt-auto pt-6">
                      <ButtonLink to={`/technology/${t.id}`} variant="text">
                        {t.title}
                      </ButtonLink>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
