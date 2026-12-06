import { Link } from "react-router-dom";
import { SystemCard } from "./SystemCard";
import { Reveal } from "./Reveal";
import { cognitiveLayers, product, technology } from "../content/site";

const Arrow = () => (
  <span
    aria-hidden="true"
    className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2"
  >
    →
  </span>
);

/** The shared core, and the three missions that are moving onto it. */
export function SystemGrid() {
  return (
    <div>
      <Reveal>
        <Link
          to="/technology/arismono"
          className="spotlight group grid gap-6 border border-line bg-coal p-6 md:p-9 lg:grid-cols-12 lg:items-center"
        >
          <span className="lg:col-span-4">
            <span className="eyebrow block !text-accent">The shared core · in development</span>
            <span className="mt-3 block text-[2.2rem] font-medium leading-none tracking-tight md:text-[3rem]">
              {product.name}
            </span>
          </span>
          <span className="flex flex-wrap gap-2 lg:col-span-6">
            {cognitiveLayers.map((layer) => (
              <span key={layer.title} className="eyebrow border border-line px-3 py-2 !text-bone">
                {layer.title}
              </span>
            ))}
          </span>
          <span className="eyebrow flex items-center gap-3 !text-bone group-hover:!text-accent lg:col-span-2 lg:justify-end">
            How it works <Arrow />
          </span>
        </Link>
      </Reveal>

      {/* the lines that join the core to each system */}
      <div aria-hidden="true" className="hidden h-12 grid-cols-3 gap-6 lg:grid">
        {technology.map((t) => (
          <span key={t.id} className="mx-auto h-full w-px bg-accent/60" />
        ))}
      </div>

      <ul className="grid gap-6 max-lg:mt-6 md:grid-cols-3">
        {technology.map((t, i) => (
          <Reveal as="li" key={t.id} delay={i * 0.07}>
            <SystemCard system={t} dense />
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
