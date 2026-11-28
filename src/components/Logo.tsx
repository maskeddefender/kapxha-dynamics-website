/** Wordmark stand-in. Replace with the official Kapxha Dynamics logo asset when supplied. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 5v22M7 19L24 5M13.5 14.5L25 27" fill="none" stroke="currentColor" strokeWidth="2.8" />
        <circle cx="25" cy="5" r="2.6" fill="var(--color-accent)" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[1.06rem] font-bold tracking-[0.2em]">KAPXHA</span>
        <span className="mt-1 font-mono text-[0.56rem] tracking-[0.46em]">DYNAMICS</span>
      </span>
    </span>
  );
}
