import { useRef, useState, type RefObject } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { heroStory } from "../../content/site";
import { CHAPTER_CENTRES, chapterAt, driftAt } from "./chapters";
import { HeroCopy } from "./HeroCopy";
import { ChapterRail, Marks, ScrollCue, Washes } from "./Overlays";
import { useHeroScene } from "./useHeroScene";

/** The pinned, scroll-driven 3D version of the hero. */
export function StoryHero({ sectionRef, onFail }: { sectionRef: RefObject<HTMLElement | null>; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const drift = useRef<(HTMLDivElement | null)[]>([]);
  const meter = useRef<HTMLSpanElement>(null);
  const [stage, setStage] = useState(0);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const { scene, ready } = useHeroScene(host, scrollYProgress, onFail);

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    scene.current?.setProgress(progress);
    setStage(chapterAt(progress));
    // every bit of scrolling moves something: the copy drifts, the meter fills.
    // Written straight to the DOM so scrolling does not re-render React.
    CHAPTER_CENTRES.forEach((centre, i) => {
      const el = drift.current[i];
      if (el) el.style.translate = `0 ${driftAt(progress, centre)}px`;
    });
    if (meter.current) meter.current.style.scale = `1 ${progress}`;
  });

  const jumpTo = (chapter: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const top = section.offsetTop + (section.offsetHeight - window.innerHeight) * CHAPTER_CENTRES[chapter];
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <div
      className="hero-stage sticky top-0 h-[100svh] touch-pan-y overflow-hidden"
      data-stage={stage}
      data-hero-ready={ready}
    >
      <div className="dotgrid absolute inset-0" />
      <div
        ref={host}
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      <Washes />
      <Marks />
      {ready && (
        <p
          aria-hidden="true"
          className="drag-hint eyebrow pointer-events-none absolute right-6 top-24 z-10 flex items-center gap-2 md:right-10 md:top-28"
        >
          <span className="drag-hint-icon">⟲</span> Drag to rotate 360°
        </p>
      )}

      {heroStory.map((s, i) => (
        <div
          key={s.eyebrow}
          inert={stage !== i}
          data-hero-copy={i}
          data-state={stage === i ? "on" : i < stage ? "past" : "next"}
          className={`chapter absolute inset-x-0 bottom-0 ${stage === i ? "" : "pointer-events-none"}`}
        >
          <div className="shell pb-16 md:pb-24">
            <div
              ref={(el) => {
                drift.current[i] = el;
              }}
            >
              <HeroCopy i={i} onMount={i === 0} />
            </div>
          </div>
        </div>
      ))}

      <ChapterRail stage={stage} meterRef={meter} onSelect={jumpTo} />
      <ScrollCue visible={stage === 0} />
    </div>
  );
}
