import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { ButtonLink } from "../components/Button";
import { media } from "../content/media";

export function CtaBand({
  eyebrow = "Join Kapxha Dynamics",
  lines = ["Build What", "Comes Next."],
  body = "We are looking for engineers, researchers and designers who want to give machines a mind of their own.",
  cta = "Explore Careers",
  to = "/join-us",
}: {
  eyebrow?: string;
  lines?: string[];
  body?: string;
  cta?: string;
  to?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-12%", "12%"]);

  return (
    <section ref={ref} className="relative isolate overflow-hidden border-t border-line py-28 md:py-48">
      <motion.div className="absolute inset-0 -z-20 scale-[1.25]" style={{ y }}>
        <Media slot={media.careers.culture} />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-ink/60" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink" />
      <div className="shell">
        <Reveal>
          <p className="eyebrow eyebrow-accent mb-8 !text-bone/80">{eyebrow}</p>
        </Reveal>
        <h2 className="display-xl max-w-[12ch]">
          <MaskLines lines={lines} />
        </h2>
        <div className="mt-12 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.1}>
            <p className="lead !text-bone/80">{body}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <ButtonLink to={to}>{cta}</ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
