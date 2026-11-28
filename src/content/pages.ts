/** Supporting page copy: principles, enquiry types and FAQs. */

export const principles = [
  {
    title: "Software first",
    body: "Others build customised hardware. We build virtually trained minds, and decouple autonomy from the machine that carries it.",
  },
  {
    title: "Platform agnostic",
    body: "One cognitive core, designed to install on existing aerial, ground, surface and robotic platforms.",
  },
  {
    title: "Computed at the edge",
    body: "Spatial logic and tracking run on board from visual and inertial inputs, with no GPS, radio or radar dependency.",
  },
  {
    title: "Radio silent",
    body: "Without a continuous data link, there is far less to jam, sniff or trace back to an operator.",
  },
] as const;

export const inquiryTypes = [
  { id: "general", label: "General enquiry" },
  { id: "partnership", label: "Partnership or collaboration" },
  { id: "product", label: "Technology enquiry" },
  { id: "press", label: "Press & media" },
  { id: "careers", label: "Careers" },
] as const;

export const joinFaqs = [
  {
    q: "How do I send my application?",
    a: "Choose an area above. Your email app opens with the subject filled in: add a few lines about yourself, attach your CV and send. If nothing opens, copy the address and write to us directly.",
  },
  {
    q: "What if no area fits me?",
    a: "Choose “Something else”. Tell us what you do best and what you would like to work on.",
  },
  {
    q: "What kind of background do you look for?",
    a: "Robotics, computer vision, embedded and software engineers, researchers and designers. Curiosity and rigour matter more than a particular title.",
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
    a: "Yes. Our Join Us page also covers how hiring works and how to apply directly.",
  },
] as const;
