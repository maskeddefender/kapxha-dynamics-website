/**
 * SITE CONTENT
 * ------------------------------------------------------------------
 * All copy that is likely to change lives here (and in pages.ts).
 * Nothing in these files is a confirmed company fact unless Nitimaan
 * has supplied it: copy describes *how we approach* the work, never
 * invented clients, specifications, certifications or statistics.
 * Items marked `placeholder: true` are stand-ins for real content.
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
    pressEmail: "press@nitimaan.example",
    location: null as string | null, // e.g. "Bengaluru, India"
  },
  social: [] as { label: string; href: string }[], // e.g. { label: "LinkedIn", href: "https://…" }
};

export type SceneName = "terrain" | "grid" | "orbit" | "contours" | "path";

/* ------------------------------------------------------------------ */
/* Technology                                                          */
/* ------------------------------------------------------------------ */

export type Technology = {
  id: string;
  index: string;
  title: string;
  /** One-line card summary */
  body: string;
  /** Short statement used as the detail-page headline context */
  tagline: string;
  overview: readonly string[];
  capabilities: readonly { title: string; body: string }[];
  /** ids of research areas (researchAreas[].index) that relate to this */
  research: readonly string[];
  media: "uas" | "flight" | "control" | "software" | "engineering";
};

export const technology: readonly Technology[] = [
  {
    id: "uas",
    index: "01",
    title: "Unmanned Aerial Systems",
    body: "Airframes and platforms engineered as complete systems — structure, propulsion, power and payload considered together.",
    tagline: "The aircraft, designed as one system.",
    overview: [
      "A drone is not a frame with parts attached to it. Structure, propulsion, power and payload constrain one another, so we design them together and make the trade-offs deliberately.",
      "Weight, endurance, vibration, serviceability and manufacturability are design inputs from the first sketch, not problems to be patched later.",
    ],
    capabilities: [
      {
        title: "Airframe & structures",
        body: "Load paths, materials and geometry chosen for the mission, with attention to weight, stiffness and ease of repair.",
      },
      {
        title: "Propulsion & power",
        body: "Motors, propellers and energy storage matched as a system, so efficiency and thrust margins are understood rather than assumed.",
      },
      {
        title: "Payload integration",
        body: "Mounting, power and data interfaces planned up front so sensors and tools can be added without redesigning the aircraft.",
      },
    ],
    research: ["05"],
    media: "uas",
  },
  {
    id: "flight",
    index: "02",
    title: "Autonomous Flight",
    body: "Systems that perceive, decide and act, so aircraft can carry out missions with minimal human intervention.",
    tagline: "Aircraft that perceive, decide and act.",
    overview: [
      "Autonomy is the ability to carry out a mission when no one is steering. That means sensing the world, deciding what to do about it and acting, continuously and safely.",
      "We build autonomy in layers, with clear behaviour at every level and defined fallbacks for when conditions change.",
    ],
    capabilities: [
      {
        title: "Perception",
        body: "Making sense of onboard sensor data to understand position, surroundings and obstacles.",
      },
      {
        title: "Planning & navigation",
        body: "Turning a mission goal into a flyable route, and re-planning when reality differs from the plan.",
      },
      {
        title: "Mission logic & safeguards",
        body: "Explicit states, limits and fallback behaviour, so the aircraft acts predictably when something goes wrong.",
      },
    ],
    research: ["01", "03"],
    media: "flight",
  },
  {
    id: "control",
    index: "03",
    title: "Intelligent Control Systems",
    body: "Flight control and onboard computing designed for stability, precision and predictable behaviour.",
    tagline: "Precision you can predict.",
    overview: [
      "Control is what turns an aircraft's intent into smooth, stable motion. It depends on knowing the vehicle's state accurately and acting on it quickly and consistently.",
      "We design estimation, control and the electronics beneath them together, so behaviour can be analysed, tested and trusted.",
    ],
    capabilities: [
      {
        title: "State estimation",
        body: "Fusing sensor measurements into a reliable picture of attitude, velocity and position.",
      },
      {
        title: "Control laws",
        body: "Controllers tuned for stability and precise tracking across payloads, wind and flight regimes.",
      },
      {
        title: "Onboard computing & avionics",
        body: "Flight computers, power distribution and wiring designed for reliability and for testability.",
      },
    ],
    research: ["02", "05"],
    media: "control",
  },
  {
    id: "software",
    index: "04",
    title: "Drone Software",
    body: "The software layer that connects hardware, autonomy and operators — built to be dependable in the field.",
    tagline: "The layer that holds it together.",
    overview: [
      "Software connects the aircraft, its autonomy and the people operating it. In the field it has to be dependable first and clever second.",
      "We treat software as part of the aircraft: versioned, tested against simulation and hardware, and designed to fail in understandable ways.",
    ],
    capabilities: [
      {
        title: "Flight & ground software",
        body: "Software that runs aboard the aircraft and on the ground, kept consistent and testable.",
      },
      {
        title: "Operator tools",
        body: "Interfaces for planning, monitoring and reviewing missions that stay clear under pressure.",
      },
      {
        title: "Data & integration",
        body: "Interfaces designed so flight data and results can connect to the systems people already use.",
      },
    ],
    research: ["03", "04"],
    media: "software",
  },
  {
    id: "engineering",
    index: "05",
    title: "Advanced Engineering",
    body: "Mechanical, electrical and embedded engineering practised with discipline from first prototype to field test.",
    tagline: "Discipline, from prototype to field.",
    overview: [
      "Good aircraft come from ordinary habits done well: clear requirements, careful design, honest testing and a willingness to change the design when the evidence says so.",
      "Mechanical, electrical and embedded engineers work side by side, close to the full system rather than a single layer of it.",
    ],
    capabilities: [
      {
        title: "Mechanical design",
        body: "Structures, mechanisms and enclosures designed for the loads, environment and the people who will maintain them.",
      },
      {
        title: "Electronics & embedded",
        body: "Circuit design and firmware developed with the airframe and software, not after them.",
      },
      {
        title: "Test & validation",
        body: "Bench, simulation and flight testing used to find problems early and to prove fixes with evidence.",
      },
    ],
    research: ["05"],
    media: "engineering",
  },
];

/* ------------------------------------------------------------------ */
/* Solutions (applications)                                            */
/* ------------------------------------------------------------------ */

export type Solution = {
  id: string;
  index: string;
  title: string;
  body: string;
  tagline: string;
  challenge: string;
  approach: string;
  outcomes: readonly { title: string; body: string }[];
  technologies: readonly string[];
  media: "inspection" | "agriculture" | "mapping" | "response" | "logistics" | "defence";
  /** true until Nitimaan confirms this is a focus area */
  pending?: boolean;
};

export const solutions: readonly Solution[] = [
  {
    id: "inspection",
    index: "01",
    title: "Infrastructure Inspection",
    body: "Reaching assets that are difficult, slow or unsafe to inspect on the ground.",
    tagline: "See the asset without putting people at risk.",
    challenge:
      "Towers, bridges, pipelines and industrial structures are hard to reach. Traditional inspection can be slow, costly and exposes people to height and hazard.",
    approach:
      "Aircraft that can hold a precise, repeatable position near a structure and capture consistent imagery, so condition can be compared over time and issues spotted early.",
    outcomes: [
      { title: "Safer access", body: "Fewer people working at height or near live equipment." },
      { title: "Repeatable captures", body: "Consistent flight paths make change over time easy to see." },
      { title: "Faster decisions", body: "Clear aerial evidence reaches the people who must act on it sooner." },
    ],
    technologies: ["uas", "control", "software"],
    media: "inspection",
  },
  {
    id: "agriculture",
    index: "02",
    title: "Agriculture",
    body: "Observing large areas of land quickly and consistently across a growing season.",
    tagline: "A clearer view of the whole field.",
    challenge:
      "Crop condition varies across a field and through a season, and walking the land is slow. Problems are easier to fix when they are seen early.",
    approach:
      "Autonomous survey flights that cover land systematically and repeat on a schedule, turning aerial data into a picture farmers and agronomists can use.",
    outcomes: [
      { title: "Wide coverage", body: "Large areas observed in a single, planned mission." },
      { title: "Season-long consistency", body: "The same route flown again so changes are comparable." },
      { title: "Usable information", body: "Data presented in a form that supports a decision." },
    ],
    technologies: ["flight", "uas", "software"],
    media: "agriculture",
  },
  {
    id: "mapping",
    index: "03",
    title: "Mapping & Surveying",
    body: "Capturing terrain and sites from the air as a foundation for planning and measurement.",
    tagline: "Accurate terrain, captured from above.",
    challenge:
      "Planning and construction depend on an accurate understanding of the ground. Gathering it on foot takes time and can miss detail.",
    approach:
      "Planned, automated flights that capture overlapping data over a site, so terrain and structures can be reconstructed and measured.",
    outcomes: [
      { title: "Complete coverage", body: "Planned flight patterns leave fewer gaps." },
      { title: "Measurable results", body: "Aerial data that supports planning and quantity work." },
      { title: "Quicker site capture", body: "Less time on site for the people who need the map." },
    ],
    technologies: ["flight", "control", "software"],
    media: "mapping",
  },
  {
    id: "response",
    index: "04",
    title: "Public Safety & Response",
    body: "Giving responders an aerial view when speed and situational awareness matter.",
    tagline: "Situational awareness when it matters most.",
    challenge:
      "In an emergency, responders often decide with incomplete information about terrain, access and conditions.",
    approach:
      "Aircraft that can be launched quickly and fly with minimal operator workload, so a clear aerial picture is available early in the response.",
    outcomes: [
      { title: "A view from above", body: "Terrain and access visible before people are committed." },
      { title: "Low operator burden", body: "Autonomy reduces what the operator must manage in the moment." },
      { title: "Shared picture", body: "One consistent view for teams working together." },
    ],
    technologies: ["flight", "uas", "software"],
    media: "response",
  },
  {
    id: "logistics",
    index: "05",
    title: "Logistics & Delivery",
    body: "Moving light payloads between points that are slow or hard to reach by road.",
    tagline: "Light payloads, point to point.",
    challenge:
      "Remote sites, difficult terrain and congested routes make moving small, important items slow and unpredictable.",
    approach:
      "Autonomous aircraft with payload interfaces designed in from the start, flying planned routes with defined safeguards.",
    outcomes: [
      { title: "Direct routes", body: "Flight paths that are not bound to roads." },
      { title: "Predictable operation", body: "Planned missions with explicit fallback behaviour." },
      { title: "Integrated payloads", body: "Mechanical and data interfaces planned with the airframe." },
    ],
    technologies: ["uas", "flight", "control"],
    media: "logistics",
    pending: true,
  },
  {
    id: "defence",
    index: "06",
    title: "Defence & Security",
    body: "Aerial and autonomous systems for security and surveillance roles, where reliability is non-negotiable.",
    tagline: "Reliable systems for demanding roles.",
    challenge:
      "Security and defence users need aircraft that behave predictably in difficult conditions and that can be trusted with demanding tasks.",
    approach:
      "The same engineering discipline applied throughout: systems designed whole, tested honestly and built to degrade safely.",
    outcomes: [
      { title: "Dependable behaviour", body: "Defined modes and safeguards over improvisation." },
      { title: "Rigorous testing", body: "Evidence gathered before capability is claimed." },
      { title: "Responsible development", body: "Clear principles on how and where the technology is used." },
    ],
    technologies: ["flight", "control", "engineering"],
    media: "defence",
    pending: true,
  },
];

/* ------------------------------------------------------------------ */
/* Research                                                            */
/* ------------------------------------------------------------------ */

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
  scene: SceneName;
  /** Article paragraphs. Placeholder stories show a notice instead. */
  body?: readonly string[];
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

/* ------------------------------------------------------------------ */
/* Careers                                                             */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/* Navigation (derived, so menus never drift from the pages)           */
/* ------------------------------------------------------------------ */

export type NavChild = { label: string; to: string; blurb: string; index: string };
export type NavItem = {
  label: string;
  to: string;
  blurb?: string;
  children?: readonly NavChild[];
};

export const nav: readonly NavItem[] = [
  {
    label: "Technology",
    to: "/technology",
    blurb: "Five disciplines, engineered as one system.",
    children: technology.map((t) => ({ label: t.title, to: `/technology/${t.id}`, blurb: t.tagline, index: t.index })),
  },
  {
    label: "Solutions",
    to: "/solutions",
    blurb: "Where autonomous flight does the work.",
    children: solutions.map((s) => ({ label: s.title, to: `/solutions/${s.id}`, blurb: s.tagline, index: s.index })),
  },
  { label: "Research", to: "/research" },
  { label: "Company", to: "/company" },
  { label: "Newsroom", to: "/newsroom" },
  { label: "Join Us", to: "/join-us" },
];
