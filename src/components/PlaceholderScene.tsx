import { useEffect, useRef } from "react";
import { paintScene, type SceneKind } from "../scenes/painters";
import { readPalette, type Palette } from "../scenes/palette";

/** The single frame shown under reduced motion, in seconds. */
const STILL_TIME = 6;

/**
 * Generated stand-in for photography / video. Replace via src/content/media.ts.
 * Animates only while on screen, and renders one static frame under reduced motion.
 */
export function PlaceholderScene({ kind, className = "" }: { kind: SceneKind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let width = 0;
    let height = 0;
    let frame = 0;
    let palette: Palette | null = null;

    const draw = (now: number) => {
      palette ??= readPalette(canvas);
      const t = reduced ? STILL_TIME : (now - start) / 1000;
      paintScene(ctx, kind, { w: width, h: height, t, pal: palette });
    };
    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const play = (visible: boolean) => {
      cancelAnimationFrame(frame);
      if (visible && !reduced) frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(box.width));
      height = Math.max(1, Math.round(box.height));
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };

    // repaint when the theme flips, including static and off-screen canvases
    const theme = new MutationObserver(() => {
      palette = null;
      draw(performance.now());
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => play(entry.isIntersecting));
    visibility.observe(canvas);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      theme.disconnect();
      size.disconnect();
      visibility.disconnect();
    };
  }, [kind]);

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
