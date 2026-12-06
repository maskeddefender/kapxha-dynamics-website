/**
 * SITE CONTENT
 * ------------------------------------------------------------------
 * All company copy lives here (and in pages.ts). It is taken from the
 * company's web deck and its team's website brief. Numeric market and
 * performance claims are left out on purpose until the company confirms
 * them: fill `proof`, each system's `figures` and `fieldLog` dates then.
 */

export const site = {
  name: "Kapxha Dynamics",
  legalName: "Kapxha Dynamics Private Limited",
  registration: "DIPP169920",
  tagline: "A mind for the machine.",
  strapline: "The cognitive core for autonomous systems.",
  description:
    "Kapxha Dynamics builds onboard autonomy for defence drones and ground robots: camera-guided, jam-proof and already flying. Based in Jaipur, India.",
  url: "https://kapxha-dynamics.vercel.app", // update when the final domain is live
  contact: {
    email: "business@kapxhadynamics.com",
    location: "Jaipur, Rajasthan, India",
  },
  social: [] as { label: string; href: string }[], // e.g. { label: "LinkedIn", href: "https://…" }
};

/* ------------------------------------------------------------------ */
/* Home hero — scroll story                                            */
/* ------------------------------------------------------------------ */

export const heroStory = [
  {
    eyebrow: "Camera-guided. Jam-proof. Already flying.",
    lines: ["Autonomy for", "defence drones", "and ground robots."],
    body: "We build onboard software that lets drones find and hit targets, and robots move on their own, using only cameras and motion sensors.",
  },
  {
    eyebrow: "Swarm",
    lines: ["Many drones.", "One mission."],
    body: "Several drones fly together on a single mission, with no central controller.",
  },
  {
    eyebrow: "Five systems tested",
    lines: ["One team.", "One approach."],
    body: "Each system was built and flown on its own. We are now bringing them onto a single shared software core, ARISMONO.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* Evidence                                                            */
/* ------------------------------------------------------------------ */

/** The proof strip under the hero. Add sorties, hit rate and the like here once confirmed. */
export const proof = [
  { value: "5", label: "systems field-tested" },
  { value: "3", label: "missions: strike & intercept, ground, swarm" },
  { value: "0", label: "GPS or radar used" },
] as const;

/** Each test, as it appears in the field log. Add `date` and `clip` when they are supplied. */
export const fieldLog: readonly { title: string; mission: string; date?: string; clip?: string }[] = [
  { title: "Drone-to-drone strike using vision only", mission: "Strike & Intercept" },
  { title: "Drone hits a ground target from the air", mission: "Strike & Intercept" },
  { title: "Ground-launched interceptor hits an aerial target", mission: "Strike & Intercept" },
  { title: "Autonomous buggy runs open terrain", mission: "Ground Autonomy" },
  { title: "Multi-drone swarm flies a coordinated mission", mission: "Swarm" },
];

export const statement = {
  eyebrow: "Where we are",
  lines: ["Five systems tested.", "One team, one approach."],
  body: "Each was built and flown on its own. We are now bringing them onto a single shared software core, ARISMONO.",
} as const;

export const roadmap = [
  { status: "In development", title: "ARISMONO shared core", body: "All five systems on one software stack." },
  { status: "In testing", title: "Learned control (RL)", body: "Policies trained in simulation, flown on hardware." },
  { status: "Next", title: "Full-size ground vehicle", body: "The buggy's autonomy, moved up to a full-size vehicle." },
] as const;

/* ------------------------------------------------------------------ */
/* The problem                                                         */
/* ------------------------------------------------------------------ */

export const problems = [
  {
    id: "link",
    eyebrow: "Link jammed",
    title: "Cut the link, and the mission goes on.",
    body: "The decisions are made on board, so there is no radio link to jam or spoof.",
  },
  {
    id: "navigation",
    eyebrow: "GPS jammed",
    title: "Jam GPS, and it still knows where it is.",
    body: "Camera and motion sensors read position from the ground itself, not from satellites.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* ARISMONO                                                            */
/* ------------------------------------------------------------------ */

export const product = {
  name: "ARISMONO",
  headline: "The software-defined brain.",
  body: "A hardware-agnostic cognitive layer for autonomous systems. Spatial logic and target tracking are computed entirely at the edge from visual and inertial (IMU) inputs, with no GPS, radio or radar dependency.",
} as const;

export const cognitiveLayers = [
  {
    index: "01",
    title: "Perception",
    body: "Fuses raw sensor feeds, including thermal, visible and depth, at high speed.",
  },
  { index: "02", title: "Interpretation", body: "Decodes visual semantics and identifies tactical hazard profiles." },
  { index: "03", title: "Decision", body: "Executes local task planning and dynamic routing in real time." },
  { index: "04", title: "Action", body: "Drives physical attitude actuators using predictive control laws." },
  { index: "05", title: "Communication", body: "Coordinates multi-agent consensus through distributed swarming." },
] as const;

export const platforms = [
  { code: "UAV", title: "Unmanned aerial vehicles" },
  { code: "UGV", title: "Unmanned ground vehicles" },
  { code: "USV", title: "Unmanned surface vehicles" },
  { code: "ROBOTICS", title: "Robotic platforms" },
] as const;

/* ------------------------------------------------------------------ */
/* Technology — three missions                                        */
/* ------------------------------------------------------------------ */

export type SystemMedia = "interceptor" | "rover" | "swarm";

export type System = {
  id: string;
  index: string;
  title: string;
  kicker: string;
  /** One-line card summary */
  body: string;
  /** The headline claim, used as the page lead and the home block title */
  tagline: string;
  overview: readonly string[];
  capabilities: readonly string[];
  media: SystemMedia;
  /** Headline numbers, shown on the home page once confirmed, e.g. { value: "40 m/s", label: "closing speed" } */
  figures: readonly { value: string; label: string }[];
};

export const technology: readonly System[] = [
  {
    id: "strike-intercept",
    index: "01",
    title: "Strike & Intercept",
    kicker: "Air · camera-guided",
    body: "Camera-guided hits. No radar, no GPS.",
    tagline: "Locks on with a camera. Hits without radar.",
    overview: [
      "Tested drone-to-drone, drone-to-ground and ground-launched against aerial targets.",
      "Target lock and terminal guidance come from the onboard camera alone: no radar and no GPS.",
    ],
    capabilities: [
      "Camera-only target lock",
      "Drone-to-drone strike",
      "Drone-to-ground strike",
      "Ground-launched interceptor",
    ],
    media: "interceptor",
    figures: [],
  },
  {
    id: "ground-autonomy",
    index: "02",
    title: "Ground Autonomy",
    kicker: "Ground · small-scale buggy",
    body: "Drives itself, fast, off-road.",
    tagline: "Finds its own way across open ground, at speed.",
    overview: [
      "Proven on a small-scale fast buggy that drives open terrain on its own.",
      "Built to move up to full-size vehicles.",
    ],
    capabilities: ["Autonomous driving", "Open terrain, off-road", "Small-scale buggy today", "Full-size vehicle next"],
    media: "rover",
    figures: [],
  },
  {
    id: "swarm",
    index: "03",
    title: "Swarm",
    kicker: "Air · multi-drone",
    body: "Many drones, one mission.",
    tagline: "Several drones. One mission. No central controller.",
    overview: [
      "Several drones flown together on a single coordinated mission.",
      "There is no central controller: the drones share the work between themselves.",
    ],
    capabilities: ["Formation flight", "One shared mission", "No central controller", "Computed on board"],
    media: "swarm",
    figures: [],
  },
];

/* ------------------------------------------------------------------ */
/* Company                                                             */
/* ------------------------------------------------------------------ */

export type Person = { name: string; role: string; focus: string };

/** Names and roles only — no photos, as requested. */
export const team: readonly Person[] = [
  {
    name: "Nitimaan Mathur",
    role: "Chief Executive Officer",
    focus:
      "Ex-DRDO. Nanomaterials and mission-critical military systems; leads commercial strategy and deep-tech vision.",
  },
  {
    name: "Bhavik Jain",
    role: "Chief Technology Officer",
    focus: "Roboticist across UAV and UGV controls; formerly robotics R&D at IIT Bombay’s e-Yantra Lab.",
  },
  {
    name: "Gulshan Sharma",
    role: "Chief Operating Officer",
    focus: "Ex-ISRO (NRSC) research scientist; cartographic systems and neural segmentation of satellite imagery.",
  },
  {
    name: "Gaurav Gupta",
    role: "Chief Business Architect (CXO)",
    focus: "Shri Ram College of Commerce alumnus; venture-scaling architect.",
  },
  {
    name: "Aashima Mathur",
    role: "Chief Legal Officer",
    focus: "Corporate law and litigation; defence procurement, IP filings and compliance.",
  },
];

export const backers = [
  { name: "IIMA Ventures" },
  { name: "RVCF" },
  { name: "SIDBI" },
  { name: "ACICVGU-GAURAV" },
] as const;

/* ------------------------------------------------------------------ */
/* Careers                                                             */
/* ------------------------------------------------------------------ */

export const workAreas = [
  "Robotics & UAV/UGV control",
  "Computer vision & perception",
  "Edge AI & embedded systems",
  "Swarm & multi-agent systems",
  "Simulation, test & field engineering",
  "Mechanical & electronics design",
  "Design, business & legal",
] as const;

export type Position = { title: string; team: string; location: string; type: string; href?: string };

/** Open roles. Leave empty until real vacancies exist — the page then shows a general application card. */
export const positions: Position[] = [];

export const process = [
  { step: "01", title: "Apply", body: "Send us your background and the work you are proudest of." },
  { step: "02", title: "Conversation", body: "A first discussion about your experience and what you want to build." },
  { step: "03", title: "Technical deep-dive", body: "Work through a problem relevant to the role with the team." },
  { step: "04", title: "Decision", body: "A clear, timely answer from us either way." },
] as const;

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export type NavChild = { label: string; to: string; blurb: string; index: string };
export type NavItem = { label: string; to: string; blurb?: string; children?: readonly NavChild[] };

export const nav: readonly NavItem[] = [
  {
    label: "Technology",
    to: "/technology",
    blurb: "ARISMONO and the three missions built on it.",
    children: [
      { label: product.name, to: "/technology/arismono", blurb: product.headline, index: "00" },
      ...technology.map((t) => ({ label: t.title, to: `/technology/${t.id}`, blurb: t.tagline, index: t.index })),
    ],
  },
  { label: "About Us", to: "/about" },
  { label: "Join Us", to: "/join-us" },
];
