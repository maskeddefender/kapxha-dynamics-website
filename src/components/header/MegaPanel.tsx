import { Link } from "react-router-dom";
import { m } from "motion/react";
import type { NavItem } from "../../content/site";
import { EASE_OUT } from "../../lib/motion";

/** The wide drop-down listing a section's pages. */
export function MegaPanel({ item, id }: { item: NavItem; id: string }) {
  return (
    <m.div
      id={id}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="absolute inset-x-0 top-full hidden border-b lg:block border-line bg-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]"
    >
      <div className="shell grid gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="eyebrow eyebrow-accent">{item.label}</p>
          <p className="mt-5 text-[1.5rem] font-medium leading-tight tracking-tight">{item.blurb}</p>
          <Link
            to={item.to}
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.92rem] text-bone transition-colors hover:text-accent"
          >
            View all {item.label.toLowerCase()} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-9">
          {item.children?.map((c) => (
            <li key={c.to}>
              <Link to={c.to} className="row-sweep group flex gap-4 border-t border-line px-2 py-5">
                <span className="eyebrow w-6 shrink-0 pt-1">{c.index}</span>
                <span>
                  <span className="block text-[1.05rem] font-medium tracking-tight transition-colors group-hover:text-accent">
                    {c.label}
                  </span>
                  <span className="mt-1 block text-[0.86rem] leading-snug text-ash">{c.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </m.div>
  );
}
