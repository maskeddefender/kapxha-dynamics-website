import { Reveal } from "../components/Reveal";
import { proof } from "../content/site";

/** What has been tested, in a line. Only confirmed figures live in content/site.ts. */
export function ProofStrip() {
  return (
    <section className="border-y border-line bg-coal" aria-label="Proof">
      <ul className="shell grid divide-line sm:grid-cols-3 sm:divide-x">
        {proof.map((item, i) => (
          <Reveal as="li" key={item.label} delay={i * 0.08}>
            <div className="flex items-baseline gap-4 border-b border-line py-6 last:border-b-0 sm:border-b-0 sm:px-8 sm:py-10 sm:first:pl-0">
              <span className="text-[2.6rem] font-medium leading-none tracking-tight text-accent md:text-[3.4rem]">
                {item.value}
              </span>
              <span className="eyebrow !text-bone">{item.label}</span>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
