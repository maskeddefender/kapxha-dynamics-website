export type HeroMode = "3d" | "still";

/** `?hero=3d` or `?hero=still` forces a mode (used by tests and for capturing stills). */
export const forcedMode = () => new URLSearchParams(window.location.search).get("hero");

/** The still image is used for reduced motion, data saver and very low-end hardware. */
export function pickHeroMode(): HeroMode {
  const forced = forcedMode();
  if (forced === "3d" || forced === "still") return forced;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const weak = nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency || 8) <= 2;
  return weak || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "3d";
}
