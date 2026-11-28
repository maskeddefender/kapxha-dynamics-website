import { Link } from "react-router-dom";
import { Media } from "./Media";
import type { MediaSlot } from "../content/media";

type Slot = Omit<MediaSlot, "video"> & { video?: MediaSlot["video"] };

/** Image-first link card with blueprint corner ticks on hover. */
export function SceneCard({
  to,
  index,
  title,
  body,
  slot,
  tag,
  aspect = "aspect-[4/3]",
}: {
  to: string;
  index?: string;
  title: string;
  body: string;
  slot: Slot;
  tag?: string;
  aspect?: string;
}) {
  return (
    <Link to={to} className="group block">
      <div className={`ticks relative overflow-hidden bg-ink ${aspect}`}>
        <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-105">
          <Media slot={slot} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        {tag && (
          <span className="eyebrow absolute left-3 top-3 bg-ink/80 px-2 py-1 !text-[0.6rem]">{tag}</span>
        )}
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="text-[1.45rem] font-medium leading-snug tracking-tight transition-colors duration-300 group-hover:text-accent md:text-[1.6rem]">
          {title}
        </h3>
        {index && <span className="eyebrow shrink-0">{index}</span>}
      </div>
      <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-fog">{body}</p>
      <span className="eyebrow mt-5 inline-flex items-center gap-2 !text-bone transition-colors group-hover:!text-accent">
        Explore
        <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
          →
        </span>
      </span>
    </Link>
  );
}
