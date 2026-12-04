/** requestAnimationFrame loop that reports when frames are consistently slow. */

/** Longest simulated step, so a stalled tab does not make the scene jump. */
const MAX_STEP = 0.05;
const SAMPLE_FRAMES = 90;
const SLOW_FRAME_SECONDS = 1 / 45;

export function createFrameLoop(render: (dt: number) => void, onSlow: () => void) {
  let handle = 0;
  let last = 0;
  let total = 0;
  let frames = 0;

  const tick = (now: number) => {
    const elapsed = (now - last) / 1000 || 0.016;
    last = now;
    render(Math.min(MAX_STEP, elapsed));
    total += Math.min(elapsed, 0.1);
    if (++frames === SAMPLE_FRAMES) {
      if (total / frames > SLOW_FRAME_SECONDS) onSlow();
      frames = 0;
      total = 0;
    }
    handle = requestAnimationFrame(tick);
  };

  return {
    start() {
      if (handle) return;
      last = performance.now();
      handle = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(handle);
      handle = 0;
    },
  };
}
