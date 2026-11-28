/**
 * PAGE CONTENT (company, newsroom, contact, FAQ, methods)
 * ------------------------------------------------------------------
 * Same rules as site.ts: describe the approach, never invent facts.
 * Arrays that are empty render a tidy "coming soon" state instead.
 */
import type { SceneName } from "./site";

/** How we work — shown on Company and the Home page. */
export const principles = [
  {
    title: "Engineer the whole system",
    body: "Structure, electronics, software and autonomy are designed together, because that is how aircraft actually fail or succeed.",
  },
  {
    title: "Test in the real world",
    body: "Simulation and bench work come first, but flight is the final judge. We would rather learn on the test field than in the customer's.",
  },
  {
    title: "Be honest about limits",
    body: "We say what a system can and cannot do, and we publish what we learned, including when it did not work.",
  },
  {
    title: "Build for the long term",
    body: "Serious aerospace technology takes patience. We choose durable design over quick demonstrations.",
  },
] as const;

/** From concept to flight. */
export const buildProcess = [
  { step: "01", title: "Define", body: "Start from the mission and the constraints that actually matter." },
  { step: "02", title: "Design", body: "Mechanical, electrical and software design done side by side." },
  { step: "03", title: "Simulate & bench-test", body: "Find problems before the aircraft ever leaves the ground." },
  { step: "04", title: "Fly & measure", body: "Field testing with logged data and an honest review afterwards." },
  { step: "05", title: "Refine", body: "Feed what was learned straight back into the design." },
] as const;

/** Research method — shown on the Research page. */
export const researchMethod = [
  { step: "01", title: "Question", body: "A specific, testable question about how an aircraft should behave." },
  { step: "02", title: "Model", body: "Capture it in simulation so ideas are cheap to try and easy to compare." },
  { step: "03", title: "Bench", body: "Move to hardware on the bench, with real sensors and real timing." },
  { step: "04", title: "Flight", body: "Test outdoors, record everything and review it with the team." },
  { step: "05", title: "Share", body: "Write down what we learned, so the next attempt starts further along." },
] as const;

export type Person = {
  name: string;
  role: string;
  bio: string;
  photo?: string | null;
  linkedin?: string;
};

/** Leadership / founders. Leave empty until profiles are supplied. */
export const people: Person[] = [];

export type Publication = {
  title: string;
  venue: string;
  authors: string;
  year: string;
  href?: string;
};

/** Papers, preprints, patents. Leave empty until there is something to list. */
export const publications: Publication[] = [];

export type NewsItem = {
  slug: string;
  category: "Press" | "Product" | "Engineering" | "Company";
  title: string;
  excerpt: string;
  date: string | null;
  source?: string;
  href?: string;
  scene: SceneName;
  placeholder?: boolean;
};

/** Newsroom entries, newest first. Remove `placeholder` for real entries. */
export const newsItems: NewsItem[] = [
  {
    slug: "news-placeholder-1",
    category: "Company",
    title: "Company announcement headline goes here",
    excerpt: "A short summary of an announcement, milestone or partnership will appear in this space.",
    date: null,
    scene: "orbit",
    placeholder: true,
  },
  {
    slug: "news-placeholder-2",
    category: "Product",
    title: "Product update headline goes here",
    excerpt: "Details of a new capability, release or demonstration, written for a general audience.",
    date: null,
    scene: "grid",
    placeholder: true,
  },
  {
    slug: "news-placeholder-3",
    category: "Engineering",
    title: "Engineering update headline goes here",
    excerpt: "A look behind the scenes at a test campaign, a design decision or a hard problem solved.",
    date: null,
    scene: "contours",
    placeholder: true,
  },
  {
    slug: "news-placeholder-4",
    category: "Press",
    title: "Press coverage headline goes here",
    excerpt: "Coverage of Nitimaan from the media will be listed here with the outlet and date.",
    date: null,
    source: "Outlet name",
    scene: "path",
    placeholder: true,
  },
];

export const newsCategories = ["All", "Company", "Product", "Engineering", "Press"] as const;

export const inquiryTypes = [
  { id: "general", label: "General enquiry" },
  { id: "partnership", label: "Partnership or collaboration" },
  { id: "product", label: "Product or solution enquiry" },
  { id: "press", label: "Press & media" },
  { id: "careers", label: "Careers" },
] as const;

export const joinFaqs = [
  {
    q: "Do I have to apply to a specific role?",
    a: "No. If you do not see a role that fits, send a general application. Tell us what you do best and what you would like to work on.",
  },
  {
    q: "What kind of background do you look for?",
    a: "A mix: aerospace and mechanical engineers, embedded and software engineers, roboticists, researchers and designers. Curiosity and rigour matter more than a particular title.",
  },
  {
    q: "What should I include in my application?",
    a: "A short note about yourself and links to work you are proud of: a project, a repository, a paper, a build. Real work tells us more than a long CV.",
  },
  {
    q: "How long does the process take?",
    a: "We aim to keep it short and to give a clear answer either way. The steps are listed above.",
  },
] as const;

export const contactFaqs = [
  {
    q: "Who should I write to about a partnership?",
    a: "Choose “Partnership or collaboration” in the form, and tell us a little about what you have in mind and your organisation.",
  },
  {
    q: "I am a journalist. Where do I start?",
    a: "Choose “Press & media”. Include your outlet and deadline so the right person can reply.",
  },
  {
    q: "Can I ask about careers here?",
    a: "Yes, but our Join Us page covers how hiring works and how to apply directly.",
  },
] as const;

/** Generic delivery workflow shown on solution pages. */
export const solutionSteps = [
  { step: "01", title: "Scope", body: "Understand the site, the question being asked and the constraints on the flight." },
  { step: "02", title: "Plan", body: "Design the mission, the route and the safeguards before anything leaves the ground." },
  { step: "03", title: "Fly", body: "Run the mission autonomously, with an operator supervising and fallbacks defined." },
  { step: "04", title: "Deliver", body: "Turn what was captured into information that supports a decision." },
] as const;
