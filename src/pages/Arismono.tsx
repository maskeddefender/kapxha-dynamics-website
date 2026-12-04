import { PageHero } from "../components/PageHero";
import { SectionHead } from "../components/SectionHead";
import { Reveal } from "../components/Reveal";
import { SystemCard } from "../components/SystemCard";
import { HoloCanvas } from "../components/HoloCanvas";
import { StoryCanvas } from "../components/StoryCanvas";
import { bodyScenes, coreScene } from "../scenes/holo";
import { decoupleStory } from "../scenes/stories/decouple";
import { ButtonLink } from "../components/Button";
import { Cognition } from "../sections/Cognition";
import { CtaBand } from "../sections/CtaBand";
import { usePageMeta } from "../hooks/usePageMeta";
import { platforms, product, technology } from "../content/site";

export function Arismono() {
  usePageMeta(
    "ARISMONO — Technology — Kapxha Dynamics",
    "ARISMONO, a hardware-agnostic cognitive layer for autonomous systems, and four portable systems built on it.",
  );
  return (
    <>
      <PageHero
        eyebrow="ARISMONO"
        crumbs={[{ label: "Technology", to: "/technology" }, { label: "ARISMONO" }]}
        lines={["A mind for", "the machine."]}
        visual={<HoloCanvas scene={coreScene} hint />}
        size="lg"
        lead={`${product.name} is a software-first cognitive core that installs onto existing hardware and runs on the platform itself.`}
      >
        <ButtonLink to="#systems" variant="outline">
          See the four systems
        </ButtonLink>
      </PageHero>

      <section className="bg-ink py-24 md:py-40">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">Our approach</p>
          </Reveal>
          <div className="md:col-span-8">
            <Reveal delay={0.1}>
              <p className="display-md !font-normal text-bone/95">
                Others construct customised hardware. We build virtually trained minds, and decouple hardware from
                autonomy.
              </p>
            </Reveal>
            <Reveal delay={0.16} className="mt-8">
              <p className="lead">{product.body}</p>
            </Reveal>
          </div>
          <Reveal className="mt-6 border border-line md:col-span-12 md:mt-10">
            <StoryCanvas story={decoupleStory} />
          </Reveal>
        </div>
      </section>

      <Cognition link={false} />

      <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="platforms">
        <div className="shell">
          <SectionHead id="platforms" eyebrow="Platform agnostic" lines={["One core.", "Any body."]} />
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {platforms.map((p, i) => (
              <Reveal as="li" key={p.code} delay={i * 0.07} className="bg-ink">
                <div className="spotlight flex h-full flex-col">
                  <div className="relative aspect-[4/3]">
                    <HoloCanvas scene={bodyScenes[p.code]} />
                  </div>
                  <div className="flex flex-col gap-2 border-t border-line p-6">
                    <span className="text-[2rem] font-medium tracking-tight">{p.code}</span>
                    <span className="text-[0.97rem] text-fog">{p.title}</span>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section
        id="systems"
        className="scroll-mt-16 border-t border-line bg-coal py-24 md:py-36"
        aria-labelledby="systems-h"
      >
        <div className="shell">
          <SectionHead id="systems-h" eyebrow="Systems" lines={["Four portable", "systems."]} />
          <ul className="grid gap-6 md:grid-cols-2">
            {technology.map((t, i) => (
              <Reveal as="li" key={t.id} delay={(i % 2) * 0.1}>
                <SystemCard system={t} />
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        eyebrow="Talk to us"
        lines={["Have a platform", "that needs a mind?"]}
        body="Tell us about your hardware and your mission. We will tell you how we would approach it."
        cta="Contact Us"
        to="/contact"
      />
    </>
  );
}
