import { Reveal, MaskLines } from "../components/Reveal";
import { Media } from "../components/Media";
import { ButtonLink } from "../components/Button";
import { media } from "../content/media";

export function CtaBand({
  eyebrow = "Join Nitimaan",
  lines = ["Build What", "Comes Next."],
  body = "We are looking for engineers, researchers, designers and technology enthusiasts who want to work on difficult problems and see them fly.",
  cta = "Explore Careers",
  to = "/join-us",
}: {
  eyebrow?: string;
  lines?: string[];
  body?: string;
  cta?: string;
  to?: string;
}) {
  return (
    <section data-theme="dark" className="relative isolate overflow-hidden border-t border-line py-32 md:py-52">
      <div className="absolute inset-0 -z-20">
        <Media slot={media.careers.culture} />
      </div>
      <div className="absolute inset-0 -z-10 bg-ink/70" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/60" />
      <div className="shell">
        <Reveal>
          <p className="eyebrow eyebrow-accent mb-8 !text-bone/80">{eyebrow}</p>
        </Reveal>
        <h2 className="display-xl max-w-[12ch]">
          <MaskLines lines={lines} />
        </h2>
        <div className="mt-12 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.1}>
            <p className="lead !text-bone/80">{body}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <ButtonLink to={to}>{cta}</ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
