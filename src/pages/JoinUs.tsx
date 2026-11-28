import { useState } from "react";
import { Reveal, MaskLines } from "../components/Reveal";
import { Faq } from "../components/Faq";
import { usePageMeta } from "../hooks/usePageMeta";
import { joinFaqs } from "../content/pages";
import { positions, process, site, workAreas } from "../content/site";

const body = [
  "Name:",
  "",
  "A few lines about you:",
  "",
  "Work you are proud of (links to projects, code, papers or builds):",
  "",
  "Please attach your CV before sending.",
].join("\n");

/** Opens the visitor's email app with the subject and a short prompt already filled in. */
const applyHref = (subject: string) =>
  `mailto:${site.contact.email}?subject=${encodeURIComponent(`${subject} — Kapxha Dynamics`)}&body=${encodeURIComponent(body)}`;

const cards = [
  ...workAreas.map((area) => ({ title: area, subject: `Application: ${area}` })),
  { title: "Something else", subject: "General application" },
];

/** For visitors whose browser has no email app set up. */
function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2600);
  };
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <p className="text-[0.95rem] text-fog">
        No email app? Write to{" "}
        <span className="block select-all font-medium text-bone [overflow-wrap:anywhere] sm:inline">{site.contact.email}</span>
      </p>
      <button
        type="button"
        onClick={copy}
        className="eyebrow min-h-11 self-start border border-line px-4 !text-bone transition-colors duration-300 hover:border-accent hover:!text-accent"
      >
        {state === "copied" ? "Copied ✓" : state === "failed" ? "Select and copy" : "Copy address"}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Email address copied" : ""}
      </span>
    </div>
  );
}

export function JoinUs() {
  usePageMeta(
    "Join Us — Kapxha Dynamics",
    "Work on autonomy, robotics and edge AI at Kapxha Dynamics in Jaipur. Pick the area closest to your work and apply.",
  );

  return (
    <>
      {/* Intro + where you fit */}
      <section className="relative overflow-hidden bg-ink pb-20 pt-32 md:pb-28 md:pt-40">
        <div className="dotgrid pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="shell relative">
          <p className="eyebrow eyebrow-accent mb-6">Join Us</p>
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <h1 className="display-lg md:col-span-7">
              <MaskLines lines={["Build what", "comes next."]} onMount delay={0.2} />
            </h1>
            <Reveal delay={0.25} className="md:col-span-4 md:col-start-9">
              <p className="lead">
                We are giving machines the ability to perceive, decide and act on their own. If you enjoy hard
                engineering problems, we would like to hear from you.
              </p>
            </Reveal>
          </div>

          {positions.length > 0 && (
            <div className="mt-14" aria-labelledby="open" role="region">
              <h2 id="open" className="display-md mb-8">
                Open positions
              </h2>
              <ul className="rule">
                {positions.map((p) => (
                  <li key={p.title} className="border-b border-line">
                    <a
                      href={p.href ?? applyHref(`Application: ${p.title}`)}
                      className="row-sweep group grid items-center gap-2 py-6 md:grid-cols-12 md:gap-6 md:px-3"
                    >
                      <span className="text-xl font-medium tracking-tight md:col-span-5 md:text-2xl">{p.title}</span>
                      <span className="eyebrow md:col-span-3">{p.team}</span>
                      <span className="eyebrow md:col-span-3">
                        {p.location} · {p.type}
                      </span>
                      <span aria-hidden="true" className="hidden justify-self-end group-hover:text-accent md:block">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div id="apply" className="mt-14 scroll-mt-24 md:mt-20">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="text-[1.6rem] font-medium tracking-tight md:text-[2rem]">Where do you fit?</h2>
              <p className="eyebrow">Pick an area to apply by email</p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((c, i) => (
                <Reveal as="li" key={c.title} delay={(i % 4) * 0.06}>
                  <a
                    href={applyHref(c.subject)}
                    // a compact row on phones, a taller tile from the sm breakpoint up
                    className="spotlight lift group flex h-full items-center gap-4 border border-line bg-coal p-4 sm:min-h-[9.5rem] sm:flex-col sm:items-stretch sm:justify-between sm:gap-6 sm:p-5 md:p-6"
                  >
                    <span className="eyebrow">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex flex-1 items-center justify-between gap-4 sm:block sm:flex-none">
                      <span className="block text-[1.05rem] font-medium leading-snug tracking-tight transition-colors group-hover:text-accent sm:text-[1.2rem]">
                        {c.title}
                      </span>
                      <span className="eyebrow flex shrink-0 items-center gap-3 !text-bone group-hover:!text-accent sm:mt-3">
                        <span className="sr-only sm:not-sr-only">Apply</span>
                        <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-2">
                          →
                        </span>
                      </span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </ul>
            <div className="mt-8">
              <CopyEmail />
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-t border-line bg-coal py-16 md:py-20" aria-labelledby="process">
        <div className="shell">
          <h2 id="process" className="mb-10 text-[1.6rem] font-medium tracking-tight md:text-[2rem]">
            How we hire
          </h2>
          <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {process.map((s, i) => (
              <Reveal as="li" key={s.step} delay={i * 0.07}>
                <div className="border-t-2 border-accent pt-4">
                  <span className="font-mono text-sm text-accent">{s.step}</span>
                  <h3 className="mt-2 text-[1.2rem] font-medium tracking-tight">{s.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-fog">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-ink py-16 md:py-24" aria-labelledby="faq">
        <div className="shell grid gap-10 md:grid-cols-12">
          <h2 id="faq" className="text-[1.6rem] font-medium tracking-tight md:col-span-4 md:text-[2rem]">
            Questions about joining
          </h2>
          <div className="md:col-span-7 md:col-start-6">
            <Faq items={joinFaqs} />
          </div>
        </div>
      </section>
    </>
  );
}
