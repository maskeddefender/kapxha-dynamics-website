import { useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { ThemeToggle } from "../ThemeToggle";
import { nav, type NavItem } from "../../content/site";
import { isInSection } from "../../lib/nav";
import { Chevron } from "./Chevron";

type MenuProps = {
  pathname: string;
  /** label of the open drop-down, if any */
  menu: string | null;
  setMenu: (label: string | null) => void;
};

const itemClass = (active: boolean) =>
  `relative py-3 text-[0.92rem] transition-colors duration-300 ${active ? "text-bone" : "text-fog hover:text-bone"}`;

function Underline({ show }: { show: boolean }) {
  return (
    <span
      className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-500 ease-[var(--ease-out-expo)] ${
        show ? "scale-x-100" : "scale-x-0"
      }`}
    />
  );
}

/**
 * A section with a drop-down: the name links to its overview page, and a separate chevron
 * button opens the menu for keyboard and touch users.
 */
function MenuItem({ item, pathname, menu, setMenu }: MenuProps & { item: NavItem }) {
  const hovering = useRef(false);
  const current = isInSection(pathname, item.to);
  const isOpen = menu === item.label;

  return (
    <div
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
        className={itemClass(current || isOpen)}
      >
        {item.label}
        <Underline show={current} />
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

export function DesktopNav(props: MenuProps) {
  const { pathname, setMenu } = props;
  return (
    <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-9">
      {nav.map((item) => {
        if (item.children) return <MenuItem key={item.to} item={item} {...props} />;
        const current = isInSection(pathname, item.to);
        return (
          <NavLink key={item.to} to={item.to} onMouseEnter={() => setMenu(null)} className={itemClass(current)}>
            {item.label}
            <Underline show={current} />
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
  );
}
