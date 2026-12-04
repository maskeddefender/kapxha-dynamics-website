import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

type Connection = { saveData?: boolean };

/**
 * Silent looping footage. Nothing downloads until it nears the screen, it stops when scrolled
 * away, and the visitor can pause it. Reduced motion and data saver start it paused.
 */
export function LoopVideo({
  src,
  poster,
  label,
  className = "",
  control = "bottom-3 right-3",
}: {
  src: string;
  poster?: string;
  /** what the footage shows */
  label: string;
  className?: string;
  /** position classes for the pause button */
  control?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const saver = !!(navigator as Navigator & { connection?: Connection }).connection?.saveData;
  const [wanted, setWanted] = useState<boolean | null>(null);
  const [near, setNear] = useState(false);
  const playing = wanted ?? !(reduce || saver);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const watch = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "120px" });
    watch.observe(video);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // React doesn't write the attribute, and autoplay policies look for the property
    video.muted = true;
    if (playing && near) video.play().catch(() => undefined);
    else video.pause();
  }, [playing, near]);

  return (
    <>
      <video
        ref={ref}
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
        src={near ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        role="img"
        aria-label={label}
        tabIndex={-1}
      />
      <button
        type="button"
        onClick={() => setWanted(!playing)}
        aria-label={playing ? "Pause footage" : "Play footage"}
        className={`absolute z-10 flex h-11 w-11 items-center justify-center border border-white/40 bg-black/55 text-white transition-colors hover:bg-black/80 ${control}`}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M2 1h3.5v12H2zM8.500 1H12v12H8.500z" /> : <path d="M2.500 1 13 7 2.500 13z" />}
        </svg>
      </button>
    </>
  );
}
