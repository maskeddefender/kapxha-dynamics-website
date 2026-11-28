/** Slow, quiet ticker of capability words. Static (wrapping) under reduced motion. */
export function Marquee({ items }: { items: readonly string[] }) {
  const group = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-12 pr-12" aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-12 whitespace-nowrap">
          <span className="font-mono text-[0.78rem] uppercase tracking-[0.18em] text-ash">{t}</span>
          <span className="h-1.5 w-1.5 bg-accent" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden border-y border-line bg-ink py-5" aria-label="Capabilities" role="region">
      <div className="marquee-track flex w-max">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}
