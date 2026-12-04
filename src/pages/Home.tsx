import { Hero } from "../sections/hero/Hero";
import { Cognition } from "../sections/Cognition";
import { Systems } from "../sections/Systems";
import { Platform } from "../sections/Platform";
import { Problem } from "../sections/Problem";
import { Footage } from "../sections/Footage";
import { Applications } from "../sections/Applications";
import { Backers } from "../sections/Backers";
import { CtaBand } from "../sections/CtaBand";
import { Marquee } from "../components/Marquee";
import { usePageMeta } from "../hooks/usePageMeta";
import { cognitiveLayers, platforms, site } from "../content/site";

const ticker = [...cognitiveLayers.map((l) => l.title), ...platforms.map((p) => p.title)];

// Software first: the core, what is built on it, the vision, then the evidence.
export function Home() {
  usePageMeta(`${site.name} — ${site.tagline}`, site.description);
  return (
    <>
      <Hero />
      <Marquee items={ticker} />
      <Cognition />
      <Systems />
      <Platform />
      <Problem />
      <Footage />
      <Applications />
      <Backers />
      <CtaBand />
    </>
  );
}
