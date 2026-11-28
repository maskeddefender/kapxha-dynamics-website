import { Hero } from "../sections/Hero";
import { About } from "../sections/About";
import { Technology } from "../sections/Technology";
import { Engineering } from "../sections/Engineering";
import { Applications } from "../sections/Applications";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { site } from "../content/site";

export function Home() {
  usePageMeta(`${site.name} — ${site.tagline}`, site.description);
  return (
    <>
      <Hero />
      <About />
      <Technology />
      <Engineering />
      <Applications />
      <CtaBand />
    </>
  );
}
