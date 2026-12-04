import { useEffect, useRef, useState } from "react";
import { BOARD, span, type Colors, type Story } from "../scenes/stories/kit";
import { readPalette } from "../scenes/palette";

function readColors(el: Element): Colors {
  const palette = readPalette(el);
  const danger = getComputedStyle(el).getPropertyValue("--color-danger").trim();
  return { paper: `rgb(${palette.ink})`, bone: `rgb(${palette.bone})`, accent: `rgb(${palette.accent})`, danger };
}

type Marks = { steps: HTMLElement[]; bars: HTMLElement[]; clock: HTMLElement | null; last: string };

/** The parts of a card that follow its preview: elements marked data-step, data-step-bar, data-clock. */
function cardMarks(card: Element): Marks {
  return {
    steps: [...card.querySelectorAll<HTMLElement>("[data-step]")],
    bars: [...card.querySelectorAll<HTMLElement>("[data-step-bar]")],
    clock: card.querySelector<HTMLElement>("[data-clock]"),
    last: "",
  };
}

/** Marks the current step, fills each step's bar, and shows the story clock, written to the DOM directly. */
function syncCard(marks: Marks, story: Story, time: number) {
  const current = story.phases.reduce((found, p, i) => (time >= p.at ? i : found), 0);
  for (const el of marks.steps) el.toggleAttribute("data-active", Number(el.dataset.step) === current);
  for (const el of marks.bars) {
    const i = Number(el.dataset.stepBar);
    const { at } = story.phases[i];
    const end = story.phases[i + 1]?.at ?? story.duration;
    el.style.transform = `scaleX(${Math.min(1, Math.max(0, (time - at) / (end - at)))})`;
  }
  const clock = `T+${time.toFixed(1).padStart(4, "0")}`;
  if (marks.clock && clock !== marks.last) marks.clock.textContent = marks.last = clock;
}

/**
 * Plays an animated explainer on a canvas, with a step for each part of the story. It runs only
 * while on screen, can be paused, and shows a single frame under reduced motion.
 */
export function StoryCanvas({
  story,
  compact = false,
}: {
  story: Story;
  /**
   * Card preview: canvas only, filling its parent. It loops while on screen, runs faster while its
   * card is hovered or focused, and drives the card's own step marks (see syncCard).
   */
  compact?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const control = useRef({ seek: (_time: number) => {}, setPaused: (_paused: boolean) => {} });
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const canvas = canvasRef.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let time = reduced ? story.stillAt : 0;
    let stopped = reduced;
    let visible = false;
    let frame = 0;
    let last = 0;
    let width = 1;
    let height = 1;
    let ratio = 1;
    let colors: Colors | null = null;
    let speed = 1;
    const card = compact ? canvas.closest("a, article") : null;
    const marks = card ? cardMarks(card) : null;

    const draw = () => {
      colors ??= readColors(canvas);
      const unit = Math.min(width / BOARD.width, height / BOARD.height);
      const left = (width - BOARD.width * unit) / 2;
      const top = (height - BOARD.height * unit) / 2;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.fillStyle = colors.paper;
      c.fillRect(0, 0, width, height);
      c.setTransform(ratio * unit, 0, 0, ratio * unit, ratio * left, ratio * top);
      story.paint({
        c,
        colors,
        t: time,
        unit,
        view: { left: -left / unit, top: -top / unit, right: (width - left) / unit, bottom: (height - top) / unit },
        // reduced motion and seeks land mid-story, so only the running loop fades at its ends
        compact,
        fade: stopped ? 1 : span(time, 0, 0.35) * (1 - span(time, story.duration - 0.45, story.duration)),
      });
      if (marks) syncCard(marks, story, time);
      if (compact) return;
      const current = story.phases.reduce((found, p, i) => (time >= p.at ? i : found), 0);
      setPhase(current);
      story.phases.forEach((p, i) => {
        const end = story.phases[i + 1]?.at ?? story.duration;
        const bar = bars.current[i];
        if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (time - p.at) / (end - p.at)))})`;
      });
    };
    const loop = (now: number) => {
      time = (time + Math.min(0.05, (now - (last || now)) / 1000) * speed) % story.duration;
      last = now;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const hurry = () => (speed = 1.8);
    const relax = () => (speed = 1);
    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !stopped) frame = requestAnimationFrame(loop);
    };

    control.current = {
      seek(to) {
        time = to;
        draw();
      },
      setPaused(next) {
        stopped = next;
        run();
      },
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(bounds.width));
      height = Math.max(1, Math.round(bounds.height));
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      draw();
    };
    const theme = new MutationObserver(() => {
      colors = null;
      draw();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const sight = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        run();
      },
      { threshold: 0.15 },
    );
    sight.observe(canvas);
    resize();
    document.fonts.ready.then(draw);
    // a story can ask for a redraw, e.g. when an image it paints has loaded
    canvas.addEventListener("repaint", draw);
    card?.addEventListener("pointerenter", hurry);
    card?.addEventListener("pointerleave", relax);
    card?.addEventListener("focusin", hurry);
    card?.addEventListener("focusout", relax);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("repaint", draw);
      card?.removeEventListener("pointerenter", hurry);
      card?.removeEventListener("pointerleave", relax);
      card?.removeEventListener("focusin", hurry);
      card?.removeEventListener("focusout", relax);
      theme.disconnect();
      size.disconnect();
      sight.disconnect();
    };
  }, [story, compact]);

  const choose = (index: number) => {
    const { at } = story.phases[index];
    const end = story.phases[index + 1]?.at ?? story.duration;
    // a paused story jumps to the telling moment of the step; a playing one replays it
    control.current.seek(paused ? at + (end - at) * 0.8 : at + 0.01);
  };
  const toggle = () => {
    control.current.setPaused(!paused);
    setPaused(!paused);
  };

  if (compact) {
    // the card's own text names the system, so the preview is decorative
    return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block h-full w-full" />;
  }

  return (
    <div className="flex h-full flex-col">
      <div className="relative aspect-[5/4] sm:aspect-[5/3] lg:aspect-auto lg:min-h-[30rem] lg:flex-1">
        <canvas ref={canvasRef} role="img" aria-label={story.alt} className="absolute inset-0 block h-full w-full" />
      </div>
      <div className="flex border-t border-line">
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? "Play animation" : "Pause animation"}
          className="flex w-11 shrink-0 items-center justify-center border-r border-line text-bone transition-colors hover:bg-bone/5 hover:text-accent md:w-14"
        >
          <svg width="13" height="13" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M2.500 1 13 7 2.500 13z" /> : <path d="M2 1h3.500v12H2zM8.500 1H12v12H8.500z" />}
          </svg>
        </button>
        <ol className="grid flex-1 grid-cols-4">
          {story.phases.map((p, i) => (
            <li key={p.label} className="border-l border-line first:border-l-0">
              <button
                type="button"
                onClick={() => choose(i)}
                aria-current={phase === i ? "step" : undefined}
                className={`relative flex h-full min-h-14 w-full flex-col justify-center gap-1 px-1.5 py-2 text-left transition-colors hover:bg-bone/5 md:px-4 ${
                  phase === i ? "text-bone" : "text-ash"
                }`}
              >
                <span className="absolute inset-x-0 top-0 h-0.5 bg-line" aria-hidden="true">
                  <span
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    className="block h-full origin-left bg-accent"
                  />
                </span>
                <span className="eyebrow !text-[0.66rem] !text-inherit">0{i + 1}</span>
                <span className="text-[0.72rem] leading-tight md:text-[0.82rem]">{p.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
