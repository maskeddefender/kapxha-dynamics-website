/**
 * Every image and video on the site, referenced from one place. A `null` slot shows a generated
 * placeholder scene instead. File specs and how to add media: MEDIA.md.
 */
import type { SceneKind } from "../scenes/painters";

export type MediaSlot = {
  /** Path under /public, e.g. "/media/hero/hero-loop.mp4". null = use placeholder */
  video?: { mp4?: string; webm?: string } | null;
  image?: string | null;
  /** optional replacement for the dark theme */
  imageDark?: string | null;
  /** object-position classes for footage used as a page header; default favours the right on phones */
  focus?: string;
  /** Accessible description of the final asset */
  alt: string;
  /** Which generated placeholder scene to draw until real media is supplied */
  scene: SceneKind;
};

export type MissionClip = { video: { mp4: string }; image: string; alt: string; feed: string; caption: string };

export const media = {
  /**
   * Real flight footage in public/media/field/ (silent H.264 loops with a JPG first frame).
   * `lead` fills the band behind the headline; `clips` are shown beneath it.
   */
  field: {
    lead: {
      video: { mp4: "/media/field/formation.mp4" },
      image: "/media/field/formation.jpg",
      alt: "Five drones flying in formation against an overcast sky.",
      caption: "Several aircraft flying in formation, filmed from the ground.",
      feed: "CAM 01 · Ground camera",
    },
    /** what was done to the source clips, shown beside the footage */
    processing: ["Multi-frame denoise", "Stabilised", "On-device super-resolution", "Colour corrected"],
    clips: [
      {
        id: "sky",
        title: "Long-range detection",
        caption: "A small drone picked up against open sky, then locked on and tracked.",
        video: { mp4: "/media/field/tracking-sky.mp4" },
        image: "/media/field/tracking-sky.jpg",
        alt: "Camera view of a distant drone in the sky with a tracking box around it.",
        feed: "CH 02 · Onboard camera",
        notes: ["Cropped to the target", "4× super-resolution"],
      },
      {
        id: "town",
        title: "Tracking over terrain",
        caption: "Detecting and following a drone in flight above a built-up area.",
        video: { mp4: "/media/field/tracking-town.mp4" },
        image: "/media/field/tracking-town.jpg",
        alt: "Aerial camera view over a town with a tracking box around another drone.",
        feed: "CH 03 · Onboard camera",
        notes: ["Low-resolution source", "4× super-resolution"],
      },
    ],
  },
  /** One clip per mission block on the home page. Ground Autonomy has no footage yet and shows its drawing. */
  missions: {
    "strike-intercept": {
      video: { mp4: "/media/field/tracking-sky.mp4" },
      image: "/media/field/tracking-sky.jpg",
      alt: "Camera view of a distant drone in the sky with a tracking box around it.",
      feed: "CH 02 · Onboard camera",
      caption: "Camera lock-on, filmed on board.",
    },
    swarm: {
      video: { mp4: "/media/field/formation.mp4" },
      image: "/media/field/formation.jpg",
      alt: "Five drones flying in formation against an overcast sky.",
      feed: "CAM 01 · Ground camera",
      caption: "Five drones in formation, filmed from the ground.",
    },
  },
  about: {
    hero: {
      video: { mp4: "/media/field/formation.mp4" },
      image: "/media/field/formation.jpg",
      alt: "Drones flying in formation against an overcast sky.",
      scene: "terrain",
    },
  },
  contact: {
    hero: { video: null, image: null, alt: "Terrain contours seen from above.", scene: "contours" },
  },
  technologyHome: {
    hero: {
      video: { mp4: "/media/field/tracking-sky.mp4" },
      image: "/media/field/tracking-sky.jpg",
      alt: "Camera view of a distant drone in the sky with a tracking box around it.",
      scene: "contours",
    },
  },
  careers: {
    hero: {
      video: { mp4: "/media/field/tracking-town.mp4" },
      image: "/media/field/tracking-town.jpg",
      // keeps the lettering burned into the clip below the words
      focus: "object-right md:object-top",
      alt: "Aerial camera view over a town with a tracking box around another drone.",
      scene: "terrain",
    },
    culture: { image: null, alt: "Engineers collaborating at a test site.", scene: "terrain" },
  },
} as const;
