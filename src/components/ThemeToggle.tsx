import { setTheme, useTheme } from "../lib/theme";

/** Sun/moon switch. Icons cross-rotate; the page itself crossfades (see lib/theme.ts). */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setTheme(next, { x: r.x + r.width / 2, y: r.y + r.height / 2 });
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={`relative flex h-11 w-11 items-center justify-center rounded-full border border-transparent text-bone transition-[color,border-color,transform] duration-300 hover:rotate-12 hover:border-accent hover:text-accent ${className}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="absolute">
        <g
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className={`origin-center transition-all duration-500 ease-[var(--ease-out-expo)] ${
            theme === "dark" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          }`}
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="absolute">
        <path
          d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
          className={`origin-center transition-all duration-500 ease-[var(--ease-out-expo)] ${
            theme === "light" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-50 opacity-0"
          }`}
          style={{ transformBox: "fill-box" }}
        />
      </svg>
    </button>
  );
}
