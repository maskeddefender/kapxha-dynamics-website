import { useParams } from "react-router-dom";
import { PageHero } from "../components/PageHero";
import { SectionHead } from "../components/SectionHead";
import { Reveal } from "../components/Reveal";
import { SystemCard } from "../components/SystemCard";
import { PrevNext } from "../components/PrevNext";
import { CtaBand } from "../sections/CtaBand";
import { StoryCanvas } from "../components/StoryCanvas";
import { systemStory } from "../scenes/stories/systems";
import { NotFound } from "./NotFound";
import { usePageMeta } from "../hooks/usePageMeta";
import { splitTitle } from "../lib/text";
import { HoloCanvas } from "../components/HoloCanvas";
import { systemScenes } from "../scenes/holo";
import { technology } from "../content/site";

export function TechnologyDetail() {
  const { id } = useParams();
  const i = technology.findIndex((t) => t.id === id);
  const t = technology[i];
  usePageMeta(
    t ? `${t.title} — Technology — Kapxha Dynamics` : "Page not found — Kapxha Dynamics",
    t ? t.body : "The page you were looking for could not be found.",
  );
  if (!t) return <NotFound />;

  const prev = technology[i - 1];
  const next = technology[i + 1];
  const others = technology.filter((o) => o.id !== t.id);
  const story = systemStory(t);

  return (
    <>
      <PageHero
        eyebrow={t.kicker}
        lines={splitTitle(t.title)}
        visual={<HoloCanvas key={t.id} scene={systemScenes[t.media]} hint />}
        crumbs={[{ label: "Technology", to: "/technology" }, { label: t.title }]}
        lead={t.tagline}
        size="lg"
      />

      <section className="bg-ink py-24 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Overview</p>
          </Reveal>
          <div className="md:col-span-8">
            <Reveal delay={0.1}>
              <p className="display-md !font-normal text-bone/95">{t.overview[0]}</p>
            </Reveal>
            {t.overview.slice(1).map((p) => (
              <Reveal key={p} delay={0.15} className="mt-8">
                <p className="lead">{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 text-bone md:py-36" aria-labelledby="how">
        <div className="shell">
          <SectionHead id="how" eyebrow="How it works" lines={["Step", "by step."]} twoTone />
          <Reveal>
            <div className="border border-line bg-ink">
              <StoryCanvas key={t.id} story={story} />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="capabilities">
        <div className="shell">
          <SectionHead id="capabilities" eyebrow="Capabilities" lines={["What it", "brings."]} />
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {t.capabilities.map((c, n) => (
              <Reveal as="li" key={c} delay={n * 0.07} className="bg-coal">
                <div className="spotlight flex h-full min-h-[13rem] flex-col justify-between gap-10 p-6 md:p-8">
                  <span className="font-mono text-sm text-accent">{String.fromCharCode(65 + n)}</span>
                  <h3 className="text-[1.35rem] font-medium leading-snug tracking-tight">{c}</h3>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="others">
        <div className="shell">
          <SectionHead id="others" eyebrow="Also in the range" lines={["Other", "systems."]} />
          <ul className="grid gap-6 md:grid-cols-3">
            {others.map((s, n) => (
              <Reveal as="li" key={s.id} delay={n * 0.08}>
                <SystemCard system={s} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <PrevNext
        kind="system"
        prev={prev ? { to: `/technology/${prev.id}`, label: prev.title } : null}
        next={next ? { to: `/technology/${next.id}`, label: next.title } : null}
      />

      <CtaBand
        eyebrow="Talk to us"
        lines={["Want to know", "more?"]}
        body="Tell us about your requirement and we will say how we would approach it."
        cta="Contact Us"
        to="/contact"
      />
    </>
  );
}
