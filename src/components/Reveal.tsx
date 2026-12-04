import { m, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT } from "../lib/motion";

/** Scroll-triggered fade/translate reveal. Respects reduced motion. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "article" | "p" | "span";
}) {
  const reduce = useReducedMotion();
  const Tag = m[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y: y * 1.5, scale: 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1.05, delay, ease: EASE_OUT }}
    >
      {children}
    </Tag>
  );
}

/** Headline revealed line-by-line from a mask. The observed element is the (unclipped) wrapper. */
export function MaskLines({
  lines,
  className = "",
  delay = 0,
  onMount = false,
  quietAfterFirst = false,
}: {
  lines: string[];
  className?: string;
  delay?: number;
  /** animate on mount (hero) instead of on scroll */
  onMount?: boolean;
  /** two-tone headline: lines after the first use the muted ink */
  quietAfterFirst?: boolean;
}) {
  const reduce = useReducedMotion();
  const wrapper = {
    hidden: {},
    show: {},
  };
  const line = {
    hidden: { y: "108%" },
    show: (i: number) => ({ y: 0, transition: { duration: 1.1, delay: delay + i * 0.09, ease: EASE_OUT } }),
  };
  return (
    <m.span
      className={`block ${className}`}
      variants={wrapper}
      initial={reduce ? "show" : "hidden"}
      {...(onMount
        ? { animate: "show" }
        : { whileInView: "show", viewport: { once: true, margin: "0px 0px -10% 0px" } })}
    >
      {lines.map((text, i) => (
        <span key={text} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <m.span className={quietAfterFirst && i > 0 ? "block text-ash" : "block"} variants={line} custom={i}>
            {text}
          </m.span>
        </span>
      ))}
    </m.span>
  );
}
