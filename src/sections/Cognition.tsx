import { SectionHead } from "../components/SectionHead";
import { CognitiveLoop } from "../components/CognitiveLoop";
import { ButtonLink } from "../components/Button";
import { Reveal } from "../components/Reveal";
import { product } from "../content/site";

export function Cognition({ link = true }: { link?: boolean }) {
  return (
    <section className="relative border-t border-line bg-coal text-bone py-24 md:py-40" aria-labelledby="arismono">
      <div className="dotgrid pointer-events-none absolute inset-0 opacity-70" />
      <div className="shell relative">
        <SectionHead
          id="arismono"
          eyebrow={`${product.name} · the core autonomy stack`}
          lines={["The software-", "defined brain."]}
          lead={product.body}
        />
        <CognitiveLoop />
        {link && (
          <Reveal className="mt-14">
            <ButtonLink to="/technology/arismono" variant="text">
              Explore ARISMONO
            </ButtonLink>
          </Reveal>
        )}
      </div>
    </section>
  );
}
