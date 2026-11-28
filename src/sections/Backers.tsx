import { Reveal } from "../components/Reveal";
import { backers } from "../content/site";

export function Backers() {
  return (
    <section className="border-t border-line bg-ink py-20 md:py-28" aria-labelledby="backers">
      <div className="shell">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="backers" className="display-md">
            Backing &amp; partnerships
          </h2>
          <p className="eyebrow">Supported by academic incubators and institutions</p>
        </div>
        <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {backers.map((b, i) => (
            <Reveal as="li" key={b.name} delay={i * 0.07} className="bg-ink">
              <div className="spotlight flex min-h-[8.5rem] items-center justify-center p-6 text-center">
                <span className="text-[1.25rem] font-medium tracking-tight">{b.name}</span>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
