import { FeedOverlay } from "../components/FeedOverlay";
import { LoopVideo } from "../components/LoopVideo";
import { MaskLines, Reveal } from "../components/Reveal";
import { media } from "../content/media";

/** Real flight footage: the evidence behind the drawings. */
export function Footage() {
  const { lead, clips, processing } = media.field;
  return (
    <section className="border-t border-line bg-ink text-bone" aria-labelledby="field">
      {/* the formation flight fills the band behind its headline, framed as a camera feed */}
      <div data-theme="dark" className="relative isolate flex min-h-[90svh] items-end overflow-hidden bg-ink text-bone">
        <LoopVideo
          src={lead.video.mp4}
          poster={lead.image}
          label={lead.alt}
          className="-z-20 object-[78%_center] md:object-center"
          control="right-6 top-32 md:right-9 md:top-36"
        />
        <div className="footage-veil pointer-events-none absolute inset-0 -z-10" />
        <FeedOverlay feed={lead.feed} large />
        <div className="shell w-full pb-16 pt-40 md:pb-24">
          <Reveal>
            <p className="eyebrow eyebrow-accent mb-6 !text-bone">From simulation to field</p>
          </Reveal>
          <h2 id="field" className="display-lg">
            <MaskLines lines={["Built in code.", "Proven outside."]} />
          </h2>
          <Reveal delay={0.2} className="mt-8 max-w-xl">
            <p className="lead !text-bone">{lead.caption}</p>
          </Reveal>
        </div>
      </div>

      {/* what was done to the footage, said plainly */}
      <Reveal>
        <div className="shell flex flex-col gap-4 border-b border-line py-6 md:flex-row md:items-center md:justify-between">
          <p className="eyebrow !text-bone">Field footage · restored on device</p>
          <ul className="flex flex-wrap gap-2">
            {processing.map((step) => (
              <li key={step} className="eyebrow border border-line px-3 py-1.5 !text-[0.62rem] !text-fog">
                {step}
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      {/* the clip with more real detail gets more room */}
      <ul className="shell grid gap-6 py-16 md:py-24 lg:grid-cols-12">
        {clips.map((clip, i) => (
          <Reveal as="li" key={clip.id} delay={i * 0.1} className={i === 0 ? "lg:col-span-7" : "lg:col-span-5"}>
            <figure className="spotlight flex h-full flex-col border border-line bg-coal">
              <div
                className={`relative overflow-hidden bg-black ${i === 0 ? "aspect-[3/2]" : "aspect-[3/2] lg:aspect-auto lg:flex-1"}`}
              >
                {/* a slight zoom trims the black edge the analogue feed leaves at the sides */}
                <LoopVideo
                  src={clip.video.mp4}
                  poster={clip.image}
                  label={clip.alt}
                  className="scale-[1.025]"
                  control="bottom-6 right-6"
                />
                <FeedOverlay feed={clip.feed} />
              </div>
              <figcaption className="border-t border-line p-5 md:p-7">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="block text-[1.35rem] font-medium tracking-tight">{clip.title}</span>
                  <span className="eyebrow shrink-0 !text-[0.62rem] !text-accent">0{i + 2}</span>
                </span>
                <span className="mt-2 block text-[0.98rem] leading-relaxed text-fog">{clip.caption}</span>
                <span className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
                  {clip.notes.map((note) => (
                    <span key={note} className="eyebrow !text-[0.6rem]">
                      {note}
                    </span>
                  ))}
                </span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
