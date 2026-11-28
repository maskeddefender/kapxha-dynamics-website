import { Hero } from "../sections/Hero";
import { Problem } from "../sections/Problem";
import { Cognition } from "../sections/Cognition";
import { Systems } from "../sections/Systems";
import { Backers } from "../sections/Backers";
import { CtaBand } from "../sections/CtaBand";
import { Marquee } from "../components/Marquee";
import { usePageMeta } from "../hooks/usePageMeta";
import { cognitiveLayers, platforms, site } from "../content/site";

const ticker = [...cognitiveLayers.map((l) => l.title), ...platforms.map((p) => p.title)];

export function Home() {
  usePageMeta(`${site.name} — ${site.tagline}`, site.description);
  return (
    <>
      <Hero />
      <Marquee items={ticker} />
      <Problem />
      <Cognition />
      <Systems />
      <Backers />
      <CtaBand />
    </>
  );
}
