import { MaskLines, Reveal } from "./Reveal";

/** Standard section header: eyebrow label, masked title, optional lead. */
export function SectionHead({
  eyebrow,
  lines,
  lead,
  id,
  twoTone = false,
}: {
  eyebrow: string;
  lines: string[];
  lead?: string;
  id?: string;
  /** set every line after the first in the quieter ink */
  twoTone?: boolean;
}) {
  return (
    <div className="mb-14 grid gap-8 md:mb-20 md:grid-cols-12">
      <div className="md:col-span-7">
        <Reveal>
          <p className="eyebrow eyebrow-accent mb-8">{eyebrow}</p>
        </Reveal>
        <h2 id={id} className="display-lg">
          <MaskLines lines={lines} quietAfterFirst={twoTone} />
        </h2>
      </div>
      {lead && (
        <Reveal className="md:col-span-4 md:col-start-9 md:self-end" delay={0.1}>
          <p className="lead">{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
