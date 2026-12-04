export const TAU = Math.PI * 2;

export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hermite ease from 0 to 1 as `x` moves between `from` and `to`. */
export const smooth = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Small deterministic PRNG (Park–Miller), so the particle cloud is identical on every visit. */
export function createRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}
