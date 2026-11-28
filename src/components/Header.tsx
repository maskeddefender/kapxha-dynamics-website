import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { nav, type NavItem } from "../content/site";

const ease = [0.16, 1, 0.3, 1] as const;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden="true"
      className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    >
      <path d="M1 3l4 4 4-4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function MegaPanel({ item, id }: { item: NavItem; id: string }) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease }}
      className="absolute inset-x-0 top-full hidden border-b lg:block border-line bg-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)]"
    >
      <div className="shell grid gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p className="eyebrow eyebrow-accent">{item.label}</p>
          <p className="mt-5 text-[1.5rem] font-medium leading-tight tracking-tight">{item.blurb}</p>
          <Link
            to={item.to}
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.92rem] text-bone transition-colors hover:text-accent"
          >
            View all {item.label.toLowerCase()} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-9">
          {item.children?.map((c) => (
            <li key={c.to}>
              <Link to={c.to} className="row-sweep group flex gap-4 border-t border-line px-2 py-5">
                <span className="eyebrow w-6 shrink-0 pt-1">{c.index}</span>
                <span>
                  <span className="block text-[1.05rem] font-medium tracking-tight transition-colors group-hover:text-accent">
                    {c.label}
                  </span>
                  <span className="mt-1 block text-[0.86rem] leading-snug text-ash">{c.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const hovering = useRef(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
    setMenu(null);
    setExpanded(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMenu(null);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!(e.target as Element).closest("header")) setMenu(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const solid = scrolled || open || menu !== null;
  const activeMenu = nav.find((n) => n.label === menu);
  const section = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  return (
    <>
      <header
        onMouseLeave={() => setMenu(null)}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          solid ? "border-b border-line bg-ink/90 backdrop-blur-md" : "border-b border-transparent bg-transparent"
        }`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-bone focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <div className="shell flex h-[4.5rem] items-center justify-between">
          <Link to="/" aria-label="Kapxha Dynamics — home" className="inline-flex min-h-11 items-center transition-opacity duration-300 hover:opacity-70">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {nav.map((item) => {
              const current = section(item.to);
              const underline = (
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                    current ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              );
              if (item.children) {
                const isOpen = menu === item.label;
                return (
                  <div
                    key={item.to}
                    className="flex items-center"
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      hovering.current = true;
                      setMenu(item.label);
                    }}
                    onPointerLeave={() => (hovering.current = false)}
                  >
                    <Link
                      to={item.to}
                      aria-current={pathname === item.to ? "page" : undefined}
                      onClick={() => setMenu(null)}
                      className={`relative py-3 text-[0.92rem] transition-colors duration-300 ${
                        current || isOpen ? "text-bone" : "text-fog hover:text-bone"
                      }`}
                    >
                      {item.label}
                      {underline}
                    </Link>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`menu-${item.label}`}
                      aria-label={`${isOpen ? "Hide" : "Show"} ${item.label} pages`}
                      // a mouse user has already opened it by hovering, so a click never snaps it shut
                      onClick={() => setMenu(hovering.current || !isOpen ? item.label : null)}
                      className={`-mr-2 flex h-11 w-8 items-center justify-center transition-colors duration-300 ${
                        current || isOpen ? "text-bone" : "text-fog hover:text-bone"
                      }`}
                    >
                      <Chevron open={isOpen} />
                    </button>
                  </div>
                );
              }
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onMouseEnter={() => setMenu(null)}
                  className={`relative py-3 text-[0.92rem] transition-colors duration-300 ${
                    current ? "text-bone" : "text-fog hover:text-bone"
                  }`}
                >
                  {item.label}
                  {underline}
                </NavLink>
              );
            })}
            <Link
              to="/contact"
              onMouseEnter={() => setMenu(null)}
              className="relative isolate overflow-hidden border border-bone/35 px-5 py-3 text-[0.88rem] text-bone transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-accent before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hover:border-accent hover:text-ink hover:before:scale-x-100"
            >
              Contact
            </Link>
            <ThemeToggle className="-mr-3" />
          </nav>

          <div className="flex items-center lg:hidden">
            <ThemeToggle />

          <button
            type="button"
            className="relative -mr-2 flex h-11 w-11 items-center justify-center"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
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
          </div>
        </div>

        <AnimatePresence>
          {activeMenu?.children && <MegaPanel key={activeMenu.label} item={activeMenu} id={`menu-${activeMenu.label}`} />}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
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
                    <motion.li
                      key={item.to}
                      className="border-b border-line"
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 + i * 0.05, duration: 0.7, ease }}
                    >
                      <div className="flex items-center justify-between">
                        <NavLink
                          to={item.to}
                          className={`flex-1 py-4 text-[2rem] font-medium leading-tight tracking-tight ${
                            section(item.to) ? "text-bone" : "text-fog"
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
                            <span className={`relative block h-3.5 w-3.5 transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`}>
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
                    </motion.li>
                  );
                })}
              </ul>
              <Link to="/contact" className="eyebrow inline-flex min-h-11 items-center !text-bone">
                Contact →
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
