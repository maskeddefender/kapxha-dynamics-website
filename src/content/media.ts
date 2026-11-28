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
  hero: {
    video: null, // { mp4: "/media/hero/nitimaan-hero-loop.mp4", webm: "/media/hero/nitimaan-hero-loop.webm" }
    image: null, // "/media/posters/nitimaan-hero-poster.jpg"
    alt: "An autonomous aerial system in flight over open terrain.",
    scene: "terrain",
  },
  about: {
    image: null, // "/media/technology/about-engineering-bench.jpg"
    alt: "Engineers integrating drone hardware on a workshop bench.",
    scene: "grid",
  },
  technology: {
    uas: { image: null, alt: "Unmanned aerial system on the test field.", scene: "terrain" },
    flight: { image: null, alt: "Autonomous flight path over terrain.", scene: "path" },
    control: { image: null, alt: "Flight controller hardware close-up.", scene: "grid" },
    software: { image: null, alt: "Drone software and telemetry on screen.", scene: "contours" },
    engineering: { image: null, alt: "Airframe components under inspection.", scene: "orbit" },
    hero: { video: null, image: null, alt: "Aircraft systems under test.", scene: "grid" },
  },
  engineering: {
    image: null, // "/media/research/engineering-hardware-closeup.jpg"
    alt: "Close-up of drone electronics and structural components.",
    scene: "grid",
  },
  applications: {
    inspection: { image: null, alt: "Aerial inspection of infrastructure.", scene: "contours" },
    agriculture: { image: null, alt: "Aerial view of farmland.", scene: "terrain" },
    mapping: { image: null, alt: "Survey and mapping from the air.", scene: "path" },
    response: { image: null, alt: "Aerial support for disaster response.", scene: "orbit" },
    logistics: { image: null, alt: "A drone carrying a light payload along a route.", scene: "path" },
    defence: { image: null, alt: "An aerial system operating in demanding terrain.", scene: "grid" },
    hero: { video: null, image: null, alt: "Aerial systems at work in the field.", scene: "contours" },
  },
  research: {
    hero: { video: null, image: null, alt: "Research flight test.", scene: "contours" },
  },
  company: {
    hero: { video: null, image: null, alt: "The Nitimaan team and workshop.", scene: "terrain" },
  },
  newsroom: {
    hero: { video: null, image: null, alt: "Nitimaan in the news.", scene: "orbit" },
  },
  contact: {
    hero: { video: null, image: null, alt: "Aerial view of terrain at dusk.", scene: "terrain" },
  },
  careers: {
    hero: { video: null, image: null, alt: "The Nitimaan team at work.", scene: "orbit" },
    culture: { image: null, alt: "Engineers collaborating at a test site.", scene: "terrain" },
  },
} as const;
