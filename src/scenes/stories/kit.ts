/** Drawing tools for the animated explainers. Scenes are laid out on a 1000 x 600 board. */

export const BOARD = { width: 1000, height: 600 };

export type Colors = { paper: string; bone: string; accent: string; danger: string };

export type Scene = {
  c: CanvasRenderingContext2D;
  colors: Colors;
  /** story time in seconds */
  t: number;
  /** CSS pixels per board unit */
  unit: number;
  /** the part of the board plane that is actually visible, which may be larger than the board */
  view: { left: number; top: number; right: number; bottom: number };
  /** overall fade used at the ends of the loop */
  fade: number;
  /** painted as a card preview, under the card's own header and footer marks */
  compact?: boolean;
};

export type Story = {
  duration: number;
  phases: readonly { label: string; at: number }[];
  /** the single frame shown under reduced motion */
  stillAt: number;
  alt: string;
  paint: (scene: Scene) => void;
};

export type Point = readonly [number, number];

export const TAU = Math.PI * 2;
export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const between = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** Eased 0 → 1 as `t` moves from `from` to `to`. */
export function span(t: number, from: number, to: number) {
  const k = clamp((t - from) / (to - from));
  return k * k * (3 - 2 * k);
}

/** A repeatable pseudo-random number in 0–1. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function curve(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const at = (i: 0 | 1) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i];
  return [at(0), at(1)];
}

export const samples = (p: readonly [Point, Point, Point, Point], upTo = 1, steps = 40): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => curve(...p, (i / steps) * upTo));

export type Style = {
  color?: string;
  alpha?: number;
  /** line width in CSS pixels */
  width?: number;
  /** dash pattern in CSS pixels */
  dash?: number[];
  /** dash travel in CSS pixels */
  shift?: number;
  fill?: string;
  fillAlpha?: number;
};

function apply(s: Scene, style: Style, close: boolean) {
  const { c } = s;
  if (style.fill) {
    c.globalAlpha = (style.fillAlpha ?? style.alpha ?? 1) * s.fade;
    c.fillStyle = style.fill;
    c.fill();
  }
  if (style.color) {
    c.globalAlpha = (style.alpha ?? 1) * s.fade;
    c.strokeStyle = style.color;
    c.lineWidth = (style.width ?? 1.2) / s.unit;
    c.setLineDash((style.dash ?? []).map((d) => d / s.unit));
    c.lineDashOffset = -(style.shift ?? 0) / s.unit;
    c.lineJoin = "round";
    c.stroke();
    c.setLineDash([]);
  }
  if (close) c.globalAlpha = 1;
}

export function path(s: Scene, points: readonly Point[], style: Style, closed = false) {
  if (points.length < 2) return;
  s.c.beginPath();
  s.c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) s.c.lineTo(points[i][0], points[i][1]);
  if (closed) s.c.closePath();
  apply(s, style, true);
}

export const segment = (s: Scene, a: Point, b: Point, style: Style) => path(s, [a, b], style);

export function ring(s: Scene, x: number, y: number, rx: number, style: Style, ry = rx, from = 0, to = TAU) {
  if (rx <= 0 || ry <= 0) return;
  s.c.beginPath();
  s.c.ellipse(x, y, rx, ry, 0, from, to);
  apply(s, style, true);
}

export const box = (s: Scene, x: number, y: number, w: number, h: number, style: Style) =>
  path(
    s,
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    style,
    true,
  );

/** Corner marks, as a tracker draws them. */
export function brackets(s: Scene, x: number, y: number, half: number, style: Style) {
  for (const i of [-1, 1]) {
    for (const j of [-1, 1]) {
      const cx = x + i * half;
      const cy = y + j * half;
      path(
        s,
        [
          [cx - i * half * 0.45, cy],
          [cx, cy],
          [cx, cy - j * half * 0.45],
        ],
        style,
      );
    }
  }
}

/** Small drafting type. Never smaller than `floor` CSS pixels. */
export function text(
  s: Scene,
  value: string,
  x: number,
  y: number,
  { color = s.colors.bone, alpha = 1, size = 13, align = "center" as CanvasTextAlign, floor = 9, weight = 500 } = {},
) {
  const { c } = s;
  const pixels = Math.max(floor, size * s.unit);
  c.font = `${weight} ${pixels / s.unit}px "Geist Mono Variable", ui-monospace, monospace`;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.globalAlpha = alpha * s.fade;
  // a halo of page colour keeps words readable over busy linework
  c.lineWidth = 4 / s.unit;
  c.strokeStyle = s.colors.paper;
  c.lineJoin = "round";
  c.strokeText(value, x, y);
  c.fillStyle = color;
  c.fillText(value, x, y);
  c.globalAlpha = 1;
}

/** A detailed delta-wing aircraft seen from above, nose along +x before rotation. */
export function aircraft(
  s: Scene,
  x: number,
  y: number,
  angle: number,
  size: number,
  { alpha = 1, color = s.colors.bone, ghost = false, squash = 1 } = {},
) {
  const { c } = s;
  c.save();
  c.translate(x, y);
  c.scale(1, squash);
  c.rotate(angle);
  c.scale(size / 60, size / 60);
  const inner = { ...s, unit: s.unit * (size / 60) };
  const hull: Point[] = [
    [62, 0],
    [48, -8],
    [18, -10],
    [-34, -56],
    [-48, -56],
    [-38, -9],
    [-50, -6],
    [-50, 6],
    [-38, 9],
    [-48, 56],
    [-34, 56],
    [18, 10],
    [48, 8],
  ];
  if (ghost) {
    path(inner, hull, { color, alpha, width: 1.2, dash: [4, 4] }, true);
  } else {
    path(inner, hull, { color, alpha, width: 1.6, fill: s.colors.paper }, true);
    const fine = { color, alpha: alpha * 0.55, width: 0.8 };
    segment(inner, [58, 0], [-48, 0], fine);
    for (const side of [-1, 1]) {
      path(
        inner,
        [
          [26, side * 9],
          [-30, side * 50],
        ],
        fine,
      );
      segment(inner, [-34, side * 11], [-43, side * 54], fine);
      for (const at of [0.3, 0.55, 0.8])
        segment(inner, [4 - at * 36, side * (10 + at * 40)], [-37 - at * 6, side * (10 + at * 42)], fine);
      path(
        inner,
        [
          [-30, side * 56],
          [-56, side * 62],
          [-56, side * 50],
          [-46, side * 50],
        ],
        { color, alpha, width: 1.2 },
      );
    }
    box(inner, -6, -5, 26, 10, fine);
    ring(inner, 44, 0, 4, fine);
    // pusher propeller
    const spin = Math.sin(s.t * 40) * 17;
    segment(inner, [-54, -spin], [-54, spin], { color, alpha: alpha * 0.8, width: 1.2 });
    ring(inner, -54, 0, 3, { color: s.colors.accent, alpha: alpha * 0.4, width: 1 }, 18);
  }
  c.restore();
}

/** The hexagonal core, lit by `power`. */
export function core(s: Scene, x: number, y: number, r: number, power: number) {
  if (power <= 0.01) return;
  const hex = (radius: number, turn: number): Point[] =>
    Array.from({ length: 6 }, (_, i) => [
      x + Math.cos((i / 6) * TAU + turn) * radius,
      y + Math.sin((i / 6) * TAU + turn) * radius,
    ]);
  path(
    s,
    hex(r, s.t),
    { color: s.colors.accent, alpha: power, width: 1.8, fill: s.colors.accent, fillAlpha: power * 0.18 },
    true,
  );
  path(s, hex(r * 1.7, -s.t * 0.6), { color: s.colors.accent, alpha: power * 0.7, width: 1, dash: [5, 4] }, true);
  ring(s, x, y, r * 0.35, { fill: s.colors.accent, fillAlpha: power });
  for (const offset of [0, 0.5]) {
    const k = (s.t * 0.7 + offset) % 1;
    ring(s, x, y, r * (1.6 + k * 3), { color: s.colors.accent, alpha: power * 0.6 * (1 - k), width: 1 });
  }
}

/** A status tag pinned to a corner of the canvas, sized in CSS pixels. */
export function status(s: Scene, value: string, color: string, side: "left" | "right" = "left") {
  const { c, unit, view } = s;
  const px = (n: number) => n / unit;
  c.font = `600 ${px(10)}px "Geist Mono Variable", ui-monospace, monospace`;
  const width = c.measureText(value).width + px(30);
  const x = side === "left" ? view.left + px(12) : view.right - px(12) - width;
  const y = view.top + px(12);
  box(s, x, y, width, px(24), { color, alpha: 0.8, width: 1, fill: s.colors.paper, fillAlpha: 0.92 });
  ring(s, x + px(11), y + px(12), px(3), { fill: color, fillAlpha: 0.45 + 0.55 * Math.abs(Math.sin(s.t * 4)) });
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.globalAlpha = s.fade;
  c.fillStyle = color;
  c.fillText(value, x + px(21), y + px(12.5));
  c.globalAlpha = 1;
}
