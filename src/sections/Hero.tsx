import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { MaskLines } from "../components/Reveal";
import { ButtonLink } from "../components/Button";
import { heroStory, platforms } from "../content/site";
import { useTheme } from "../lib/theme";
import type { HeroScene } from "../three/heroScene";

type Mode = "3d" | "still";
/** Scroll position at the heart of each chapter. */
const CHAPTERS = [0, 0.48, 1] as const;

/** `?hero=3d` or `?hero=still` forces a mode (used by tests and for capturing stills). */
const forced = () => new URLSearchParams(window.location.search).get("hero");

function pickMode(): Mode {
  const f = forced();
  if (f === "3d" || f === "still") return f;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const weak = nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency || 8) <= 2;
  return weak || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "3d";
}

/** Pre-rendered frame of the 3D scene: poster while loading, and the fallback. */
function Still({ shot, className = "" }: { shot: "swarm" | "figure"; className?: string }) {
  const theme = useTheme();
  return (
    <picture aria-hidden="true">
      <source media="(max-aspect-ratio: 21/20)" srcSet={`/hero/${theme}-${shot}-tall.jpg`} />
      <img
        src={`/hero/${theme}-${shot}-wide.jpg`}
        alt=""
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
      />
    </picture>
  );
}

const rise = (i: number) => ({ "--i": i }) as CSSProperties;

function Copy({ i, onMount = false }: { i: number; onMount?: boolean }) {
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

/** Legibility washes that follow the theme. */
const Washes = () => (
  <>
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/55 via-35% to-transparent to-65% lg:from-ink/60 lg:via-transparent lg:via-20% lg:to-30%" />
    <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink/90 via-ink/40 via-40% to-transparent to-60% lg:block" />
  </>
);

/** Blueprint registration marks, after the company's own artwork. */
const Marks = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-4 top-[5.5rem] md:inset-x-6 md:bottom-6">
    {["left-0 top-0", "right-0 top-0", "left-0 bottom-0", "right-0 bottom-0"].map((p) => (
      <span key={p} className={`crosshair absolute ${p}`} />
    ))}
  </div>
);

function StoryHero({ sectionRef, onFail }: { sectionRef: RefObject<HTMLElement | null>; onFail: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState(0);
  const drift = useRef<(HTMLDivElement | null)[]>([]);
  const meter = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    scene.current?.setProgress(p);
    setStage(p < 0.3 ? 0 : p < 0.66 ? 1 : 2);
    // every bit of scrolling moves something: the copy drifts, the meter fills
    CHAPTERS.forEach((centre, i) => {
      const el = drift.current[i];
      if (el) el.style.translate = `0 ${Math.max(-26, Math.min(26, (centre - p) * 80))}px`;
    });
    if (meter.current) meter.current.style.scale = `1 ${p}`;
  });

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    let dead = false;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.setAttribute("aria-hidden", "true");
    box.appendChild(canvas);
    const cleanups: (() => void)[] = [];

    import("../three/heroScene")
      .then(({ createHeroScene }) => {
        if (dead) return;
        const s = createHeroScene(canvas, { force: forced() === "3d" });
        if (!s) return onFail();
        scene.current = s;
        s.setProgress(scrollYProgress.get());

        let onScreen = true;
        let compiled = false;
        const sync = () => (compiled && onScreen && !document.hidden ? s.start() : s.stop());
        const io = new IntersectionObserver(([e]) => {
          onScreen = e.isIntersecting;
          sync();
        });
        io.observe(box);
        // keep the graphic clear of the copy on every screen shape
        const copy = [0, 2].map((i) => box.parentElement!.querySelector<HTMLElement>(`[data-hero-copy="${i}"]`)!);
        const fit = () => s.setCopyHeights(copy[0].offsetHeight, copy[1].offsetHeight);
        const ro = new ResizeObserver(fit);
        [canvas, ...copy].forEach((el) => ro.observe(el));
        fit();
        // View Transitions animate the page themselves, so the scene swaps instantly there.
        const mo = new MutationObserver(() => s.refreshTheme("startViewTransition" in document));
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        const move = (e: PointerEvent) => {
          if (e.pointerType === "mouse") s.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
        };
        const lost = (e: Event) => {
          e.preventDefault();
          if (!dead) onFail();
        };
        window.addEventListener("pointermove", move, { passive: true });
        document.addEventListener("visibilitychange", sync);
        canvas.addEventListener("webglcontextlost", lost);
        cleanups.push(() => {
          io.disconnect();
          ro.disconnect();
          mo.disconnect();
          window.removeEventListener("pointermove", move);
          document.removeEventListener("visibilitychange", sync);
          canvas.removeEventListener("webglcontextlost", lost);
        });
        s.ready.then(() => {
          if (dead) return;
          compiled = true;
          sync();
          setReady(true);
        });
      })
      .catch(() => !dead && onFail());

    return () => {
      dead = true;
      cleanups.forEach((c) => c());
      scene.current?.dispose();
      scene.current = null;
      canvas.remove();
    };
    // onFail and scrollYProgress are stable for the life of this component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const jump = (i: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.offsetTop + (el.offsetHeight - window.innerHeight) * CHAPTERS[i];
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <div className="sticky top-0 h-[100svh] overflow-hidden" data-stage={stage} data-hero-ready={ready}>
      <div className="dotgrid absolute inset-0" />
      <div ref={host} className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} />
      <Washes />
      <Marks />

      {heroStory.map((s, i) => (
        <div
          key={s.eyebrow}
          inert={stage !== i}
          data-hero-copy={i}
          data-state={stage === i ? "on" : i < stage ? "past" : "next"}
          className={`chapter absolute inset-x-0 bottom-0 ${stage === i ? "" : "pointer-events-none"}`}
        >
          <div className="shell pb-16 md:pb-24">
            <div
              ref={(el) => {
                drift.current[i] = el;
              }}
            >
              <Copy i={i} onMount={i === 0} />
            </div>
          </div>
        </div>
      ))}

      <div role="group" aria-label="Hero chapters" className="absolute right-1 top-1/2 flex -translate-y-1/2 flex-col md:right-5">
        <span aria-hidden="true" className="absolute inset-y-1 -right-0 w-px bg-line">
          <span ref={meter} className="block h-full origin-top bg-accent" style={{ scale: "1 0" }} />
        </span>
        {heroStory.map((s, i) => (
          <button
            key={s.eyebrow}
            type="button"
            aria-current={stage === i ? "step" : undefined}
            aria-label={`Chapter ${i + 1}: ${s.eyebrow}`}
            onClick={() => jump(i)}
            className="group flex h-11 w-9 items-center justify-center"
          >
            <span
              className={`block w-0.5 transition-all duration-500 ${
                stage === i ? "h-8 bg-accent" : "h-3 bg-bone/30 group-hover:h-6 group-hover:bg-bone"
              }`}
            />
          </button>
        ))}
      </div>

      <div
        aria-hidden="true"
        className={`absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 transition-opacity duration-500 md:flex ${
          stage === 0 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="eyebrow !text-[0.6rem]">Scroll</span>
        <span className="relative block h-8 w-px overflow-hidden bg-bone/20">
          <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-accent" />
        </span>
      </div>
    </div>
  );
}

function StillHero() {
  return (
    <>
      {heroStory.map((s, i) => (
        <div key={s.eyebrow} className={`relative flex items-end overflow-hidden ${i === 0 ? "min-h-[100svh]" : "min-h-[80svh] border-t border-line"}`}>
          <div className="dotgrid absolute inset-0" />
          {/* the swarm frame illustrates the first two chapters, the humanoid the third */}
          <Still shot={i === 2 ? "figure" : "swarm"} />
          <Washes />
          <div className="shell relative pb-16 pt-32 md:pb-24">
            <Copy i={i} />
          </div>
        </div>
      ))}
    </>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<Mode>(pickMode);
  return (
    <section ref={ref} data-hero={mode} className={`relative bg-ink ${mode === "3d" ? "h-[320svh]" : ""}`}>
      {mode === "3d" ? <StoryHero sectionRef={ref} onFail={() => setMode("still")} /> : <StillHero />}
    </section>
  );
}
