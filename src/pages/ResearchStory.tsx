import { useParams } from "react-router-dom";
import { PageHero } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { PrevNext } from "../components/PrevNext";
import { CtaBand } from "../sections/CtaBand";
import { NotFound } from "./NotFound";
import { usePageMeta } from "../hooks/usePageMeta";
import { splitTitle } from "../lib/text";
import { stories } from "../content/site";

export function ResearchStory() {
  const { slug } = useParams();
  const i = stories.findIndex((s) => s.slug === slug);
  const s = stories[i];
  usePageMeta(
    s ? `${s.title} — Research — Nitimaan` : "Page not found — Nitimaan",
    s ? s.excerpt : "The page you were looking for could not be found.",
  );
  if (!s) return <NotFound />;

  const prev = stories[i - 1];
  const next = stories[i + 1];

  return (
    <>
      <PageHero
        eyebrow={`${s.category} · ${s.date ?? "Date TBC"}`}
        lines={splitTitle(s.title, 16)}
        slot={{ alt: s.title, scene: s.scene }}
        crumbs={[{ label: "Research", to: "/research" }, { label: "Stories" }]}
        size="lg"
      />

      <article className="bg-ink py-24 md:py-36">
        <div className="shell grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <p className="eyebrow">{s.category}</p>
          </Reveal>
          <div className="md:col-span-7">
            <Reveal delay={0.1}>
              <p className="display-md !font-normal text-bone/95">{s.excerpt}</p>
            </Reveal>
            {s.placeholder ? (
              <Reveal delay={0.15} className="mt-12">
                <p className="border border-line p-6 text-[0.97rem] leading-relaxed text-fog">
                  This is a placeholder story. Write the full article in <code className="font-mono">src/content/site.ts</code>{" "}
                  by adding a <code className="font-mono">body</code> array of paragraphs and removing{" "}
                  <code className="font-mono">placeholder</code>.
                </p>
              </Reveal>
            ) : (
              s.body?.map((p) => (
                <Reveal key={p} className="mt-8">
                  <p className="text-[1.1rem] leading-[1.75] text-fog">{p}</p>
                </Reveal>
              ))
            )}
          </div>
        </div>
      </article>

      <PrevNext
        kind="story"
        prev={prev ? { to: `/research/${prev.slug}`, label: prev.title } : null}
        next={next ? { to: `/research/${next.slug}`, label: next.title } : null}
      />

      <CtaBand
        eyebrow="Work with us"
        lines={["Help us push", "flight forward."]}
        body="If these are the problems you want to spend your career on, we would like to hear from you."
        cta="Join Us"
      />
    </>
  );
}
