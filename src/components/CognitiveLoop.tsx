import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cognitiveLayers, product } from "../content/site";

const R = 168;
const C = 220;
const at = (i: number, r = R) => {
  const a = -Math.PI / 2 + (i / cognitiveLayers.length) * Math.PI * 2;
  return [C + Math.cos(a) * r, C + Math.sin(a) * r] as const;
};
const CIRC = 2 * Math.PI * R;

/** The six-layer cognitive flow as a loop. Advances on its own until the visitor takes over. */
export function CognitiveLoop() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (!inView || held || reduce) return;
    const t = window.setInterval(() => setActive((a) => (a + 1) % cognitiveLayers.length), 2800);
    return () => window.clearInterval(t);
  }, [inView, held, reduce]);

  const pick = (i: number) => {
    setHeld(true);
    setActive(i);
  };

  return (
    <div ref={ref} className="grid items-center gap-12 lg:grid-cols-12" data-active={active}>
      <figure className="mx-auto w-full max-w-[34rem] lg:col-span-6">
        <svg
          viewBox="0 0 440 440"
          className="block h-auto w-full"
          role="img"
          aria-label={`${product.name}: a loop of six layers — ${cognitiveLayers.map((l) => l.title).join(", ")}.`}
        >
          <circle cx={C} cy={C} r={R + 34} fill="none" className="stroke-bone/10" strokeDasharray="2 7" />
          <circle cx={C} cy={C} r={R} fill="none" className="stroke-bone/20" />
          <g className="orbit" aria-hidden="true">
            <circle cx={C} cy={C - R} r={9} className="fill-accent/20" />
            <circle cx={C} cy={C - R} r={3.5} className="fill-accent" />
          </g>
          {/* progress arc to the active layer */}
          <circle
            cx={C}
            cy={C}
            r={R}
            fill="none"
            strokeWidth={2}
            className="stroke-accent transition-[stroke-dashoffset] duration-700 ease-[var(--ease-out-expo)]"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC - (CIRC * active) / cognitiveLayers.length}
            transform={`rotate(-90 ${C} ${C})`}
          />
          {cognitiveLayers.map((l, i) => {
            const [x, y] = at(i);
            const [ix, iy] = at(i, 78);
            const on = i === active;
            return (
              <g key={l.title} onMouseEnter={() => pick(i)} onClick={() => pick(i)} className="cursor-pointer">
                <line
                  x1={ix}
                  y1={iy}
                  x2={x}
                  y2={y}
                  className={`transition-all duration-500 ${on ? "stroke-accent" : "stroke-bone/15"}`}
                  strokeDasharray={on ? "none" : "3 5"}
                />
                <circle cx={x} cy={y} r={30} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={on ? 24 : 19}
                  strokeWidth={1.5}
                  className={`transition-all duration-500 ${on ? "fill-accent stroke-accent" : "fill-ink stroke-bone/50"}`}
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  className={`font-mono text-[11px] ${on ? "fill-ink" : "fill-bone"}`}
                >
                  {l.index}
                </text>
              </g>
            );
          })}
          {/* the core: a chip */}
          <g className="stroke-bone/60" fill="none" strokeWidth={1.4}>
            {[-33, -11, 11, 33].map((o) => (
              <path
                key={o}
                d={`M${C + o} ${C - 72}v14M${C + o} ${C + 58}v14M${C - 72} ${C + o}h14M${C + 58} ${C + o}h14`}
              />
            ))}
            <rect x={C - 58} y={C - 58} width={116} height={116} rx={13} className="fill-coal stroke-bone/80" />
            <rect x={C - 49} y={C - 49} width={98} height={98} rx={7} className="stroke-accent/70" />
          </g>
          <text
            x={C}
            y={C - 2}
            textAnchor="middle"
            className="fill-bone font-mono text-[12.5px] font-semibold tracking-[0.06em]"
          >
            {product.name}
          </text>
          <text x={C} y={C + 18} textAnchor="middle" className="fill-ash font-mono text-[8.5px] tracking-[0.2em]">
            CORE
          </text>
          <circle cx={C} cy={C} r={64} fill="none" className="pulse-ring stroke-accent" />
        </svg>
      </figure>

      <ol className="rule lg:col-span-6">
        {cognitiveLayers.map((l, i) => {
          const on = i === active;
          return (
            <li key={l.title} className="border-b border-line">
              <button
                type="button"
                aria-expanded={on}
                onMouseEnter={() => pick(i)}
                onFocus={() => pick(i)}
                onClick={() => pick(i)}
                className="row-sweep group w-full px-3 py-4 text-left md:py-5"
              >
                <span className="flex items-baseline gap-5">
                  <span className={`eyebrow w-7 shrink-0 ${on ? "!text-accent" : ""}`}>{l.index}</span>
                  <span
                    className={`text-[1.35rem] font-medium tracking-tight transition-colors duration-500 md:text-[1.65rem] ${on ? "text-bone" : "text-ash group-hover:text-bone"}`}
                  >
                    {l.title}
                  </span>
                </span>
                <span
                  className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out-expo)] ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                >
                  <span className="overflow-hidden">
                    <span className="block max-w-md pl-12 pt-2 text-[0.97rem] leading-relaxed text-fog">{l.body}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
