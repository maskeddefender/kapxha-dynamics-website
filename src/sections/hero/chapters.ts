/** Scroll positions (0–1) of the three hero chapters. */
export const CHAPTER_CENTRES = [0, 0.48, 1] as const;

/** Which chapter's copy is showing at a given scroll position. */
export const chapterAt = (progress: number) => (progress < 0.3 ? 0 : progress < 0.66 ? 1 : 2);

/** How far, in pixels, a chapter's copy drifts as the scroll moves away from its centre. */
export const driftAt = (progress: number, centre: number) => Math.max(-26, Math.min(26, (centre - progress) * 80));
