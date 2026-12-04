import { useEffect, useRef, useState, type RefObject } from "react";
import { assemble } from "../scenes/assembly";

/**
 * A canvas over the whole footer on which the logo assembles itself (see scenes/assembly).
 * It runs once when `play` turns on, then removes itself.
 */
export function LogoAssembly({ play, target }: { play: boolean; target: RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!play || done || !canvas.current || !target.current) return;
    return assemble({ canvas: canvas.current, target: target.current, onDone: () => setDone(true) });
  }, [play, done, target]);

  if (done) return null;
  return (
    <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 block h-full w-full" />
  );
}
