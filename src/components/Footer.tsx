import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { nav, site } from "../content/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line bg-ink">
      <div className="shell grid gap-14 pb-10 pt-20 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <Logo className="text-bone" />
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-ash">
            Drone and autonomous systems engineering, from India.
          </p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <p className="eyebrow mb-5">Navigate</p>
          <ul className="space-y-3">
            {nav.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-bone/90 transition-colors hover:text-accent">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <p className="eyebrow mb-5">Contact</p>
          <ul className="space-y-3 text-[0.95rem]">
            <li>
              <a href={`mailto:${site.contact.email}`} className="text-bone/90 transition-colors hover:text-accent">
                {site.contact.email}
              </a>
            </li>
            {site.contact.location && <li className="text-ash">{site.contact.location}</li>}
            {site.social.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className="text-bone/90 transition-colors hover:text-accent">
                  {s.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="shell" aria-hidden="true">
        <svg viewBox="0 0 1000 135" className="block h-auto w-full select-none fill-current text-steel/50" focusable="false">
          <text
            x="0"
            y="126"
            fontSize="176"
            fontWeight="600"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            NITIMAAN
          </text>
        </svg>
      </div>

      <div className="shell flex flex-col gap-2 border-t border-line py-6 text-[0.8rem] text-ash sm:flex-row sm:justify-between">
        <p>© {year} Nitimaan. All rights reserved.</p>
        <p className="eyebrow">Engineering Intelligent Flight</p>
      </div>
    </footer>
  );
}
