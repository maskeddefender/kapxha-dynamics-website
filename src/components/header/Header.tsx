import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import { Logo } from "../Logo";
import { ThemeToggle } from "../ThemeToggle";
import { nav } from "../../content/site";
import { DesktopNav } from "./DesktopNav";
import { MegaPanel } from "./MegaPanel";
import { MenuButton } from "./MenuButton";
import { MobileMenu } from "./MobileMenu";
import { useDismiss } from "./useDismiss";
import { useScrolled } from "./useScrolled";

export function Header() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const { pathname } = useLocation();
  const scrolled = useScrolled(48, pathname);

  // a new page closes whatever was open
  useEffect(() => {
    setOpen(false);
    setMenu(null);
  }, [pathname]);

  useDismiss({
    lockScroll: open,
    onEscape: () => {
      setOpen(false);
      setMenu(null);
    },
    onOutsidePress: () => setMenu(null),
  });

  const solid = scrolled || open || menu !== null;
  const activeMenu = nav.find((n) => n.label === menu);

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
          <Link
            to="/"
            aria-label="Kapxha Dynamics — home"
            className="inline-flex min-h-11 items-center transition-opacity duration-300 hover:opacity-70"
          >
            <Logo />
          </Link>

          <DesktopNav pathname={pathname} menu={menu} setMenu={setMenu} />

          <div className="flex items-center lg:hidden">
            <ThemeToggle />
            <MenuButton open={open} onClick={() => setOpen((v) => !v)} />
          </div>
        </div>

        <AnimatePresence>
          {activeMenu?.children && (
            <MegaPanel key={activeMenu.label} item={activeMenu} id={`menu-${activeMenu.label}`} />
          )}
        </AnimatePresence>
      </header>

      <MobileMenu open={open} pathname={pathname} />
    </>
  );
}
