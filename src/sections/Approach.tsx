import { SectionHead } from "../components/PageHero";
import { Steps } from "../components/Steps";
import { buildProcess } from "../content/pages";

export function Approach() {
  return (
    <section className="border-t border-line bg-coal py-28 md:py-44" aria-labelledby="approach">
      <div className="shell">
        <SectionHead
          id="approach"
          eyebrow="How we build"
          lines={["From concept", "to flight."]}
          lead="A disciplined path, repeated until the aircraft behaves the way the design says it should."
        />
        <Steps items={buildProcess} tone="coal" />
      </div>
    </section>
  );
}
