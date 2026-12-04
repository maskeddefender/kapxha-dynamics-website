import { useEffect, useRef } from "react";

const clock = (seconds: number) => {
  const whole = Math.floor(seconds);
  const frames = Math.floor((seconds - whole) * 25);
  return `00:00:${String(whole).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
};

/**
 * A camera-feed frame (corners, REC tag, timecode, playback bar) over the LoopVideo in the same
 * parent. Timecode and bar follow the video, written to the DOM while it plays.
 */
export function FeedOverlay({ feed, large = false }: { feed: string; large?: boolean }) {
  // "CH 02 · Onboard camera": narrow screens show only the channel
  const [channel, detail] = feed.split(" · ");
  const root = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const video = root.current?.parentElement?.querySelector("video");
    if (!video) return;
    let frame = 0;
    const paint = () => {
      const duration = video.duration || 0;
      if (time.current) time.current.textContent = clock(video.currentTime);
      if (bar.current) bar.current.style.transform = `scaleX(${duration ? video.currentTime / duration : 0})`;
    };
    const tick = () => {
      paint();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      paint();
    };
    video.addEventListener("playing", start);
    video.addEventListener("pause", stop);
    video.addEventListener("seeked", paint);
    if (!video.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener("playing", start);
      video.removeEventListener("pause", stop);
      video.removeEventListener("seeked", paint);
    };
  }, []);

  // the lead band sits under the sticky header, so its frame starts below it
  const frame = large ? "inset-x-4 bottom-4 top-20 md:inset-x-6 md:bottom-6 md:top-24" : "inset-3";
  const corner = large ? "size-6 md:size-9" : "size-4 md:size-5";
  const tag = large ? "top-3 md:top-4" : "top-2";

  return (
    <span
      ref={root}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] block font-mono text-[0.62rem] tracking-[0.14em] text-white uppercase"
    >
      <span className={`absolute block ${frame}`}>
        <span className={`absolute left-0 top-0 border-l border-t border-white/70 ${corner}`} />
        <span className={`absolute right-0 top-0 border-r border-t border-white/70 ${corner}`} />
        <span className={`absolute bottom-0 left-0 border-b border-l border-white/70 ${corner}`} />
        <span className={`absolute bottom-0 right-0 border-b border-r border-white/70 ${corner}`} />

        <span className={`absolute left-2 flex items-center gap-2 bg-black/55 px-2 py-1 md:left-3 ${tag}`}>
          <span className="size-1.5 animate-pulse rounded-full bg-red-500 motion-reduce:animate-none" />
          REC · {channel}
          {detail && <span className="hidden sm:inline">· {detail}</span>}
        </span>
        <span ref={time} className={`absolute right-2 bg-black/55 px-2 py-1 tabular-nums md:right-3 ${tag}`}>
          00:00:00:00
        </span>

        <span className="absolute inset-x-0 bottom-0 block h-0.5 bg-white/20">
          <span ref={bar} className="block h-full origin-left scale-x-0 bg-accent" />
        </span>
      </span>
    </span>
  );
}
