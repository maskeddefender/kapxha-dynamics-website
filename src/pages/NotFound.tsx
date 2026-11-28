import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ButtonLink } from "../components/Button";
import { usePageMeta } from "../hooks/usePageMeta";
import { nav } from "../content/site";

export function NotFound() {
  usePageMeta("Page not found — Kapxha Dynamics", "The page you were looking for could not be found.");
  // SPA hosts answer unknown URLs with 200, so tell crawlers not to index them.
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  return (
    <section className="flex min-h-[100svh] items-center py-32">
      <div className="shell">
        <p className="eyebrow eyebrow-accent mb-8">Error 404</p>
        <h1 className="display-lg max-w-[14ch]">Off the flight plan.</h1>
        <p className="lead mt-6">That page doesn’t exist, or has moved.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink to="/">Return home</ButtonLink>
          <ButtonLink to="/contact" variant="outline">
            Contact us
          </ButtonLink>
        </div>
        <ul className="mt-14 flex flex-wrap gap-x-6 gap-y-1">
          {nav.map((n) => (
            <li key={n.to}>
              <Link to={n.to} className="eyebrow inline-flex min-h-11 items-center hover:!text-accent">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
