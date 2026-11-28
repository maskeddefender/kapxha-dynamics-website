import { Link } from "react-router-dom";
import type { ReactNode } from "react";

type Props = {
  to: string;
  children: ReactNode;
  variant?: "solid" | "outline" | "text";
  className?: string;
};

const Arrow = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className="transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-1"
  >
    <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

const base =
  "group inline-flex items-center gap-3 whitespace-nowrap text-[0.95rem] font-medium transition-colors duration-300";
const variants = {
  solid: "bg-bone text-ink px-6 py-3.5 hover:bg-accent",
  outline: "border border-bone/35 text-bone px-6 py-3.5 hover:border-bone hover:bg-bone/10",
  text: "relative text-bone border-b border-bone/40 pb-1 after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:border-accent hover:text-accent",
} as const;

/** Router link or plain anchor (mailto:, #hash, http) styled as a button. */
export function ButtonLink({ to, children, variant = "solid", className = "" }: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  const external = /^(mailto:|tel:|https?:|#)/.test(to);
  return external ? (
    <a href={to} className={cls}>
      {children}
      <Arrow />
    </a>
  ) : (
    <Link to={to} className={cls}>
      {children}
      <Arrow />
    </Link>
  );
}
