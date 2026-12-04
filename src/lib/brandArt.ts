/** The supplied logo artwork and its parts, as fractions of the image. */
export const BRAND_ART = { src: "/brand/full.png", width: 2204, height: 623 } as const;

export type Region = { left: number; top: number; right: number; bottom: number };

export const MARK: Region = { left: 0.566, top: 0, right: 0.916, bottom: 0.398 };
export const WORD: Region = { left: 0.039, top: 0.504, right: 1, bottom: 0.808 };
export const TAGLINE: Region = { left: 0, top: 0.836, right: 1, bottom: 1 };
