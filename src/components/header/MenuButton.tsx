/** Two-line hamburger that crosses into an X. */
export function MenuButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      className="relative -mr-2 flex h-11 w-11 items-center justify-center"
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? "Close menu" : "Open menu"}
      onClick={onClick}
    >
      <span className="relative block h-3 w-6">
        <span
          className={`absolute left-0 top-0 h-px w-6 bg-bone transition-transform duration-500 ${
            open ? "translate-y-[6px] rotate-45" : ""
          }`}
        />
        <span
          className={`absolute bottom-0 left-0 h-px w-6 bg-bone transition-transform duration-500 ${
            open ? "-translate-y-[6px] -rotate-45" : ""
          }`}
        />
      </span>
    </button>
  );
}
