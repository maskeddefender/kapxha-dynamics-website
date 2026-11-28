import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Media } from "./Media";
import { MaskLines, Reveal } from "./Reveal";
import type { MediaSlot } from "../content/media";

type Slot = Omit<MediaSlot, "video"> & { video?: MediaSlot["video"] };
export type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="eyebrow flex flex-wrap items-center gap-x-2 !text-bone/70">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {c.to ? (
              <Link to={c.to} className="inline-flex min-h-11 items-center transition-colors hover:text-accent">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="inline-flex min-h-11 items-center !text-bone">
                {c.label}
              </span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Shared page hero: media backdrop, masked headline, optional lead + actions. */
export function PageHero({
  eyebrow,
  lines,
  slot,
  crumbs,
  lead,
  children,
  size = "xl",
  tall = false,
}: {
  eyebrow: string;
  lines: string[];
  slot: Slot;
  crumbs?: Crumb[];
  lead?: string;
  children?: ReactNode;
  size?: "xl" | "lg";
  tall?: boolean;
}) {
  return (
    <section className={`relative isolate flex items-end overflow-hidden ${tall ? "min-h-[88svh]" : "min-h-[74svh]"}`}>
      <div className="absolute inset-0 -z-20">
        <Media slot={slot} eager />
      </div>
      <div className="dotgrid absolute inset-0 -z-10 opacity-60" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/55 to-transparent" />
      <div className="shell w-full pb-14 pt-40 md:pb-24">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <p className="eyebrow eyebrow-accent mb-7 !text-bone/80">{eyebrow}</p>
        <h1 className={size === "xl" ? "display-xl max-w-[14ch]" : "display-lg max-w-[18ch]"}>
          <MaskLines lines={lines} onMount delay={0.2} />
        </h1>
        {(lead || children) && (
          <Reveal delay={0.5} className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            {lead && <p className="lead !text-bone/80">{lead}</p>}
            {children && <div className="flex flex-wrap gap-3">{children}</div>}
          </Reveal>
        )}
      </div>
    </section>
  );
}

/** Standard section header: numbered eyebrow, masked title, optional lead. */
export function SectionHead({
  eyebrow,
  lines,
  lead,
  id,
}: {
  eyebrow: string;
  lines: string[];
  lead?: string;
  id?: string;
}) {
  return (
    <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12">
      <div className="md:col-span-7">
        <Reveal>
          <p className="eyebrow eyebrow-accent mb-8">{eyebrow}</p>
        </Reveal>
        <h2 id={id} className="display-lg">
          <MaskLines lines={lines} />
        </h2>
      </div>
      {lead && (
        <Reveal className="md:col-span-4 md:col-start-9 md:self-end" delay={0.1}>
          <p className="lead">{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
