import { Reveal } from "./Reveal";

type Step = { step: string; title: string; body: string };

const cols = {
  3: "md:grid-cols-3",
  4: "md:grid-cols-2 lg:grid-cols-4",
  5: "md:grid-cols-2 lg:grid-cols-5",
} as const;

/** Numbered process grid with hairline dividers. */
export function Steps({ items, tone = "ink" }: { items: readonly Step[]; tone?: "ink" | "coal" }) {
  const bg = tone === "ink" ? "bg-ink" : "bg-coal";
  return (
    <ol className={`grid gap-px bg-line ${cols[items.length as 3 | 4 | 5]}`}>
      {items.map((s, i) => (
        <Reveal as="li" key={s.step} delay={i * 0.07} className={bg}>
          <div className="h-full p-6 md:min-h-[14rem] md:p-7">
            <span className="font-mono text-sm text-accent">{s.step}</span>
            <h3 className="mt-6 text-[1.35rem] font-medium tracking-tight md:mt-10">{s.title}</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{s.body}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
