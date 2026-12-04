import { Link } from "react-router-dom";
import { StoryCanvas } from "./StoryCanvas";
import { systemStory } from "../scenes/stories/systems";
import type { System } from "../content/site";

/** The four corner marks of a viewfinder. */
const CORNERS = [
  "left-2 top-2 border-l border-t",
  "right-2 top-2 border-r border-t",
  "bottom-2 left-2 border-b border-l",
  "bottom-2 right-2 border-b border-r",
];

/**
 * A system card: its live drawing in a viewfinder, what it is, and its capabilities, which light up
 * in step with the drawing. StoryCanvas drives the data-step, data-step-bar and data-clock marks.
 */
export function SystemCard({ system, dense = false }: { system: System; dense?: boolean }) {
  return (
    <Link
      to={`/technology/${system.id}`}
      className="spotlight lift group flex h-full flex-col border border-line bg-coal transition-colors hover:border-accent/60"
    >
      <span className="relative block aspect-[4/3] overflow-hidden border-b border-line bg-ink">
        <StoryCanvas story={systemStory(system)} compact />

        {/* viewfinder overlay */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 block font-mono text-bone">
          {CORNERS.map((corner) => (
            <span
              key={corner}
              className={`absolute size-4 border-accent/80 transition-all duration-500 group-hover:size-6 ${corner}`}
            />
          ))}
          <span className="absolute left-4 top-3.5 flex items-center gap-1.5 text-[0.6rem] tracking-[0.14em]">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
            </span>
            LIVE · {system.index}
          </span>
          <span data-clock className="absolute right-4 top-3.5 text-[0.6rem] tracking-[0.14em] opacity-70">
            T+00.0
          </span>
          {/* one segment per capability, filling as the drawing moves through them */}
          <span className="absolute inset-x-4 bottom-3.5 grid grid-cols-4 gap-1">
            {system.capabilities.map((capability, i) => (
              <span key={capability} className="block h-0.5 bg-bone/20">
                <span data-step-bar={i} className="block h-full origin-left scale-x-0 bg-accent" />
              </span>
            ))}
          </span>
        </span>
      </span>

      <span className={`flex flex-1 flex-col ${dense ? "p-5" : "p-5 md:p-6"}`}>
        <span className="mb-4 flex items-center justify-between gap-3">
          <span className="eyebrow border border-accent/60 px-2 py-1 !text-[0.62rem] !text-accent">
            {system.kicker}
          </span>
          <span className="eyebrow !text-[0.62rem]">{system.index}</span>
        </span>
        <span
          className={`block font-medium leading-snug tracking-tight transition-colors group-hover:text-accent ${
            dense ? "text-[1.3rem]" : "text-[1.4rem]"
          }`}
        >
          {system.title}
        </span>
        <span className="mt-2 block text-[0.93rem] leading-relaxed text-fog">{system.body}</span>
        <span className="mt-5 block border-t border-line">
          {system.capabilities.map((capability, i) => (
            <span
              key={capability}
              data-step={i}
              className="group/step relative flex items-baseline gap-3 overflow-hidden border-b border-line py-2 pl-2 text-[0.86rem] text-fog transition-colors duration-300 data-active:text-bone"
            >
              {/* the row's own highlight, sliding in while the drawing is on this capability */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-accent transition-transform duration-300 group-data-active/step:scale-y-100"
              />
              <span className="font-mono text-[0.7rem] text-accent">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1">{capability}</span>
              <span
                aria-hidden="true"
                className="font-mono text-[0.6rem] tracking-[0.14em] text-accent opacity-0 transition-opacity duration-300 group-data-active/step:opacity-100"
              >
                ●
              </span>
            </span>
          ))}
        </span>
        <span className="eyebrow mt-auto flex items-center gap-3 pt-6 !text-bone group-hover:!text-accent">
          Explore
          <span
            aria-hidden="true"
            className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2"
          >
            →
          </span>
        </span>
      </span>
    </Link>
  );
}
