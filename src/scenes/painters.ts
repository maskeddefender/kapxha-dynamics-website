/** Canvas painters for the generated stand-ins used until real photography is supplied. */
import type { Palette } from "./palette";

type Ctx = CanvasRenderingContext2D;

/** Canvas size in CSS pixels, elapsed seconds and the theme colours. */
export type Frame = { w: number; h: number; t: number; pal: Palette };

/** Line colour at a given strength, boosted where the theme needs more contrast. */
const stroke = (pal: Palette) => (alpha: number) => `rgba(${pal.bone},${Math.min(1, alpha * pal.boost)})`;

const wave = (x: number, t: number, seed: number) =>
  Math.sin(x * 1.0 + seed + t * 0.5) * 0.5 +
  Math.sin(x * 2.3 + seed * 1.7 - t * 0.35) * 0.3 +
  Math.sin(x * 5.1 + seed * 0.4 + t * 0.2) * 0.14 +
  Math.sin(x * 9.7 + seed * 2.9) * 0.06;

function terrain(c: Ctx, { w, h, t, pal }: Frame) {
  const line = stroke(pal);
  const layers = 34;
  for (let i = 0; i < layers; i++) {
    const p = i / (layers - 1);
    const base = h * (0.34 + 0.62 * Math.pow(p, 1.25));
    const amp = h * (0.035 + 0.12 * p);
    c.beginPath();
    c.moveTo(-4, h + 4);
    for (let x = -4; x <= w + 8; x += 6) {
      const nx = (x / w) * 4.2 + i * 0.09;
      const y = base - amp * (wave(nx, t * 0.6, i * 0.31) + 0.35);
      c.lineTo(x, y);
    }
    c.lineTo(w + 8, h + 4);
    c.closePath();
    c.fillStyle = `rgb(${pal.ink})`;
    c.fill();
    c.strokeStyle = line(0.1 + 0.4 * p);
    c.lineWidth = 1;
    c.stroke();
  }
}

function grid(c: Ctx, { w, h, t, pal }: Frame) {
  const line = stroke(pal);
  const hy = h * 0.42;
  const vx = w * 0.62;
  c.lineWidth = 1;
  // horizontals
  for (let i = 0; i < 28; i++) {
    const p = ((i + ((t * 0.18) % 1)) / 28) % 1;
    const y = hy + Math.pow(p, 2.1) * (h - hy);
    c.strokeStyle = line(0.04 + 0.22 * p);
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  // verticals converging
  for (let i = -24; i <= 24; i++) {
    const bx = vx + i * (w * 0.09);
    c.strokeStyle = line(0.05 + 0.1 * (1 - Math.abs(i) / 24));
    c.beginPath();
    c.moveTo(vx + i * (w * 0.012), hy);
    c.lineTo(bx, h);
    c.stroke();
  }
  // horizon + marker
  c.strokeStyle = `rgba(${pal.accent},0.55)`;
  c.beginPath();
  c.moveTo(vx - 36, hy);
  c.lineTo(vx + 36, hy);
  c.moveTo(vx, hy - 36);
  c.lineTo(vx, hy + 36);
  c.stroke();
}

function orbit(c: Ctx, { w, h, t, pal }: Frame) {
  const line = stroke(pal);
  const cx = w * 0.6;
  const cy = h * 0.5;
  const R = Math.min(w, h) * 0.46;
  c.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const rx = R * (0.35 + i * 0.1);
    const ry = rx * (0.28 + 0.05 * i);
    const rot = (i * Math.PI) / 11 + t * 0.04 * (i % 2 ? 1 : -1);
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    c.strokeStyle = line(0.08 + i * 0.025);
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.stroke();
    const a = t * (0.25 + i * 0.05) + i * 1.3;
    c.fillStyle = i === 4 ? `rgb(${pal.accent})` : line(0.7);
    c.beginPath();
    c.arc(Math.cos(a) * rx, Math.sin(a) * ry, i === 4 ? 3.2 : 2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.strokeStyle = line(0.12);
  c.beginPath();
  c.moveTo(cx - R * 1.2, cy);
  c.lineTo(cx + R * 1.2, cy);
  c.moveTo(cx, cy - R);
  c.lineTo(cx, cy + R);
  c.stroke();
}

function contours(c: Ctx, { w, h, t, pal }: Frame) {
  const line = stroke(pal);
  const centers = [
    { x: w * 0.3, y: h * 0.58, s: 1 },
    { x: w * 0.72, y: h * 0.4, s: 0.8 },
  ];
  c.lineWidth = 1;
  centers.forEach((ct, k) => {
    for (let i = 1; i <= 22; i++) {
      const r = Math.min(w, h) * 0.04 * i * ct.s;
      c.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.05) {
        const n = 1 + 0.11 * Math.sin(a * 3 + i * 0.23 + t * 0.25 + k) + 0.06 * Math.sin(a * 5 - i * 0.17 - t * 0.2);
        const x = ct.x + Math.cos(a) * r * n * 1.35;
        const y = ct.y + Math.sin(a) * r * n * 0.85;
        if (a === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.strokeStyle = line(0.05 + 0.012 * (23 - i));
      c.stroke();
    }
  });
}

function path(c: Ctx, { w, h, t, pal }: Frame) {
  const line = stroke(pal);
  c.lineWidth = 1;
  c.fillStyle = line(0.16);
  const step = Math.max(28, Math.round(w / 30));
  for (let x = step; x < w; x += step) for (let y = step; y < h; y += step) c.fillRect(x, y, 1.5, 1.5);

  const P = [
    [w * 0.06, h * 0.78],
    [w * 0.3, h * 0.2],
    [w * 0.62, h * 0.95],
    [w * 0.94, h * 0.28],
  ];
  const bez = (u: number): [number, number] => {
    const m = 1 - u;
    return [
      m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0],
      m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1],
    ];
  };
  c.setLineDash([3, 7]);
  c.strokeStyle = line(0.28);
  c.beginPath();
  for (let u = 0; u <= 1.001; u += 0.01) {
    const [x, y] = bez(u);
    if (u === 0) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.stroke();
  c.setLineDash([]);

  const head = (t * 0.08) % 1;
  c.strokeStyle = `rgba(${pal.accent},0.9)`;
  c.lineWidth = 1.5;
  c.beginPath();
  for (let u = Math.max(0, head - 0.14); u <= head; u += 0.005) {
    const [x, y] = bez(u);
    if (u <= Math.max(0, head - 0.14) + 0.0001) c.moveTo(x, y);
    else c.lineTo(x, y);
  }
  c.stroke();
  const [hx, hy] = bez(head);
  c.fillStyle = `rgb(${pal.accent})`;
  c.beginPath();
  c.arc(hx, hy, 3.5, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = `rgba(${pal.accent},0.4)`;
  c.beginPath();
  c.arc(hx, hy, 11, 0, Math.PI * 2);
  c.stroke();
  // waypoints
  c.fillStyle = `rgb(${pal.ink})`;
  c.strokeStyle = line(0.6);
  [0, 0.33, 0.66, 1].forEach((u) => {
    const [x, y] = bez(u);
    c.beginPath();
    c.rect(x - 4, y - 4, 8, 8);
    c.fill();
    c.stroke();
  });
}

export const painters = { terrain, grid, orbit, contours, path } as const;

export type SceneKind = keyof typeof painters;

/** Background wash plus the chosen pattern. */
export function paintScene(c: Ctx, kind: SceneKind, frame: Frame) {
  const { w, h, pal } = frame;
  c.clearRect(0, 0, w, h);
  c.fillStyle = `rgb(${pal.ink})`;
  c.fillRect(0, 0, w, h);
  const glow = c.createRadialGradient(w * 0.7, h * 0.35, 0, w * 0.7, h * 0.35, Math.max(w, h) * 0.8);
  glow.addColorStop(0, `rgba(${pal.glow},${pal.glowAlpha})`);
  glow.addColorStop(1, `rgba(${pal.ink},0)`);
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
  painters[kind](c, frame);
}
