import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { Media } from "../components/Media";
import { MaskLines } from "../components/Reveal";
import { ButtonLink } from "../components/Button";
import { media } from "../content/media";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);

  return (
    <section ref={ref} data-theme="dark" data-hero className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
      <motion.div className="absolute inset-0 -z-20 scale-[1.08]" style={{ y }}>
        <Media slot={media.hero} eager />
      </motion.div>
      {/* legibility overlays */}
      <div className="absolute inset-0 -z-10 bg-ink/35" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />

      <motion.div className="shell w-full pb-16 pt-40 md:pb-24" style={{ opacity: fade }}>
        <motion.p
          className="eyebrow eyebrow-accent mb-8 !text-bone/80"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
        >
          Nitimaan · Autonomous Aerial Systems
        </motion.p>

        <h1 className="display-xl max-w-[14ch] text-bone">
          <MaskLines lines={["Engineering", "Intelligent Flight."]} onMount delay={0.35} />
        </h1>

        <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-end">
          <motion.p
            className="lead !text-bone/80 md:col-span-6 lg:col-span-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            Building advanced drone systems through precision engineering, intelligent software, and autonomous
            technology.
          </motion.p>
          <motion.div
            className="flex flex-wrap gap-3 md:col-span-6 md:justify-end"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <ButtonLink to="#technology">Explore Our Technology</ButtonLink>
            <ButtonLink to="/research" variant="outline">
              Discover Our Research
            </ButtonLink>
          </motion.div>
        </div>
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
      >
        <span className="eyebrow !text-[0.6rem]">Scroll</span>
        <span className="relative block h-8 w-px overflow-hidden bg-bone/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-bone"
            animate={reduce ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </div>
    </section>
  );
}
