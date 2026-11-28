import { Link } from "react-router-dom";
import { SectionHead } from "../components/PageHero";
import { Reveal } from "../components/Reveal";
import { PlaceholderScene } from "../components/PlaceholderScene";
import { ButtonLink } from "../components/Button";
import { newsItems } from "../content/pages";

export function NewsTeaser() {
  const items = newsItems.slice(0, 3);
  return (
    <section className="border-t border-line bg-coal py-28 md:py-44" aria-labelledby="news-teaser">
      <div className="shell">
        <SectionHead id="news-teaser" eyebrow="Newsroom" lines={["Latest from", "Nitimaan."]} />
        <ul className="grid gap-x-6 gap-y-14 md:grid-cols-3">
          {items.map((n, i) => (
            <Reveal as="li" key={n.slug} delay={i * 0.08}>
              <Link to="/newsroom" className="group block">
                <div className="ticks relative aspect-[16/10] overflow-hidden bg-ink">
                  <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-105">
                    <PlaceholderScene kind={n.scene} />
                  </div>
                  {n.placeholder && (
                    <span className="eyebrow absolute left-3 top-3 bg-ink/80 px-2 py-1 !text-[0.6rem]">Placeholder</span>
                  )}
                </div>
                <div className="eyebrow mt-5 flex justify-between">
                  <span>{n.category}</span>
                  <span>{n.date ?? "Date TBC"}</span>
                </div>
                <h3 className="mt-3 text-[1.4rem] font-medium leading-snug tracking-tight transition-colors group-hover:text-accent">
                  {n.title}
                </h3>
              </Link>
            </Reveal>
          ))}
        </ul>
        <Reveal className="mt-14">
          <ButtonLink to="/newsroom" variant="text">
            Visit the newsroom
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
