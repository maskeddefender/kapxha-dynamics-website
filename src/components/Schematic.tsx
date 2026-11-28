import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { technology } from "../content/site";

const ease = [0.16, 1, 0.3, 1] as const;

type Id = (typeof technology)[number]["id"];

/** Draw-in animation props for stroked shapes. */
function useDraw() {
  const reduce = useReducedMotion();
  return (delay = 0) =>
    ({
      initial: reduce ? false : { pathLength: 0, opacity: 0 },
      whileInView: { pathLength: 1, opacity: 1 },
      viewport: { once: true, margin: "0px 0px -10% 0px" },
      transition: { duration: 1.5, delay, ease },
    }) as const;
}

const HOT: Record<Id, { x: number; y: number }> = {
  uas: { x: 225, y: 168 },
  flight: { x: 320, y: 304 },
  control: { x: 320, y: 240 },
  software: { x: 356, y: 213 },
  engineering: { x: 510, y: 385 },
};

/**
 * Illustrative top-down multirotor blueprint. Hovering/focusing a discipline in the
 * list highlights the matching part of the drawing. Not a Nitimaan product drawing.
 */
export function Schematic() {
  const [active, setActive] = useState<Id>("control");
  const draw = useDraw();
  const on = (id: Id) => active === id;
  const stroke = (id: Id) =>
    `transition-[stroke] duration-500 ${on(id) ? "stroke-accent" : "stroke-bone/55"}`;

  const rotors = [
    [130, 95],
    [510, 95],
    [130, 385],
    [510, 385],
  ] as const;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <figure className="relative lg:col-span-7">
        <div className="relative aspect-[4/3] overflow-hidden border border-line bg-ink">
          {/* blueprint grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(rgb(var(--rgb-bone) / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--rgb-bone) / 0.06) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <svg
            viewBox="0 0 640 480"
            role="img"
            aria-label="Illustrative top-down drawing of a multirotor aircraft with its main systems labelled by discipline."
            className="absolute inset-0 h-full w-full"
          >
            {/* centre lines */}
            <path d="M320 24V456M24 240H616" className="stroke-bone/10" strokeDasharray="2 6" fill="none" />

            {/* arms */}
            {rotors.map(([x, y], i) => (
              <motion.path
                key={i}
                d={`M320 240L${x} ${y}`}
                fill="none"
                strokeWidth={on("uas") ? 3 : 2}
                className={stroke("uas")}
                {...draw(0.1 + i * 0.1)}
              />
            ))}

            {/* prop discs + motors */}
            {rotors.map(([x, y], i) => (
              <g key={i}>
                <motion.circle
                  cx={x}
                  cy={y}
                  r={74}
                  fill="none"
                  strokeDasharray="3 6"
                  className={stroke("engineering")}
                  {...draw(0.5 + i * 0.1)}
                />
                <motion.circle
                  cx={x}
                  cy={y}
                  r={16}
                  fill="none"
                  strokeWidth={1.5}
                  className={stroke("engineering")}
                  {...draw(0.6 + i * 0.1)}
                />
                <circle cx={x} cy={y} r={3} className="fill-bone/60" />
              </g>
            ))}

            {/* body */}
            <motion.rect
              x={266}
              y={200}
              width={108}
              height={80}
              rx={18}
              className={`fill-ink ${stroke("uas")}`}
              strokeWidth={1.5}
              {...draw(0.3)}
            />
            {/* flight controller */}
            <motion.rect
              x={300}
              y={220}
              width={40}
              height={40}
              rx={3}
              fill="none"
              strokeWidth={1.5}
              className={stroke("control")}
              {...draw(0.9)}
            />
            <path d="M308 228h24M308 240h24M308 252h24" className={stroke("control")} strokeWidth={1} fill="none" />
            {/* payload / sensor */}
            <motion.circle
              cx={320}
              cy={304}
              r={16}
              fill="none"
              strokeWidth={1.5}
              className={stroke("flight")}
              {...draw(1)}
            />
            <circle cx={320} cy={304} r={6} fill="none" className={stroke("flight")} />
            <path d="M320 280v8" className={stroke("flight")} fill="none" />
            {/* antenna + link */}
            <circle cx={356} cy={213} r={4} fill="none" className={stroke("software")} />
            <path
              d="M366 204a16 16 0 0 1 8 8M372 198a26 26 0 0 1 14 14"
              fill="none"
              className={stroke("software")}
            />

            {/* dimension line */}
            <path
              d="M130 448H510M130 440v16M510 440v16"
              fill="none"
              className="stroke-bone/30"
              strokeWidth={1}
            />
            <text x={320} y={440} textAnchor="middle" className="fill-ash" style={{ font: "500 10px var(--font-mono)", letterSpacing: "0.14em" }}>
              OVERALL SPAN — ILLUSTRATIVE
            </text>

            {/* hotspot for the active discipline */}
            <g>
              <circle cx={HOT[active].x} cy={HOT[active].y} r={5} className="fill-accent" />
              <circle cx={HOT[active].x} cy={HOT[active].y} r={5} className="pulse-ring fill-accent/60" />
            </g>
          </svg>
          <span className="eyebrow absolute left-3 top-3 bg-ink/85 px-2 py-1 !text-[0.62rem] !text-bone/70">Fig. 01 — Multirotor, top view</span>
        </div>
        <figcaption className="eyebrow mt-4 !normal-case !tracking-normal !text-[0.78rem]">
          Generic illustration of the disciplines involved in building an aircraft. Not a Nitimaan product drawing.
        </figcaption>
      </figure>

      <ul className="rule lg:col-span-5 lg:self-center">
        {technology.map((t) => (
          <li key={t.id} className="border-b border-line">
            <Link
              to={`/technology/${t.id}`}
              onMouseEnter={() => setActive(t.id)}
              onFocus={() => setActive(t.id)}
              className="group flex items-baseline gap-5 py-5 md:py-6"
            >
              <span className={`eyebrow w-7 shrink-0 transition-colors ${on(t.id) ? "!text-accent" : ""}`}>{t.index}</span>
              <span className="flex-1">
                <span
                  className={`block text-[1.35rem] font-medium tracking-tight transition-colors duration-500 md:text-[1.6rem] ${
                    on(t.id) ? "text-bone" : "text-ash group-hover:text-fog"
                  }`}
                >
                  {t.title}
                </span>
                <span
                  className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out-expo)] ${
                    on(t.id) ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <span className="overflow-hidden pt-2 text-[0.95rem] leading-relaxed text-fog">{t.tagline}</span>
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`transition-all duration-500 ${on(t.id) ? "translate-x-0 text-accent opacity-100" : "-translate-x-2 opacity-0"}`}
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
