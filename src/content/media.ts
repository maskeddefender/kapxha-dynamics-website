/**
 * MEDIA MANIFEST
 * ------------------------------------------------------------------
 * Every image / video on the site is referenced from here.
 * Drop final files into /public/media/<folder>/ and set the path below.
 * While a slot is `null`, a generated placeholder scene is shown instead.
 *
 * Suggested specs
 *  - Hero video:   MP4 (H.264) + WebM, 1920x1080, 8–20s seamless loop, < 6 MB, no audio
 *  - Poster/fallback: JPG/WebP 1920x1080, < 300 KB
 *  - Panel images: 2400px wide JPG/WebP, < 400 KB each
 */
export type MediaSlot = {
  /** Path under /public, e.g. "/media/hero/hero-loop.mp4". null = use placeholder */
  video?: { mp4?: string; webm?: string } | null;
  image?: string | null;
  /** Accessible description of the final asset */
  alt: string;
  /** Which generated placeholder scene to draw until real media is supplied */
  scene: "terrain" | "grid" | "orbit" | "contours" | "path";
};

export const media = {
  technology: {
    hero: { video: null, image: null, alt: "Autonomy software under test.", scene: "grid" },
    mind: { image: null, alt: "Visual autonomy module.", scene: "path" },
    interceptor: { image: null, alt: "Portable interceptor system.", scene: "orbit" },
    rover: { image: null, alt: "Tactical ground rover.", scene: "terrain" },
    swarm: { image: null, alt: "Nano drone swarm.", scene: "contours" },
  },
  about: {
    hero: { video: null, image: null, alt: "The Kapxha Dynamics team at work.", scene: "terrain" },
  },
  contact: {
    hero: { video: null, image: null, alt: "Terrain contours seen from above.", scene: "contours" },
  },
  careers: {
    hero: { video: null, image: null, alt: "Engineers at a test site.", scene: "orbit" },
    culture: { image: null, alt: "Engineers collaborating at a test site.", scene: "terrain" },
  },
} as const;
