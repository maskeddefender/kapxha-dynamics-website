import { Hero } from "../sections/Hero";
import { About } from "../sections/About";
import { Technology } from "../sections/Technology";
import { HomeSystem } from "../sections/HomeSystem";
import { Engineering } from "../sections/Engineering";
import { Applications } from "../sections/Applications";
import { Approach } from "../sections/Approach";
import { ResearchTeaser } from "../sections/ResearchTeaser";
import { NewsTeaser } from "../sections/NewsTeaser";
import { CtaBand } from "../sections/CtaBand";
import { Marquee } from "../components/Marquee";
import { usePageMeta } from "../hooks/usePageMeta";
import { site, technology } from "../content/site";

const ticker = [...technology.map((t) => t.title), "Perception", "Planning", "State estimation", "Embedded systems", "Field testing"];

export function Home() {
  usePageMeta(`${site.name} — ${site.tagline}`, site.description);
  return (
    <>
      <Hero />
      <Marquee items={ticker} />
      <About />
      <Technology />
      <HomeSystem />
      <Engineering />
      <Applications />
      <Approach />
      <ResearchTeaser />
      <NewsTeaser />
      <CtaBand />
    </>
  );
}
