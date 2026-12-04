import { Reveal } from "../components/Reveal";
import { SectionHead } from "../components/SectionHead";
import { applications } from "../content/site";

export function Applications() {
  return (
    <section className="border-t border-line bg-ink py-24 md:py-36" aria-labelledby="beyond">
      <div className="shell">
        <SectionHead
          id="beyond"
          eyebrow="Beyond defence"
          lines={["The same mind,", "other missions."]}
          twoTone
          lead="Commercial applications in extreme environments."
        />
        <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {applications.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.07} className="bg-ink">
              <div className="spotlight flex h-full min-h-[14rem] flex-col justify-between gap-10 p-6 md:p-8">
                <span className="eyebrow">0{i + 1}</span>
                <div>
                  <h3 className="text-[1.35rem] font-medium leading-snug tracking-tight">{item.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{item.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
