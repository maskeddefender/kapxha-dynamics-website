import { SectionHead } from "../components/SectionHead";
import { SystemGrid } from "../components/SystemGrid";

export function Systems() {
  return (
    <section
      id="systems"
      className="scroll-mt-16 border-t border-line bg-ink py-24 md:py-36"
      aria-labelledby="systems-h"
    >
      <div className="shell">
        <SectionHead
          id="systems-h"
          eyebrow="Built on ARISMONO"
          lines={["One core.", "Four systems."]}
          twoTone
          lead="Interoperable autonomy across four highly portable systems, all running the same software mind."
        />
        <SystemGrid />
      </div>
    </section>
  );
}
