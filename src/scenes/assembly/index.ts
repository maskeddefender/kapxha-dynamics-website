/**
 * The footer logo assembling itself: thousands of specks, with small drones, humanoids and
 * thumbnails of the site's imagery, fly in from every direction and depth, form the logo, then
 * dissolve as the crisp logo is revealed over them. Paths are random on every page load.
 *
 * Depth: a point at depth z is drawn at centre + offset / z, so z = 1 is the logo's plane.
 */
import { BRAND_ART } from "../../lib/brandArt";
import { readPalette } from "../palette";
import { drawGlyphs, GLYPH, UPRIGHT } from "./glyphs";
import { ATLAS, createParticles, Kind, sampleInk, type Particles } from "./particles";

export { ASSEMBLE } from "./particles";

/** Longest motion streak, in CSS pixels. */
const STREAK = 16;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeDepth = (t: number) => 1 - Math.pow(1 - t, 4);

function load(src: string) {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  return image.decode().then(
    () => image,
    () => null,
  );
}

type Scene = {
  c: CanvasRenderingContext2D;
  p: Particles;
  /** logo centre, the vanishing point */
  cx: number;
  cy: number;
  colors: string[];
  glyphs: HTMLCanvasElement[][];
  atlas: HTMLImageElement | null;
};

/** Draws every particle at time `t`. Specks are batched into a few stroked paths. */
function paint({ c, p, cx, cy, colors, glyphs, atlas }: Scene, t: number) {
  const streaks = new Map<string, Path2D>();

  for (let i = 0; i < p.count; i++) {
    const local = (t - p.delay[i]) / p.span[i];
    if (local <= 0) continue;
    const k = Math.min(1, local);
    const e = easeOut(k);
    // depth closes a little ahead of the sideways travel, and the approach spirals in
    const z = p.sz[i] + (1 - p.sz[i]) * easeDepth(k);
    const turn = p.spin[i] * (1 - e) * (1 - e);
    const ox = (p.sx[i] - p.tx[i]) * (1 - e);
    const oy = (p.sy[i] - p.ty[i]) * (1 - e);
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    let x = cx + (p.tx[i] + ox * cos - oy * sin - cx) / z;
    let y = cy + (p.ty[i] + ox * sin + oy * cos - cy) / z;
    if (k >= 1) {
      x += Math.sin(t * 3 + i) * 0.25;
      y += Math.cos(t * 2.6 + i * 1.7) * 0.25;
    }

    let alpha = Math.min(1, local * 5) * (1 - Math.min(1, Math.max(0, (t - p.fade[i]) / 0.28)));
    // very near means out of focus
    if (z < 0.6) alpha *= 0.25 + (0.75 * z) / 0.6;
    const lastX = p.px[i];
    const lastY = p.py[i];
    p.px[i] = x;
    p.py[i] = y;
    if (alpha <= 0.01) continue;

    if (p.kind[i] === Kind.Speck) {
      const width = Math.min(2.4, Math.max(0.6, p.size[i] / Math.sqrt(z)));
      const key = `${p.tone[i]}|${(Math.round(width * 2) / 2).toFixed(1)}|${alpha > 0.66 ? 3 : alpha > 0.33 ? 2 : 1}`;
      let path = streaks.get(key);
      if (!path) streaks.set(key, (path = new Path2D()));
      let fromX = Number.isNaN(lastX) ? x : lastX;
      let fromY = Number.isNaN(lastY) ? y : lastY;
      const length = Math.hypot(fromX - x, fromY - y);
      if (length > STREAK) {
        fromX = x + ((fromX - x) / length) * STREAK;
        fromY = y + ((fromY - y) / length) * STREAK;
      }
      path.moveTo(fromX, fromY);
      path.lineTo(x + 0.01, y);
      continue;
    }

    // sprites shrink into their landing point
    const scale = (p.size[i] / z) * (1 - Math.pow(k, 8));
    if (scale <= 0.05) continue;
    c.globalAlpha = alpha;
    if (p.kind[i] === Kind.Image && atlas) {
      const w = 34 * scale;
      const h = 21 * scale;
      const column = p.cell[i] % ATLAS.columns;
      const row = Math.floor(p.cell[i] / ATLAS.columns);
      c.drawImage(
        atlas,
        column * ATLAS.width,
        row * ATLAS.height,
        ATLAS.width,
        ATLAS.height,
        x - w / 2,
        y - h / 2,
        w,
        h,
      );
      c.strokeStyle = colors[1];
      c.lineWidth = 0.75;
      c.strokeRect(x - w / 2, y - h / 2, w, h);
    } else {
      const index = p.kind[i] - Kind.Glyph;
      const d = GLYPH * scale;
      c.save();
      c.translate(x, y);
      if (index !== UPRIGHT && !Number.isNaN(lastX)) c.rotate(Math.atan2(y - lastY, x - lastX));
      c.drawImage(glyphs[p.tone[i]][index], -d / 2, -d / 2, d, d);
      c.restore();
    }
  }

  c.lineCap = "round";
  for (const [key, path] of streaks) {
    const [tone, width, level] = key.split("|");
    c.strokeStyle = colors[Number(tone)];
    c.globalAlpha = Number(level) / 3;
    c.lineWidth = Number(width);
    c.stroke(path);
  }
  c.globalAlpha = 1;
}

type Options = {
  /** covers the area the particles fly through */
  canvas: HTMLCanvasElement;
  /** the crisp logo's box; particles land on its artwork */
  target: HTMLElement;
  onDone: () => void;
};

/** Plays the assembly once. Returns a function that stops it early. */
export function assemble({ canvas, target, onDone }: Options) {
  const c = canvas.getContext("2d");
  if (!c) {
    onDone();
    return () => {};
  }
  let stopped = false;
  let frame = 0;

  Promise.all([load(BRAND_ART.src), load(ATLAS.src)]).then(([logo, atlas]) => {
    if (stopped) return;
    if (!logo) return onDone();

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const area = canvas.getBoundingClientRect();
    const logoRect = target.getBoundingClientRect();
    const box = {
      left: logoRect.left - area.left,
      top: logoRect.top - area.top,
      width: logoRect.width,
      height: logoRect.height,
    };
    canvas.width = Math.round(area.width * ratio);
    canvas.height = Math.round(area.height * ratio);

    const small = area.width < 640;
    const ink = sampleInk(logo, box.width, box.height, small ? 1600 : 3600);
    if (!ink.points.length) return onDone();
    const p = createParticles(ink, box, Math.max(area.width, area.height), small ? 70 : 170, !!atlas);

    const palette = readPalette(document.documentElement);
    const colors = [`rgb(${palette.bone})`, `rgb(${palette.accent})`];
    const scene: Scene = {
      c,
      p,
      cx: box.left + box.width / 2,
      cy: box.top + box.height / 2,
      colors,
      glyphs: colors.map(drawGlyphs),
      atlas,
    };
    const end = Math.max(...p.fade) + 0.35;
    const start = performance.now();

    const tick = (now: number) => {
      if (stopped) return;
      const t = (now - start) / 1000;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, area.width, area.height);
      if (t > end) return onDone();
      paint(scene, t);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  });

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
  };
}
