import { ButtonLink } from "../components/Button";
import { usePageMeta } from "../hooks/usePageMeta";

export function NotFound() {
  usePageMeta("Page not found — Nitimaan", "The page you were looking for could not be found.");
  return (
    <section className="flex min-h-[100svh] items-center">
      <div className="shell">
        <p className="eyebrow eyebrow-accent mb-8">Error 404</p>
        <h1 className="display-lg max-w-[14ch]">Off the flight plan.</h1>
        <p className="lead mt-6">That page doesn’t exist, or has moved.</p>
        <ButtonLink to="/" className="mt-10">
          Return home
        </ButtonLink>
      </div>
    </section>
  );
}
