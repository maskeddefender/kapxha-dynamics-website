/**
 * A small 3D line renderer on a 2D canvas for the page-header scenes. World axes: x right, y up,
 * z toward the viewer. Lines and dots are batched by style and drawn by `flush`, labels on top.
 */
import type { Palette } from "../palette";

export type Vec = readonly [number, number, number];
export type Tone = "bone" | "accent" | "danger";

export const TAU = Math.PI * 2;
export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
export const lerp = (a: Vec, b: Vec, t: number): Vec => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
export const distance = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
/** Eased 0 → 1 as `t` moves from `from` to `to`. */
export const span = (t: number, from: number, to: number) => {
  const k = clamp((t - from) / (to - from));
  return k * k * (3 - 2 * k);
};
/** A repeatable pseudo-random number in 0–1. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** A point on a quadratic curve. */
export const bend = (a: Vec, via: Vec, b: Vec, t: number): Vec => lerp(lerp(a, via, t), lerp(via, b, t), t);

export type View = {
  width: number;
  height: number;
  yaw: number;
  pitch: number;
  extent: readonly [number, number];
  rise?: number;
};

type Screen = { x: number; y: number; k: number; z: number };

type Stroke = { width?: number; closed?: boolean };

/** Camera distance in world units: smaller exaggerates the perspective. */
const CAMERA = 6;

function batch(map: Map<string, Path2D>, name: string) {
  let found = map.get(name);
  if (!found) map.set(name, (found = new Path2D()));
  return found;
}

export function createSpace(c: CanvasRenderingContext2D, palette: Palette, danger: string) {
  const colors: Record<Tone, string> = {
    bone: `rgb(${palette.bone})`,
    accent: `rgb(${palette.accent})`,
    danger,
  };
  const paper = `rgb(${palette.ink})`;
  const strokes = new Map<string, Path2D>();
  const fills = new Map<string, Path2D>();
  const labels: (() => void)[] = [];
  let view: View = { width: 1, height: 1, yaw: 0, pitch: 0, extent: [1, 1] };
  let unit = 1;
  let [cy, sy, cp, sp] = [1, 0, 1, 0];

  const project = ([x, y, z]: Vec): Screen => {
    const rx = x * cy + z * sy;
    const rz = z * cy - x * sy;
    const ry = y * cp - rz * sp;
    const depth = rz * cp + y * sp;
    const k = CAMERA / Math.max(0.5, CAMERA - depth);
    return { x: view.width / 2 + rx * unit * k, y: view.height / 2 - (ry * k + (view.rise ?? 0)) * unit, k, z: depth };
  };

  /** Batch key: tone, opacity step (nearer is stronger) and width. */
  const key = (tone: Tone, alpha: number, depth: number, width: number) => {
    const strength = clamp(alpha * palette.boost * clamp(0.82 + depth * 0.22, 0.45, 1.25));
    return strength < 0.02 ? null : `${tone}|${Math.ceil(strength * 12)}|${width}`;
  };
  function path(points: readonly Vec[], tone: Tone, alpha: number, { width = 1, closed = false }: Stroke = {}) {
    if (points.length < 2) return;
    const screen = points.map(project);
    const name = key(tone, alpha, screen.reduce((sum, p) => sum + p.z, 0) / screen.length, width);
    if (!name) return;
    const target = batch(strokes, name);
    target.moveTo(screen[0].x, screen[0].y);
    for (let i = 1; i < screen.length; i++) target.lineTo(screen[i].x, screen[i].y);
    if (closed) target.closePath();
  }

  return {
    project,
    path,
    get small() {
      return view.width < 520;
    },
    begin(next: View) {
      view = next;
      unit = Math.min(next.width / (2 * next.extent[0]), next.height / (2 * next.extent[1]));
      [cy, sy, cp, sp] = [Math.cos(next.yaw), Math.sin(next.yaw), Math.cos(next.pitch), Math.sin(next.pitch)];
    },
    line: (a: Vec, b: Vec, tone: Tone, alpha: number, width = 1) => path([a, b], tone, alpha, { width }),
    /** `size` is a radius in CSS pixels at the middle depth */
    dot(at: Vec, size: number, tone: Tone, alpha: number) {
      const p = project(at);
      const name = key(tone, alpha, p.z, 0);
      if (!name) return;
      const target = batch(fills, name);
      const r = size * p.k;
      target.moveTo(p.x + r, p.y);
      target.arc(p.x, p.y, r, 0, TAU);
    },
    /** corner brackets in screen space, as a tracker draws them; `half` in CSS pixels */
    brackets(at: Vec, half: number, tone: Tone, alpha: number) {
      const p = project(at);
      const name = key(tone, alpha, p.z, 1.4);
      if (!name) return;
      const target = batch(strokes, name);
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          const x = p.x + i * half;
          const y = p.y + j * half;
          target.moveTo(x - i * half * 0.45, y);
          target.lineTo(x, y);
          target.lineTo(x, y - j * half * 0.45);
        }
      }
    },
    /** drawing-office type with a halo of page colour; offsets in CSS pixels */
    label(at: Vec, value: string, tone: Tone, alpha: number, dx = 0, dy = 0, align: CanvasTextAlign = "center") {
      const p = project(at);
      labels.push(() => {
        const size = view.width < 520 ? 9 : 11;
        c.font = `500 ${size}px "Geist Mono Variable", ui-monospace, monospace`;
        c.textAlign = align;
        c.textBaseline = "middle";
        // keep the words on the canvas
        const wide = c.measureText(value).width;
        const before = align === "left" ? 0 : align === "right" ? wide : wide / 2;
        const x = clamp(p.x + dx, before + 4, Math.max(before + 4, view.width - wide + before - 4));
        const y = clamp(p.y + dy, size, view.height - size);
        c.globalAlpha = clamp(alpha);
        c.lineWidth = 4;
        c.lineJoin = "round";
        c.strokeStyle = paper;
        c.strokeText(value, x, y);
        c.fillStyle = colors[tone];
        c.fillText(value, x, y);
      });
    },
    flush() {
      c.lineJoin = "round";
      c.lineCap = "round";
      for (const [name, shape] of strokes) {
        const [tone, level, width] = name.split("|");
        c.strokeStyle = colors[tone as Tone];
        c.globalAlpha = Number(level) / 12;
        c.lineWidth = Number(width);
        c.stroke(shape);
      }
      for (const [name, shape] of fills) {
        const [tone, level] = name.split("|");
        c.fillStyle = colors[tone as Tone];
        c.globalAlpha = Number(level) / 12;
        c.fill(shape);
      }
      for (const draw of labels) draw();
      c.globalAlpha = 1;
      strokes.clear();
      fills.clear();
      labels.length = 0;
    },
  };
}

export type Space = ReturnType<typeof createSpace>;

export type HoloScene = {
  alt: string;
  /** half width and half height of the world that must stay in view */
  extent: readonly [number, number];
  /** downward tilt of the camera, radians */
  pitch: number;
  /** moves the picture up, in world units: the near ground of a tilted scene hangs low */
  rise?: number;
  /** the moment shown under reduced motion */
  stillAt: number;
  paint: (space: Space, t: number) => void;
};
