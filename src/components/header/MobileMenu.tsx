import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { AnimatePresence, m } from "motion/react";
import { nav } from "../../content/site";
import { EASE_OUT } from "../../lib/motion";
import { isInSection } from "../../lib/nav";

/**
 * Full-screen menu for phones and tablets. It is a sibling of <header>, not a child: the header's
 * backdrop-filter would otherwise become the containing block for this fixed element.
 */
export function MobileMenu({ open, pathname }: { open: boolean; pathname: string }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => setExpanded(null), [pathname]);

  return (
    <AnimatePresence>
      {open && (
        <m.div
          id="mobile-menu"
          className="fixed inset-0 z-40 overflow-y-auto bg-ink pt-[4.5rem] lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <nav aria-label="Mobile" className="shell flex min-h-full flex-col justify-between gap-10 pb-10 pt-6">
            <ul>
              {nav.map((item, i) => {
                const isOpen = expanded === item.label;
                return (
                  <m.li
                    key={item.to}
                    className="border-b border-line"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.05, duration: 0.7, ease: EASE_OUT }}
                  >
                    <div className="flex items-center justify-between">
                      <NavLink
                        to={item.to}
                        className={`flex-1 py-4 text-[2rem] font-medium leading-tight tracking-tight ${
                          isInSection(pathname, item.to) ? "text-bone" : "text-fog"
                        }`}
                      >
                        {item.label}
                      </NavLink>
                      {item.children ? (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-label={`${isOpen ? "Hide" : "Show"} ${item.label} pages`}
                          onClick={() => setExpanded(isOpen ? null : item.label)}
                          className="flex h-12 w-12 items-center justify-center text-bone"
                        >
                          <span
                            className={`relative block h-3.5 w-3.5 transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`}
                          >
                            <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                            <span className="absolute inset-y-0 left-1/2 w-px bg-current" />
                          </span>
                        </button>
                      ) : (
                        <span className="eyebrow pr-3">0{i + 1}</span>
                      )}
                    </div>
                    {item.children && (
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)] ${
                          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <ul className="overflow-hidden" aria-hidden={!isOpen}>
                          {item.children.map((c) => (
                            <li key={c.to}>
                              <Link
                                to={c.to}
                                tabIndex={isOpen ? 0 : -1}
                                className="flex min-h-12 items-baseline gap-4 py-3 pl-1 text-[1.1rem] text-fog transition-colors hover:text-bone"
                              >
                                <span className="eyebrow w-6">{c.index}</span>
                                {c.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </m.li>
                );
              })}
            </ul>
            <Link to="/contact" className="eyebrow inline-flex min-h-11 items-center !text-bone">
              Contact →
            </Link>
          </nav>
        </m.div>
      )}
    </AnimatePresence>
  );
}
