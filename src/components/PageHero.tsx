import { useRef, type ReactNode } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { LoopVideo } from "./LoopVideo";
import { Media } from "./Media";
import { MaskLines, Reveal } from "./Reveal";
import type { MediaSlot } from "../content/media";

/**
 * Shared page hero: masked headline with optional lead and actions, over either a media backdrop
 * (`slot`) or an interactive `visual` that sits beside the words (above them on small screens).
 */
export function PageHero({
  eyebrow,
  lines,
  slot,
  visual,
  crumbs,
  lead,
  children,
  size = "xl",
}: {
  eyebrow: string;
  lines: string[];
  slot?: MediaSlot;
  visual?: ReactNode;
  crumbs?: Crumb[];
  lead?: string;
  children?: ReactNode;
  size?: "xl" | "lg";
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "22%"]);
  const zoom = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.14]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -70]);
  const fade = useTransform(scrollYProgress, [0.25, 0.85], [1, reduce ? 1 : 0]);

  return (
    <section
      ref={ref}
      className={`relative isolate flex overflow-hidden ${
        visual ? "flex-col justify-end lg:min-h-[88svh]" : "min-h-[74svh] items-end"
      }`}
    >
      {slot &&
        (slot.video?.mp4 ? (
          // footage sits directly in the section, so its pause button isn't buried under the headline
          <LoopVideo
            src={slot.video.mp4}
            poster={slot.image ?? undefined}
            label={slot.alt}
            className={`-z-20 ${slot.focus ?? "object-[78%_center] md:object-center"}`}
            control="right-4 top-24 md:right-6"
          />
        ) : (
          <m.div className="absolute inset-0 -z-20" style={{ y: drift, scale: zoom }}>
            <Media slot={slot} eager />
          </m.div>
        ))}
      <div className="dotgrid pointer-events-none absolute inset-0 -z-10 opacity-60" />
      {slot && (
        <div
          className={`pointer-events-none absolute inset-0 -z-10 ${slot.video ? "footage-veil" : "bg-gradient-to-t from-ink via-ink/55 to-transparent"}`}
        />
      )}
      {visual && (
        <div className="relative mt-16 h-[21rem] w-full sm:h-[28rem] lg:absolute lg:bottom-0 lg:right-0 lg:top-16 lg:mt-0 lg:h-auto lg:w-[58%]">
          {visual}
        </div>
      )}
      <m.div
        className={`shell w-full pb-14 md:pb-24 ${visual ? "pt-8 lg:pointer-events-none lg:pt-40" : "pt-40"}`}
        style={{ y: lift, opacity: fade }}
      >
        <div className={visual ? "lg:pointer-events-auto lg:w-[44%]" : undefined}>
          {crumbs && <Breadcrumbs items={crumbs} />}
          <p className="eyebrow eyebrow-accent mb-7 !text-bone/80">{eyebrow}</p>
          <h1 className={size === "xl" ? "display-xl max-w-[14ch]" : "display-lg max-w-[18ch]"}>
            <MaskLines lines={lines} onMount delay={0.2} />
          </h1>
          {(lead || children) && (
            <Reveal
              delay={0.5}
              className={`mt-10 flex flex-col gap-8 ${visual ? "items-start" : "md:flex-row md:items-end md:justify-between"}`}
            >
              {lead && <p className="lead !text-bone/80">{lead}</p>}
              {children && <div className="flex flex-wrap gap-3">{children}</div>}
            </Reveal>
          )}
        </div>
      </m.div>
    </section>
  );
}
