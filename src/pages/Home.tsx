import { Hero } from "../sections/hero/Hero";
import { ProofStrip } from "../sections/ProofStrip";
import { Missions } from "../sections/Missions";
import { Footage } from "../sections/Footage";
import { FieldLog } from "../sections/FieldLog";
import { Problem } from "../sections/Problem";
import { Roadmap } from "../sections/Roadmap";
import { Backers } from "../sections/Backers";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { site } from "../content/site";

// Lead with what was tested: the claim, the proof, the three missions, the footage, then what is next.
export function Home() {
  usePageMeta(`${site.name} — ${site.tagline}`, site.description);
  return (
    <>
      <Hero />
      <ProofStrip />
      <Missions />
      <Footage />
      <FieldLog />
      <Problem />
      <Roadmap />
      <Backers />
      <CtaBand />
    </>
  );
}
