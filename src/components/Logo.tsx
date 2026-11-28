/** Placeholder wordmark + mark. Replace with the official Nitimaan logo asset when supplied. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M6 26V6l20 20V6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="miter" />
        <circle cx="26" cy="6" r="2.4" fill="var(--color-accent)" />
      </svg>
      <span className="text-[1.02rem] font-semibold tracking-[0.34em]">NITIMAAN</span>
    </span>
  );
}
