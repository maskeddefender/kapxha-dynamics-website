import type { CSSProperties } from "react";
import { MaskLines } from "../../components/Reveal";
import { ButtonLink } from "../../components/Button";
import { heroStory, platforms } from "../../content/site";

/** Position in the stagger order; see `.chapter .rise` in hero.css. */
const rise = (i: number) => ({ "--i": i }) as CSSProperties;

/** The text for one chapter of the hero. Only the first chapter carries the page's <h1>. */
export function HeroCopy({ i, onMount = false }: { i: number; onMount?: boolean }) {
  const s = heroStory[i];
  const Heading = i === 0 ? "h1" : "h2";
  return (
    <div className="hero-copy max-w-[46rem]">
      <p className="rise eyebrow eyebrow-accent mb-6 !text-bone/80 md:mb-8" style={rise(0)}>
        {s.eyebrow}
      </p>
      {/* the first headline masks in on load, so the heading itself carries its exit */}
      <Heading className={i === 0 ? "rise display-xl" : "display-hero"} style={i === 0 ? rise(1) : undefined}>
        {onMount ? (
          <MaskLines lines={[...s.lines]} onMount delay={0.25} />
        ) : (
          s.lines.map((l, n) => (
            <span key={l} className="rise block" style={rise(n + 1)}>
              {l}
            </span>
          ))
        )}
      </Heading>
      <p className="rise lead mt-6 !text-bone/80 md:mt-8" style={rise(3)}>
        {s.body}
      </p>
      {i === 0 && (
        <div className="rise mt-8 flex flex-wrap gap-3" style={rise(4)}>
          <ButtonLink to="/technology/arismono">Explore ARISMONO</ButtonLink>
          <ButtonLink to="/about" variant="outline">
            About us
          </ButtonLink>
        </div>
      )}
      {i === 2 && (
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Supported platforms">
          {platforms.map((p, n) => (
            <li key={p.code} className="rise eyebrow border border-line px-3 py-2 !text-bone" style={rise(4 + n)}>
              {p.code}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
