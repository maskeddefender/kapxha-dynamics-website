import { useMemo, useState } from "react";
import { PageHero } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { PlaceholderScene } from "../components/PlaceholderScene";
import { ButtonLink } from "../components/Button";
import { usePageMeta } from "../hooks/usePageMeta";
import { media } from "../content/media";
import { newsCategories, newsItems, type NewsItem } from "../content/pages";
import { site } from "../content/site";

function Row({ n }: { n: NewsItem }) {
  const inner = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden bg-ink md:col-span-4">
        <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-105">
          <PlaceholderScene kind={n.scene} />
        </div>
        {n.placeholder && (
          <span className="eyebrow absolute left-3 top-3 bg-ink/80 px-2 py-1 !text-[0.6rem]">Placeholder</span>
        )}
      </div>
      <div className="md:col-span-8 md:py-2">
        <div className="eyebrow flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="border border-line px-2 py-0.5 !text-[0.62rem]">{n.category}</span>
          <span>{n.date ?? "Date TBC"}</span>
          {n.source && <span>· {n.source}</span>}
        </div>
        <h3 className="mt-4 text-[1.5rem] font-medium leading-snug tracking-tight transition-colors duration-300 group-hover:text-accent md:text-[1.9rem]">
          {n.title}
        </h3>
        <p className="mt-3 max-w-xl text-[0.97rem] leading-relaxed text-fog">{n.excerpt}</p>
      </div>
    </>
  );
  const cls = "group grid gap-5 border-b border-line py-8 md:grid-cols-12 md:gap-8 md:py-10";
  return n.href ? (
    <a href={n.href} target="_blank" rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <article className={cls}>{inner}</article>
  );
}

export function Newsroom() {
  usePageMeta(
    "Newsroom — Nitimaan",
    "Company announcements, product updates, engineering notes and press coverage from Nitimaan.",
  );
  const [cat, setCat] = useState<(typeof newsCategories)[number]>("All");
  const items = useMemo(() => newsItems.filter((n) => cat === "All" || n.category === cat), [cat]);
  const mail = `mailto:${site.contact.pressEmail}?subject=${encodeURIComponent("Press kit request")}`;

  return (
    <>
      <PageHero
        eyebrow="Newsroom"
        lines={["News &", "updates."]}
        slot={media.newsroom.hero}
        lead="Announcements, product updates, engineering notes and coverage."
      />

      <section className="bg-ink py-20 md:py-32" aria-labelledby="latest">
        <div className="shell">
          <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
            <h2 id="latest" className="display-md">
              Latest
            </h2>
            <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
              {newsCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cat === c}
                  onClick={() => setCat(c)}
                  className={`eyebrow min-h-11 border px-4 transition-colors duration-300 ${
                    cat === c
                      ? "border-bone bg-bone !text-ink"
                      : "border-line hover:border-bone/60 hover:!text-bone"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="rule" aria-live="polite">
            {items.length > 0 ? (
              items.map((n, i) => (
                <Reveal key={n.slug} delay={i * 0.05}>
                  <Row n={n} />
                </Reveal>
              ))
            ) : (
              <p className="border-b border-line py-14 text-fog">Nothing in this category yet.</p>
            )}
          </div>
          <p className="eyebrow mt-8">Add entries in src/content/pages.ts → newsItems</p>
        </div>
      </section>

      <section className="border-t border-line bg-coal py-24 md:py-36" aria-labelledby="press">
        <div className="shell grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="eyebrow eyebrow-accent mb-8">Media</p>
            <h2 id="press" className="display-md max-w-[16ch]">
              Press kit and media enquiries.
            </h2>
          </div>
          <div className="md:col-span-5 md:col-start-8">
            <p className="lead">
              Logos, brand guidelines, approved imagery and a company boilerplate are available on request. Journalists
              can write to us directly.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink to={mail}>Request press kit</ButtonLink>
              <ButtonLink to="/contact" variant="outline">
                Contact
              </ButtonLink>
            </div>
            <p className="eyebrow mt-6">{site.contact.pressEmail}</p>
          </div>
        </div>
      </section>
    </>
  );
}
