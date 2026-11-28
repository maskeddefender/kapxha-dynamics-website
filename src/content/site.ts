/**
 * SITE CONTENT
 * ------------------------------------------------------------------
 * All copy that is likely to change lives here. Items marked
 * `placeholder: true` are NOT confirmed company facts — replace them
 * once Nitimaan supplies final content.
 */

export const site = {
  name: "Nitimaan",
  tagline: "Engineering Intelligent Flight.",
  description:
    "Nitimaan is an Indian drone and autonomous systems company building advanced aerial systems through precision engineering, intelligent software and autonomous technology.",
  contact: {
    // TODO: replace with real addresses (these are reserved .example placeholders)
    email: "hello@nitimaan.example",
    careersEmail: "careers@nitimaan.example",
    location: null as string | null, // e.g. "Bengaluru, India"
  },
  social: [] as { label: string; href: string }[], // e.g. { label: "LinkedIn", href: "https://…" }
};

export const nav = [
  { label: "Home", to: "/" },
  { label: "Research", to: "/research" },
  { label: "Join Us", to: "/join-us" },
] as const;

export const technology = [
  {
    id: "uas",
    index: "01",
    title: "Unmanned Aerial Systems",
    body: "Airframes and platforms engineered as complete systems — structure, propulsion, power and payload considered together.",
    media: "uas",
  },
  {
    id: "flight",
    index: "02",
    title: "Autonomous Flight",
    body: "Systems that perceive, decide and act, so aircraft can carry out missions with minimal human intervention.",
    media: "flight",
  },
  {
    id: "control",
    index: "03",
    title: "Intelligent Control Systems",
    body: "Flight control and onboard computing designed for stability, precision and predictable behaviour.",
    media: "control",
  },
  {
    id: "software",
    index: "04",
    title: "Drone Software",
    body: "The software layer that connects hardware, autonomy and operators — built to be dependable in the field.",
    media: "software",
  },
  {
    id: "engineering",
    index: "05",
    title: "Advanced Engineering",
    body: "Mechanical, electrical and embedded engineering practised with discipline from first prototype to field test.",
    media: "engineering",
  },
] as const;

export const applications = [
  {
    id: "inspection",
    title: "Infrastructure Inspection",
    body: "Reaching assets that are difficult, slow or unsafe to inspect on the ground.",
    media: "inspection",
  },
  {
    id: "agriculture",
    title: "Agriculture",
    body: "Observing large areas of land quickly and consistently across a growing season.",
    media: "agriculture",
  },
  {
    id: "mapping",
    title: "Mapping & Surveying",
    body: "Capturing terrain and sites from the air as a foundation for planning and measurement.",
    media: "mapping",
  },
  {
    id: "response",
    title: "Public Safety & Response",
    body: "Giving responders an aerial view when speed and situational awareness matter.",
    media: "response",
  },
] as const;

export const researchAreas = [
  {
    index: "01",
    title: "Autonomous Systems",
    body: "How aerial vehicles perceive their environment, plan, and execute missions with limited human input.",
    tags: ["Perception", "Planning", "Mission logic"],
  },
  {
    index: "02",
    title: "Flight Control",
    body: "Estimation and control methods that keep aircraft stable and precise across changing conditions.",
    tags: ["Estimation", "Stability", "Control laws"],
  },
  {
    index: "03",
    title: "Robotics & AI",
    body: "Learning-based and classical approaches that give machines useful behaviour in the real world.",
    tags: ["Learning", "Vision", "Decision-making"],
  },
  {
    index: "04",
    title: "Aerial Intelligence",
    body: "Turning what an aircraft senses into information that people and systems can act on.",
    tags: ["Sensing", "Mapping", "Analysis"],
  },
  {
    index: "05",
    title: "Hardware & Software Integration",
    body: "The discipline of making electronics, structures and code behave as one dependable system.",
    tags: ["Embedded", "Avionics", "Testing"],
  },
] as const;

export type Story = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string | null;
  placeholder?: boolean;
  scene: "terrain" | "grid" | "orbit" | "contours" | "path";
};

/** Add real research stories here. Newest first. Remove `placeholder` for real entries. */
export const stories: Story[] = [
  {
    slug: "story-placeholder-1",
    category: "Engineering Note",
    title: "Research story title goes here",
    excerpt: "A short summary of an experiment, test campaign or engineering insight will appear in this space.",
    date: null,
    placeholder: true,
    scene: "grid",
  },
  {
    slug: "story-placeholder-2",
    category: "Field Test",
    title: "Field test write-up title goes here",
    excerpt: "Notes from flight testing — what was tried, what was learned, and what comes next.",
    date: null,
    placeholder: true,
    scene: "terrain",
  },
  {
    slug: "story-placeholder-3",
    category: "Technical Update",
    title: "Technical update title goes here",
    excerpt: "Progress on hardware, software or autonomy work, written for a technical audience.",
    date: null,
    placeholder: true,
    scene: "contours",
  },
];

export const whyJoin = [
  {
    title: "Real hardware, real consequences",
    body: "Your work leaves the screen. It flies, gets tested outdoors, and has to work.",
  },
  {
    title: "Hardware and software together",
    body: "Engineers here work across disciplines, close to the full system rather than a single layer.",
  },
  {
    title: "Hard problems, high standards",
    body: "We value rigour, careful testing and honest engineering over shortcuts.",
  },
  {
    title: "Built in India, for the world",
    body: "A chance to help build serious aerospace technology from India.",
  },
] as const;

export const workAreas = [
  "Aerospace & mechanical engineering",
  "Embedded systems & avionics",
  "Flight control & autonomy",
  "Software & AI",
  "Robotics & perception",
  "Test, operations & field engineering",
  "Design & communication",
] as const;

export type Position = {
  title: string;
  team: string;
  location: string;
  type: string;
  href?: string;
};

/**
 * Open roles. Leave empty until real vacancies exist — the page then shows a
 * general application card instead.
 */
export const positions: Position[] = [];

export const process = [
  { step: "01", title: "Apply", body: "Send us your background and the work you are proudest of." },
  { step: "02", title: "Conversation", body: "A first discussion about your experience and what you want to build." },
  { step: "03", title: "Technical deep-dive", body: "Work through a problem relevant to the role with the team." },
  { step: "04", title: "Decision", body: "A clear, timely answer from us either way." },
] as const;
