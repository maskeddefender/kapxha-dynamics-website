import { useEffect, useRef } from "react";
import { createSpin } from "../lib/spin";
import type { HoloScene } from "../scenes/holo";
import { createSpace } from "../scenes/holo/space";
import { readPalette } from "../scenes/palette";

/**
 * Plays a 3D header scene. Drag sideways to turn it a full 360 degrees. It runs only while on
 * screen and shows a single frame under reduced motion.
 */
export function HoloCanvas({ scene, hint = false }: { scene: HoloScene; hint?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = stage.current;
    const canvas = canvasRef.current;
    const c = canvas?.getContext("2d");
    if (!host || !canvas || !c) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spin = createSpin();
    let time = reduced ? scene.stillAt : 0;
    let space: ReturnType<typeof createSpace> | null = null;
    let visible = false;
    let frame = 0;
    let last = 0;
    let width = 1;
    let height = 1;
    let ratio = 1;

    const draw = (dt: number) => {
      if (!space) {
        const danger = getComputedStyle(canvas).getPropertyValue("--color-danger").trim();
        space = createSpace(c, readPalette(canvas), danger);
      }
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, width, height);
      const yaw = Math.sin(time * 0.16) * 0.28 + spin.step(dt);
      space.begin({ width, height, yaw, pitch: scene.pitch, extent: scene.extent, rise: scene.rise });
      scene.paint(space, time);
      space.flush();
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      time += dt;
      draw(dt);
      frame = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !reduced) frame = requestAnimationFrame(loop);
    };

    let pointer: number | null = null;
    let lastX = 0;
    const grab = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointer = e.pointerId;
      lastX = e.clientX;
      spin.grab();
      host.setPointerCapture(e.pointerId);
      host.dataset.dragging = "";
      if (e.pointerType === "mouse") e.preventDefault();
    };
    const drag = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      spin.drag(((e.clientX - lastX) / Math.max(320, width)) * Math.PI * 2.4);
      lastX = e.clientX;
      // a still frame has no loop to apply the drag
      if (reduced) draw(0.016);
    };
    const drop = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      pointer = null;
      spin.release();
      delete host.dataset.dragging;
      host.dataset.turned = "";
    };
    const events = [
      ["pointerdown", grab],
      ["pointermove", drag],
      ["pointerup", drop],
      ["pointercancel", drop],
    ] as const;
    for (const [type, listener] of events) host.addEventListener(type, listener);

    const resize = () => {
      const pinch = window.visualViewport?.scale ?? 1;
      ratio = Math.min((window.devicePixelRatio || 1) * Math.max(1, pinch), 3);
      width = Math.max(1, canvas.clientWidth);
      height = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      draw(0);
    };
    const size = new ResizeObserver(resize);
    size.observe(canvas);
    window.visualViewport?.addEventListener("resize", resize);
    const theme = new MutationObserver(() => {
      space = null;
      draw(0);
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    sight.observe(canvas);
    resize();
    document.fonts.ready.then(() => draw(0));

    return () => {
      cancelAnimationFrame(frame);
      for (const [type, listener] of events) host.removeEventListener(type, listener);
      window.visualViewport?.removeEventListener("resize", resize);
      size.disconnect();
      theme.disconnect();
      sight.disconnect();
    };
  }, [scene]);

  return (
    <div ref={stage} className="holo-stage absolute inset-0 touch-pan-y">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={scene.alt}
        className="holo-canvas absolute inset-0 block h-full w-full"
      />
      {hint && (
        <p aria-hidden="true" className="drag-hint eyebrow absolute bottom-3 right-4 !text-[0.62rem] md:right-6">
          <span className="drag-hint-icon">⟲</span> Drag to rotate 360°
        </p>
      )}
    </div>
  );
}
