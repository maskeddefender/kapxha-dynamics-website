import { Link } from "react-router-dom";

type Item = { to: string; label: string } | null;

/** Previous / next navigation at the foot of a detail page. */
export function PrevNext({ prev, next, kind }: { prev: Item; next: Item; kind: string }) {
  const cell = (item: Item, dir: "prev" | "next") =>
    item ? (
      <Link
        to={item.to}
        className={`group block bg-ink p-6 transition-colors duration-500 hover:bg-graphite/60 md:p-10 ${
          dir === "next" ? "md:text-right" : ""
        }`}
      >
        <span className="eyebrow">{dir === "prev" ? `← Previous ${kind}` : `Next ${kind} →`}</span>
        <span className="mt-4 block text-[1.5rem] font-medium tracking-tight transition-colors group-hover:text-accent md:text-[2rem]">
          {item.label}
        </span>
      </Link>
    ) : (
      <div className="hidden bg-ink md:block" />
    );
  return (
    <nav aria-label={`${kind} navigation`} className="border-t border-line">
      <div className="shell">
        <div className="grid gap-px bg-line md:grid-cols-2">
          {cell(prev, "prev")}
          {cell(next, "next")}
        </div>
      </div>
    </nav>
  );
}
