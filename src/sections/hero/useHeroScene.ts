import { useEffect, useRef, useState, type RefObject } from "react";
import type { MotionValue } from "motion/react";
import type { HeroScene } from "../../three/hero/heroScene";
import { forcedMode } from "./mode";

/**
 * Click or touch and drag sideways to turn the models. Vertical swipes still scroll the page, as
 * the stage only claims horizontal pans (touch-action: pan-y).
 * @returns a function that removes the listeners
 */
function connectDrag(scene: HeroScene, stage: HTMLElement) {
  let pointer: number | null = null;
  let lastX = 0;
  const grab = (e: PointerEvent) => {
    if (e.button !== 0 || (e.target as Element).closest("a, button, input, [role=button]")) return;
    pointer = e.pointerId;
    lastX = e.clientX;
    scene.spin.grab();
    stage.setPointerCapture(e.pointerId);
    stage.dataset.dragging = "";
    if (e.pointerType === "mouse") e.preventDefault();
  };
  const drag = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    // one sweep across the stage turns them about one and a half times
    scene.spin.drag(((e.clientX - lastX) / Math.max(320, stage.clientWidth)) * Math.PI * 3);
    lastX = e.clientX;
  };
  const drop = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    scene.spin.release();
    delete stage.dataset.dragging;
    stage.dataset.turned = "";
  };
  const events = [
    ["pointerdown", grab],
    ["pointermove", drag],
    ["pointerup", drop],
    ["pointercancel", drop],
  ] as const;
  for (const [type, listener] of events) stage.addEventListener(type, listener);
  return () => {
    for (const [type, listener] of events) stage.removeEventListener(type, listener);
  };
}

/**
 * Wires a loaded scene to the page: visibility, size, theme, pointer, drag, zoom and context loss.
 * @returns a function that removes every listener and observer it added
 */
function connectScene(scene: HeroScene, canvas: HTMLCanvasElement, host: HTMLElement, onLost: () => void) {
  let onScreen = true;
  let compiled = false;
  const sync = () => (compiled && onScreen && !document.hidden ? scene.start() : scene.stop());

  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  visibility.observe(host);

  // keep the graphic clear of every chapter's copy on every screen shape
  const copy = [0, 1, 2].map((i) => host.parentElement!.querySelector<HTMLElement>(`[data-hero-copy="${i}"]`)!);
  const fit = () => scene.setCopyHeights(copy[0].offsetHeight, copy[1].offsetHeight, copy[2].offsetHeight);
  const size = new ResizeObserver(fit);
  [canvas, ...copy].forEach((el) => size.observe(el));
  fit();

  // View Transitions animate the page themselves, so the scene swaps instantly there.
  const theme = new MutationObserver(() => scene.refreshTheme("startViewTransition" in document));
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  const move = (e: PointerEvent) => {
    if (e.pointerType === "mouse")
      scene.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
  };
  const stopDrag = connectDrag(scene, host.parentElement!);
  // pinch zoom does not resize anything, so re-render at the sharper scale ourselves
  const zoom = () => scene.resize();
  window.visualViewport?.addEventListener("resize", zoom);

  const lost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", lost);

  return {
    /** call once shaders have compiled; the loop will not run before this */
    begin() {
      compiled = true;
      sync();
    },
    disconnect() {
      visibility.disconnect();
      size.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", move);
      stopDrag();
      window.visualViewport?.removeEventListener("resize", zoom);
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", lost);
    },
  };
}

/**
 * Loads the 3D scene on demand into `hostRef` and keeps it in step with the scroll.
 * The canvas is created here, not in JSX, because a disposed WebGL context cannot be reused.
 *
 * @param onFail called if WebGL is unavailable, fails to load or is lost
 */
export function useHeroScene(
  hostRef: RefObject<HTMLDivElement | null>,
  progress: MotionValue<number>,
  onFail: () => void,
) {
  const scene = useRef<HeroScene | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let disconnect: (() => void) | undefined;
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);
    const fail = () => {
      if (!cancelled) onFail();
    };

    import("../../three/hero/heroScene")
      .then(({ createHeroScene }) => {
        if (cancelled) return;
        const created = createHeroScene(canvas, { force: forcedMode() === "3d" });
        if (!created) return onFail();
        scene.current = created;
        created.setProgress(progress.get());
        const connection = connectScene(created, canvas, host, fail);
        disconnect = connection.disconnect;
        return created.ready.then(() => {
          if (cancelled) return;
          connection.begin();
          setReady(true);
        });
      })
      .catch(fail);

    return () => {
      cancelled = true;
      disconnect?.();
      scene.current?.dispose();
      scene.current = null;
      canvas.remove();
    };
    // mount once: the host, motion value and failure handler are stable for this component's life
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { scene, ready };
}
