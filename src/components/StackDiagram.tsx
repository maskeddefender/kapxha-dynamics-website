import { Link } from "react-router-dom";
import { technology } from "../content/site";

const order = ["software", "flight", "control", "uas", "engineering"] as const;
const note: Record<(typeof order)[number], string> = {
  software: "Connects aircraft, autonomy and operators",
  flight: "Perceives, plans and decides",
  control: "Keeps the aircraft stable and precise",
  uas: "Airframe, propulsion, power and payload",
  engineering: "The discipline underneath everything",
};

/** Layered "system stack". Highlights one layer when `active` is given. */
export function StackDiagram({ active }: { active?: string }) {
  const rows = order.map((id) => technology.find((t) => t.id === id)!);
  return (
    <ol className="relative border border-line">
      {rows.map((t, i) => {
        const isActive = active === t.id;
        return (
          <li key={t.id} className={i > 0 ? "border-t border-line" : ""}>
            <Link
              to={`/technology/${t.id}`}
              aria-current={isActive ? "page" : undefined}
              className={`group relative grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-1 px-5 py-6 transition-colors duration-500 sm:grid-cols-[3rem_1fr_auto] md:px-8 md:py-7 ${
                isActive ? "bg-graphite" : "hover:bg-graphite/50"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-0 left-0 w-0.5 origin-top bg-accent transition-transform duration-500 ${
                  isActive ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100"
                }`}
              />
              <span className={`eyebrow ${isActive ? "!text-accent" : ""}`}>{t.index}</span>
              <span className="text-[1.25rem] font-medium tracking-tight md:text-[1.6rem]">{t.title}</span>
              <span className="col-start-2 text-[0.9rem] text-ash sm:col-start-3 sm:text-right">{note[t.id as keyof typeof note]}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
