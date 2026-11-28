import { useId, useState } from "react";

/** Accessible single-open accordion. */
export function Faq({ items }: { items: readonly { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const uid = useId();
  return (
    <ul className="rule">
      {items.map((f, i) => {
        const isOpen = open === i;
        const btn = `${uid}-b${i}`;
        const panel = `${uid}-p${i}`;
        return (
          <li key={f.q} className="border-b border-line">
            <h3>
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex min-h-14 w-full items-center justify-between gap-6 py-6 text-left"
              >
                <span className="text-[1.2rem] font-medium tracking-tight md:text-[1.4rem]">{f.q}</span>
                <span
                  aria-hidden="true"
                  className={`relative block h-3.5 w-3.5 shrink-0 transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`}
                >
                  <span className="absolute inset-x-0 top-1/2 h-px bg-bone" />
                  <span className="absolute inset-y-0 left-1/2 w-px bg-bone" />
                </span>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={btn}
              className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out-expo)] ${
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="max-w-2xl pb-7 text-[1rem] leading-relaxed text-fog">{f.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
