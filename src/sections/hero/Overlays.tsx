import type { RefObject } from "react";
import { heroStory } from "../../content/site";

/** Legibility washes that follow the theme. */
export const Washes = () => (
  <>
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/55 via-35% to-transparent to-65% lg:from-ink/60 lg:via-transparent lg:via-20% lg:to-30%" />
    <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink/90 via-ink/40 via-40% to-transparent to-60% lg:block" />
  </>
);

/** Blueprint registration marks, after the company's own artwork. */
export const Marks = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-4 bottom-4 top-[5.5rem] md:inset-x-6 md:bottom-6"
  >
    {["left-0 top-0", "right-0 top-0", "left-0 bottom-0", "right-0 bottom-0"].map((p) => (
      <span key={p} className={`crosshair absolute ${p}`} />
    ))}
  </div>
);

type RailProps = {
  stage: number;
  /** the vertical progress line, filled directly from the scroll handler */
  meterRef: RefObject<HTMLSpanElement | null>;
  onSelect: (chapter: number) => void;
};

/** Chapter markers down the right edge; each jumps to its chapter. */
export function ChapterRail({ stage, meterRef, onSelect }: RailProps) {
  return (
    <div
      role="group"
      aria-label="Hero chapters"
      className="absolute right-1 top-1/2 flex -translate-y-1/2 flex-col md:right-5"
    >
      <span aria-hidden="true" className="absolute inset-y-1 -right-0 w-px bg-line">
        <span ref={meterRef} className="block h-full origin-top bg-accent" style={{ scale: "1 0" }} />
      </span>
      {heroStory.map((s, i) => (
        <button
          key={s.eyebrow}
          type="button"
          aria-current={stage === i ? "step" : undefined}
          aria-label={`Chapter ${i + 1}: ${s.eyebrow}`}
          onClick={() => onSelect(i)}
          className="group flex h-11 w-9 items-center justify-center"
        >
          <span
            className={`block w-0.5 transition-all duration-500 ${
              stage === i ? "h-8 bg-accent" : "h-3 bg-bone/30 group-hover:h-6 group-hover:bg-bone"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export function ScrollCue({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-500 md:flex ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="eyebrow !text-[0.6rem]">Scroll</span>
      <span className="relative block h-8 w-px overflow-hidden bg-bone/20">
        <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-accent" />
      </span>
    </div>
  );
}
