import { useRef, useState } from "react";
import { pickHeroMode, type HeroMode } from "./mode";
import { StillHero } from "./StillHero";
import { StoryHero } from "./StoryHero";

/** Home hero: a scroll-driven 3D story, or stills where 3D is unwanted or unavailable. */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<HeroMode>(pickHeroMode);
  return (
    <section ref={ref} data-hero={mode} className={`relative bg-ink ${mode === "3d" ? "h-[320svh]" : ""}`}>
      {mode === "3d" ? <StoryHero sectionRef={ref} onFail={() => setMode("still")} /> : <StillHero />}
    </section>
  );
}
