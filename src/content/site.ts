/**
 * SITE CONTENT
 * ------------------------------------------------------------------
 * All company copy lives here (and in pages.ts). It is taken from the
 * company's web deck. Numeric market and performance claims are left
 * out on purpose until the company confirms them for publication.
 */

export const site = {
  name: "Kapxha Dynamics",
  legalName: "Kapxha Dynamics Private Limited",
  registration: "DIPP169920",
  tagline: "A mind for the machine.",
  strapline: "The cognitive core for autonomous systems.",
  description:
    "Kapxha Dynamics builds ARISMONO, a hardware-agnostic cognitive layer that gives defence robotics on-board autonomy. Based in Jaipur, India.",
  url: "https://nitimaan-website.vercel.app", // update when the final domain is live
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
    eyebrow: "Physical intelligence for defence robotics",
    lines: ["A mind for", "the machine."],
    body: "The cognitive core for autonomous systems: a hardware-agnostic software brain that runs on the platform itself.",
  },
  {
    eyebrow: "Nano swarm",
    lines: ["Many aircraft.", "One mind."],
    body: "Graph-based multi-agent consensus coordinates roles across a decentralised, self-healing mesh.",
  },
  {
    eyebrow: "Platform agnostic",
    lines: ["One core.", "Any body."],
    body: "ARISMONO is designed to install on existing commercial or military-grade hardware, turning passive platforms into reasoning agents.",
  },
] as const;

/* ------------------------------------------------------------------ */
/* The problem                                                         */
/* ------------------------------------------------------------------ */

export const problems = [
  {
    id: "tether",
    eyebrow: "The human tether",
    title: "Remote-controlled systems are fragile.",
    body: "Most tactical unmanned aerial and ground vehicles still depend on human operators and radio links. If the connection is cut or spoofed, the platform is lost or fails its mission.",
    points: ["Manual dependency", "Human latency slows operations", "A link that can be cut or spoofed"],
  },
  {
    id: "blackout",
    eyebrow: "The contested blackout",
    title: "Jamming breaks navigation.",
    body: "Where GNSS and GPS are actively jammed, conventional autonomy drifts, loses navigation and loses the target. Continuous radio emissions also give away both the platform and the operator.",
    points: ["GNSS and GPS jamming", "Drift and target loss", "RF emissions that can be traced"],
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
  { index: "01", title: "Perception", body: "Fuses raw sensor feeds, including thermal, visible and depth, at high speed." },
  { index: "02", title: "Interpretation", body: "Decodes visual semantics and identifies tactical hazard profiles." },
  { index: "03", title: "Decision", body: "Executes local task planning and dynamic routing in real time." },
  { index: "04", title: "Action", body: "Drives physical attitude actuators using predictive control laws." },
  { index: "05", title: "Adaptation", body: "Self-heals and retrains neural weights to handle loss of field of view or thrust." },
  { index: "06", title: "Communication", body: "Coordinates multi-agent consensus through distributed swarming." },
] as const;

export const platforms = [
  { code: "UAV", title: "Unmanned aerial vehicles" },
  { code: "UGV", title: "Unmanned ground vehicles" },
  { code: "USV", title: "Unmanned surface vehicles" },
  { code: "ROBOTICS", title: "Robotic platforms" },
] as const;

/* ------------------------------------------------------------------ */
/* Technology — four portable systems                                  */
/* ------------------------------------------------------------------ */

export type SystemMedia = "mind" | "interceptor" | "rover" | "swarm";

export type System = {
  id: string;
  index: string;
  title: string;
  kicker: string;
  /** One-line card summary */
  body: string;
  tagline: string;
  overview: readonly string[];
  capabilities: readonly string[];
  media: SystemMedia;
};

export const technology: readonly System[] = [
  {
    id: "autonomous-mind",
    index: "01",
    title: "The Autonomous Mind",
    kicker: "Visual autonomy module",
    body: "A software-first visual autonomy module that identifies the offset between the intended target and the weapon hit.",
    tagline: "Air-to-surface weapon correction without LRF, LiDAR or radar.",
    overview: [
      "A software-first visual autonomy module that runs locally on NVIDIA companion boards.",
      "It identifies the offset between the actual target and the weapon hit, including missiles, strafing and gravity bombs.",
    ],
    capabilities: [
      "Software-first module",
      "Runs locally on NVIDIA companion boards",
      "Visual offset identification",
      "No LRF, LiDAR or radar",
    ],
    media: "mind",
  },
  {
    id: "portable-interceptor",
    index: "02",
    title: "Portable Interceptor",
    kicker: "Air-defence ecosystem",
    body: "A shoulder-mounted dual-silo launcher that lets one soldier lock on to and intercept aerial threats.",
    tagline: "A shoulder-mounted air-defence ecosystem.",
    overview: [
      "A shoulder-mounted dual-silo launcher.",
      "It enables a single frontline soldier to lock a target, launch low-cost interceptors and neutralise dynamic aerial threats.",
    ],
    capabilities: ["Dual-tube silo launcher", "Pocket GCS interface", "Visual-servoing tracking", "Low-cost interceptors"],
    media: "interceptor",
  },
  {
    id: "tactical-rover",
    index: "03",
    title: "Tactical Rover",
    kicker: "Sovereign recon crawler · UGV",
    body: "A rugged all-terrain ground vehicle that builds real-time 3D maps under complete radio silence.",
    tagline: "Reconnaissance under complete radio silence.",
    overview: [
      "A rugged, all-terrain ground vehicle with advanced tubular roll-cage engineering.",
      "It uses near-infrared depth sensors to construct real-time 3D point-cloud maps under complete RF silence.",
    ],
    capabilities: ["All-terrain high climbs", "3D point-cloud mapping", "Obstacle-dodging logic", "Offline target search"],
    media: "rover",
  },
  {
    id: "nano-swarm",
    index: "04",
    title: "Nano Swarm Kits",
    kicker: "Collaborative encirclement",
    body: "Packable, palm-sized swarms that coordinate their own roles through multi-agent consensus.",
    tagline: "Palm-sized swarms that organise themselves.",
    overview: [
      "Packable, palm-sized swarms executing graph-based multi-agent consensus algorithms.",
      "They coordinate roles autonomously to clear interiors, map signal blackouts and eliminate local hazards.",
    ],
    capabilities: [
      "Backpack deployable",
      "Decentralised mesh communications",
      "Collective task partitioning",
      "Self-healing swarm topologies",
    ],
    media: "swarm",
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
    focus: "Ex-DRDO. Nanomaterials and mission-critical military systems; leads commercial strategy and deep-tech vision.",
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
  { name: "IIM Lucknow (EIC)" },
  { name: "SIDBI" },
  { name: "IIT Indore (DRISHTI CPS)" },
] as const;

/* ------------------------------------------------------------------ */
/* Careers                                                             */
/* ------------------------------------------------------------------ */

export const whyJoin = [
  {
    title: "Real hardware, real consequences",
    body: "Your work leaves the screen. It moves, gets tested outdoors, and has to work.",
  },
  {
    title: "Hardware and software together",
    body: "Engineers here work across disciplines, close to the full system rather than a single layer.",
  },
  {
    title: "Hard problems, high standards",
    body: "Autonomy without GPS or a radio link leaves nowhere to hide. We value rigour and honest testing.",
  },
  {
    title: "Built in India",
    body: "A chance to help build serious defence robotics technology from Jaipur.",
  },
] as const;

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
    blurb: "ARISMONO, and four portable systems built on autonomy.",
    children: [
      { label: product.name, to: "/technology/arismono", blurb: product.headline, index: "00" },
      ...technology.map((t) => ({ label: t.title, to: `/technology/${t.id}`, blurb: t.tagline, index: t.index })),
    ],
  },
  { label: "About Us", to: "/about" },
  { label: "Join Us", to: "/join-us" },
];
