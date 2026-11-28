/** The supplied Kapxha Dynamics logo. Recoloured for the dark theme in index.css (.brand). */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <img
      src="/brand/lockup.png"
      alt="Kapxha Dynamics"
      width={768}
      height={182}
      decoding="async"
      className={`brand brand-lockup h-10 w-auto md:h-11 ${className}`}
    />
  );
}
