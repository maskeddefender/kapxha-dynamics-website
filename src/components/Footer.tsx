import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { site, technology } from "../content/site";

const link = "group inline-flex min-h-11 items-center text-[0.95rem] text-bone/90 transition-[color,transform] duration-300 hover:translate-x-1 hover:text-accent lg:min-h-8";

export function Footer() {
  const year = new Date().getFullYear();
  const company = [
    { label: "About Us", to: "/about" },
    { label: "Join Us", to: "/join-us" },
    { label: "Contact", to: "/contact" },
  ];
  return (
    <footer id="site-footer" className="relative overflow-hidden border-t border-line bg-coal">
      <div className="shell grid gap-14 pb-12 pt-20 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4">
          <Logo className="text-bone" />
          <p className="mt-6 max-w-xs text-[0.95rem] leading-relaxed text-ash">{site.strapline}</p>
          <Link
            to="/contact"
            className="mt-8 inline-flex border border-bone/35 px-5 py-3 text-[0.88rem] text-bone transition-colors duration-300 hover:border-bone hover:bg-bone hover:text-ink"
          >
            Get in touch
          </Link>
        </div>

        <nav aria-label="Footer" className="grid gap-x-6 gap-y-12 sm:grid-cols-3 md:col-span-8">
          <div>
            <p className="eyebrow mb-5">Technology</p>
            <ul className="space-y-1">
              {technology.map((t) => (
                <li key={t.id}>
                  <Link to={`/technology/${t.id}`} className={link}>
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Company</p>
            <ul className="space-y-1">
              {company.map((c) => (
                <li key={c.to}>
                  <Link to={c.to} className={link}>
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow mb-5">Contact</p>
            <ul className="space-y-1">
              <li>
                <a href={`mailto:${site.contact.email}`} className={`${link} break-all`}>
                  {site.contact.email}
                </a>
              </li>
              <li className="py-1 text-[0.95rem] text-ash">{site.contact.location}</li>
              {site.social.map((s) => (
                <li key={s.href}>
                  <a href={s.href} target="_blank" rel="noreferrer" className={link}>
                    {s.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className="shell pb-4" aria-hidden="true">
        <svg viewBox="0 0 1000 80" className="block h-auto w-full select-none fill-current text-steel/70" focusable="false">
          <text
            x="0"
            y="76"
            fontSize="104"
            fontWeight="700"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            KAPXHA DYNAMICS
          </text>
        </svg>
      </div>

      <div className="shell flex flex-col gap-2 border-t border-line py-6 text-[0.8rem] text-ash sm:flex-row sm:justify-between">
        <p>
          © {year} {site.legalName} · {site.registration}
        </p>
        <p className="eyebrow">{site.tagline}</p>
      </div>
    </footer>
  );
}
