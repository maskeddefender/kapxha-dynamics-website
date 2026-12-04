import { m, useReducedMotion } from "motion/react";
import type { Ref } from "react";
import { BRAND_ART, MARK, TAGLINE, WORD, type Region } from "../lib/brandArt";

/**
 * The footer signature: the logo artwork used as a mask, so it takes the theme's colour. When `play`
 * turns on (`after` seconds later) the mark draws in, a scan line reveals the wordmark and the
 * tagline settles; then a sheen keeps passing through the letters.
 */
const pct = (fraction: number) => `${+(fraction * 100).toFixed(2)}%`;
const inset = ({ left, top, right, bottom }: Region) =>
  `inset(${pct(top)} ${pct(1 - right)} ${pct(1 - bottom)} ${pct(left)})`;
/** the region closed up against its left edge, ready to wipe open */
const closed = (region: Region) => inset({ ...region, right: region.left });

const EASE = [0.16, 1, 0.3, 1] as const;

export function BrandSignature({ play, after = 0, ref }: { play: boolean; after?: number; ref?: Ref<HTMLDivElement> }) {
  const reduce = useReducedMotion();
  const layer = "brand-mask absolute inset-0 block bg-bone";

  return (
    <m.div
      ref={ref}
      initial={reduce ? false : "hidden"}
      animate={play || reduce ? "shown" : "hidden"}
      role="img"
      aria-label="Kapxha Dynamics. Advancing Intelligence From the Skies, Above and Beyond."
      className="group relative mx-auto w-full max-w-[68rem]"
      style={{ aspectRatio: `${BRAND_ART.width} / ${BRAND_ART.height}` }}
    >
      {/* the mark draws in along its flight line, then drifts */}
      <m.span
        className="absolute inset-0 block"
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.6 + after }}
      >
        <m.span
          className={layer}
          variants={{
            hidden: { clipPath: closed(MARK) },
            shown: { clipPath: inset(MARK), transition: { duration: 1.2, ease: EASE, delay: after } },
          }}
          style={{ clipPath: inset(MARK) }}
        />
      </m.span>

      {/* the wordmark and its rule, revealed by a scan line */}
      <m.span
        className={layer}
        variants={{
          hidden: { clipPath: closed(WORD) },
          shown: { clipPath: inset(WORD), transition: { duration: 1.3, ease: EASE, delay: 0.3 + after } },
        }}
        style={{ clipPath: inset(WORD) }}
      />
      {!reduce && (
        <m.span
          aria-hidden="true"
          className="pointer-events-none absolute block w-0.5 bg-accent shadow-[0_0_18px_4px_rgb(var(--rgb-accent)/0.55)]"
          style={{ top: pct(WORD.top - 0.03), bottom: pct(1 - WORD.bottom - 0.03) }}
          variants={{
            hidden: { left: pct(WORD.left), opacity: 0 },
            shown: {
              left: [pct(WORD.left), "100%"],
              opacity: [0, 1, 1, 0],
              transition: {
                duration: 1.3,
                ease: EASE,
                delay: 0.3 + after,
                opacity: { duration: 1.3, times: [0, 0.1, 0.8, 1], delay: 0.3 + after },
              },
            },
          }}
        />
      )}

      {/* the tagline settles in last */}
      <m.span
        className={layer}
        variants={{
          hidden: { opacity: 0, y: 14, filter: "blur(8px)" },
          shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1, ease: EASE, delay: 1.1 + after } },
        }}
        style={{ clipPath: inset(TAGLINE) }}
      />

      {/* a light that keeps passing through the letters */}
      {!reduce && (
        <m.span
          aria-hidden="true"
          className="brand-mask brand-sheen pointer-events-none absolute inset-0 block"
          // the mark drifts, so the sheen keeps to the wordmark and tagline
          style={{ clipPath: inset({ ...WORD, bottom: 1, left: 0 }) }}
          variants={{
            hidden: { opacity: 0 },
            shown: { opacity: 1, transition: { delay: 2.2 + after, duration: 0.4 } },
          }}
        />
      )}
    </m.div>
  );
}
