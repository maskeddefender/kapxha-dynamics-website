import { heroStory } from "../../content/site";
import { HeroCopy } from "./HeroCopy";
import { Washes } from "./Overlays";
import { Still, type StillShot } from "./Still";

const SHOTS: readonly StillShot[] = ["blueprint", "swarm", "platforms"];

/** The no-3D version: the same three chapters, stacked over pre-rendered frames. */
export function StillHero() {
  return (
    <>
      {heroStory.map((s, i) => (
        <div
          key={s.eyebrow}
          className={`relative flex flex-col justify-end overflow-hidden ${i === 0 ? "min-h-[100svh]" : "min-h-[80svh] border-t border-line"}`}
        >
          <div className="dotgrid absolute inset-0" />
          <div className="still-art">
            <Still shot={SHOTS[i]} />
          </div>
          <div className="still-washes">
            <Washes />
          </div>
          <div className="still-copy shell relative w-full pb-16 pt-32 md:pb-24">
            <HeroCopy i={i} />
          </div>
        </div>
      ))}
    </>
  );
}
