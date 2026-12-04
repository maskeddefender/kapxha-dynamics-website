import { MARK, WORD, type Region } from "../../lib/brandArt";

/** Seconds until every particle has landed; the crisp logo's reveal starts here. */
export const ASSEMBLE = 3;

export const ATLAS = { columns: 4, rows: 4, width: 96, height: 60, src: "/brand/atlas.jpg" } as const;

/** Particle kinds: a speck, one of the four glyphs (Glyph + index), or a thumbnail. */
export const Kind = { Speck: 0, Glyph: 1, Image: 5 } as const;

const random = (a: number, b: number) => a + Math.random() * (b - a);
/** When an ease-out close to the reveal's cubic-bezier(0.16, 1, 0.3, 1) reaches `fraction`. */
const whenReached = (fraction: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, fraction)), 0.25);
const across = (x: number, region: Region) => (x - region.left) / (region.right - region.left);

/** Landing points on the logo's ink, about `wanted` of them, in the box's pixels. */
export function sampleInk(logo: HTMLImageElement, width: number, height: number, wanted: number) {
  const probe = document.createElement("canvas");
  probe.width = Math.max(1, Math.round(width));
  probe.height = Math.max(1, Math.round(height));
  const c = probe.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(logo, 0, 0, probe.width, probe.height);
  const pixels = c.getImageData(0, 0, probe.width, probe.height).data;
  const inked = (i: number) => pixels[i] > 110;

  let ink = 0;
  for (let i = 3; i < pixels.length; i += 16) if (inked(i)) ink++;
  const step = Math.max(1.6, Math.sqrt((ink * 4) / wanted));

  const points: [number, number][] = [];
  for (let y = 0; y < probe.height; y += step) {
    for (let x = 0; x < probe.width; x += step) {
      if (inked((Math.floor(y) * probe.width + Math.floor(x)) * 4 + 3)) points.push([x, y]);
    }
  }
  return { points, step };
}

export type Box = { left: number; top: number; width: number; height: number };

/**
 * One particle per landing point plus `sprites` extra drones, humanoids and thumbnails, stored as
 * parallel typed arrays. Each starts anywhere around the logo at any depth, and dissolves as the
 * crisp logo is revealed over its landing point.
 */
export function createParticles(
  { points, step }: ReturnType<typeof sampleInk>,
  box: Box,
  reach: number,
  sprites: number,
  images: boolean,
) {
  const count = points.length + sprites;
  const p = {
    count,
    /** landing point */
    tx: new Float32Array(count),
    ty: new Float32Array(count),
    /** start point and depth */
    sx: new Float32Array(count),
    sy: new Float32Array(count),
    sz: new Float32Array(count),
    /** how far the approach spirals, radians */
    spin: new Float32Array(count),
    delay: new Float32Array(count),
    span: new Float32Array(count),
    size: new Float32Array(count),
    /** when it starts to dissolve */
    fade: new Float32Array(count),
    /** last drawn position, for streaks and headings */
    px: new Float32Array(count).fill(Number.NaN),
    py: new Float32Array(count).fill(Number.NaN),
    kind: new Uint8Array(count),
    /** 0 ink, 1 accent */
    tone: new Uint8Array(count),
    /** thumbnail index in the atlas */
    cell: new Uint8Array(count),
  };
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;

  for (let i = 0; i < count; i++) {
    const sprite = i >= points.length;
    const [lx, ly] = sprite ? points[Math.floor(Math.random() * points.length)] : points[i];
    const jitter = sprite ? 0 : step / 3;
    p.tx[i] = box.left + lx + random(-jitter, jitter);
    p.ty[i] = box.top + ly + random(-jitter, jitter);

    // from anywhere around, either deep behind the logo or past the viewer's shoulder
    const angle = Math.random() * Math.PI * 2;
    const distance = random(0.55, 1.5) * reach;
    p.sx[i] = cx + Math.cos(angle) * distance;
    p.sy[i] = cy + Math.sin(angle) * distance * 0.75;
    p.sz[i] = Math.random() < 0.35 ? random(0.18, 0.6) : Math.exp(random(Math.log(1.2), Math.log(4.5)));
    p.spin[i] = random(-1, 1) * random(0.6, 2.2);

    p.delay[i] = sprite ? random(0, 0.7) : random(0.1, 1.1);
    p.span[i] = Math.min(sprite ? random(1.6, 2.2) : random(1.3, 1.85), ASSEMBLE - 0.05 - p.delay[i]);
    p.size[i] = sprite ? random(0.55, 1.05) : random(0.9, 1.9) * Math.max(1, step / 2.4);
    p.tone[i] = Math.random() < 0.16 ? 1 : 0;
    if (sprite) {
      p.kind[i] = images && Math.random() < 0.3 ? Kind.Image : Kind.Glyph + Math.floor(Math.random() * 4);
      p.cell[i] = Math.floor(Math.random() * ATLAS.columns * ATLAS.rows);
    }

    // the same schedule as BrandSignature's reveal
    const fx = (p.tx[i] - box.left) / box.width;
    const fy = (p.ty[i] - box.top) / box.height;
    if (fy < MARK.bottom && fx > MARK.left - 0.02) p.fade[i] = ASSEMBLE + 1.2 * whenReached(across(fx, MARK));
    else if (fy < WORD.bottom) p.fade[i] = ASSEMBLE + 0.3 + 1.3 * whenReached(across(fx, WORD));
    else p.fade[i] = ASSEMBLE + 1.25 + random(0, 0.5);
    if (sprite) p.fade[i] = Math.min(p.fade[i], ASSEMBLE);
  }
  return p;
}

export type Particles = ReturnType<typeof createParticles>;
