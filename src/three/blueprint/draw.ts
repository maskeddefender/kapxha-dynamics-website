/**
 * Draughting helpers. Everything is a polyline in drawing-board pixels (x right, y down),
 * so parts, hatching and hardware can be described in the same coordinates as the plates.
 */
export type Point = readonly [number, number];
export type Stroke = readonly Point[];

const TAU = Math.PI * 2;
const lerp = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const length = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** unit normal of the segment a → b */
const normal = (a: Point, b: Point): Point => {
  const l = length(a, b) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
};

export const closed = (points: Stroke): Point[] => [...points, points[0]];

export const rect = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export function arc(cx: number, cy: number, r: number, from = 0, to = TAU, sides = 24): Point[] {
  return Array.from({ length: sides + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / sides;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
  });
}

export const circle = (cx: number, cy: number, r: number) =>
  arc(cx, cy, r, 0, TAU, Math.max(8, Math.min(36, Math.round(r * 1.2))));

export const rings = (cx: number, cy: number, ...radii: number[]) => radii.map((r) => circle(cx, cy, r));

/** A slotted screw head. */
export const screw = (cx: number, cy: number, r = 4): Stroke[] => [
  circle(cx, cy, r),
  [
    [cx - r * 0.7, cy + r * 0.7],
    [cx + r * 0.7, cy - r * 0.7],
  ],
];

/** Small screws spaced round a circle. */
export const boltCircle = (cx: number, cy: number, r: number, count: number, bolt = 2.6): Stroke[] =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * TAU + 0.4;
    return circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, bolt);
  });

/** Radial marks between two radii: dials, gear teeth, spokes. */
export const ticks = (cx: number, cy: number, r1: number, r2: number, count: number, from = 0, to = TAU): Stroke[] =>
  Array.from({ length: count }, (_, i) => {
    const a = from + ((to - from) * i) / count;
    return [
      [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1],
      [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2],
    ] as const;
  });

/** Cross-members between two rails a0→a1 and b0→b1: ribs, bellows, segmented bands. */
export const rungs = (a0: Point, a1: Point, b0: Point, b1: Point, count: number): Stroke[] =>
  Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return [lerp(a0, a1, t), lerp(b0, b1, t)] as const;
  });

/** A row of vent slots, each a narrow box, stepped by (dx, dy). */
export const slots = (at: Point, along: Point, thickness: number, count: number, step: Point): Stroke[] =>
  Array.from({ length: count }, (_, i) => {
    const a: Point = [at[0] + step[0] * i, at[1] + step[1] * i];
    const b: Point = [a[0] + along[0], a[1] + along[1]];
    const n = normal(a, b);
    return closed([
      a,
      b,
      [b[0] + n[0] * thickness, b[1] + n[1] * thickness],
      [a[0] + n[0] * thickness, a[1] + n[1] * thickness],
    ]);
  });

/** A copy of an open polyline, shifted sideways. */
export function parallel(points: Stroke, distance: number): Point[] {
  return points.map((p, i) => {
    const before = i > 0 ? normal(points[i - 1], p) : null;
    const after = i < points.length - 1 ? normal(p, points[i + 1]) : null;
    const nx = ((before?.[0] ?? after![0]) + (after?.[0] ?? before![0])) / 2;
    const ny = ((before?.[1] ?? after![1]) + (after?.[1] ?? before![1])) / 2;
    const l = Math.hypot(nx, ny) || 1;
    const miter = Math.min(2, 1 / l);
    return [p[0] + (nx / l) * distance * miter, p[1] + (ny / l) * distance * miter] as const;
  });
}

/** A closed outline drawn `distance` pixels inside a polygon. */
export function inset(polygon: Stroke, distance: number): Point[] {
  let area = 0;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const inward = area > 0 ? distance : -distance;
  const count = polygon.length;
  return closed(
    polygon.map((p, i) => {
      const n1 = normal(polygon[(i + count - 1) % count], p);
      const n2 = normal(p, polygon[(i + 1) % count]);
      const nx = n1[0] + n2[0];
      const ny = n1[1] + n2[1];
      const dot = 1 + n1[0] * n2[0] + n1[1] * n2[1];
      const k = inward / Math.max(0.45, dot);
      return [p[0] + nx * k, p[1] + ny * k] as const;
    }),
  );
}

/** Parallel shading strokes clipped to a polygon. */
export function hatch(polygon: Stroke, spacing: number, degrees = 45): Stroke[] {
  const a = (degrees * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const turned = polygon.map(([x, y]) => [x * cos + y * sin, -x * sin + y * cos] as const);
  const back = (x: number, y: number): Point => [x * cos - y * sin, x * sin + y * cos];
  const ys = turned.map((p) => p[1]);
  const out: Stroke[] = [];
  for (let y = Math.min(...ys) + spacing / 2; y < Math.max(...ys); y += spacing) {
    const crossings: number[] = [];
    for (let i = 0; i < turned.length; i++) {
      const p = turned[i];
      const q = turned[(i + 1) % turned.length];
      if (p[1] > y !== q[1] > y) crossings.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    }
    crossings.sort((m, n) => m - n);
    for (let i = 0; i + 1 < crossings.length; i += 2) out.push([back(crossings[i], y), back(crossings[i + 1], y)]);
  }
  return out;
}

/** Light construction strokes that run past the corners, as a draughtsman leaves them. */
export function sketch(polygon: Stroke, overshoot = 9): Stroke[] {
  return polygon.map((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const l = length(a, b) || 1;
    const n = normal(a, b);
    const shift = (((i * 7) % 5) - 2) * 0.7;
    const over = Math.min(overshoot, l * 0.35) * (0.5 + ((i * 3) % 4) / 4);
    return [lerp(a, b, -over / l), lerp(a, b, 1 + over / l)].map(
      (p) => [p[0] + n[0] * shift, p[1] + n[1] * shift] as const,
    );
  });
}

export function bezier(p0: Point, p1: Point, p2: Point, p3: Point, steps = 18): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const u = 1 - t;
    const mix = (k: 0 | 1) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
    return [mix(0), mix(1)] as const;
  });
}

/** A sheathed cable: two edges and binding bands. */
export function cable(p0: Point, p1: Point, p2: Point, p3: Point, width = 7): Stroke[] {
  const path = bezier(p0, p1, p2, p3);
  const a = parallel(path, width / 2);
  const b = parallel(path, -width / 2);
  return [a, b, ...path.flatMap((_, i) => (i % 3 === 1 ? [[a[i], b[i]] as const] : []))];
}

/** A hydraulic ram: sleeve, rod and an eye at each end. */
export function piston(from: Point, to: Point, radius: number): Stroke[] {
  const n = normal(from, to);
  const side = (t: number, r: number): Point => {
    const p = lerp(from, to, t);
    return [p[0] + n[0] * r, p[1] + n[1] * r];
  };
  const tube = (t0: number, t1: number, r: number) => closed([side(t0, r), side(t1, r), side(t1, -r), side(t0, -r)]);
  return [
    tube(0.08, 0.58, radius),
    tube(0.58, 0.92, radius * 0.5),
    [side(0.08, radius * 0.4), side(0.58, radius * 0.4)],
    [side(0.16, radius), side(0.16, -radius)],
    [side(0.52, radius), side(0.52, -radius)],
    ...rings(from[0], from[1], radius * 0.9, radius * 0.35),
    ...rings(to[0], to[1], radius * 0.9, radius * 0.35),
  ];
}

/** A toothed wheel with a hub. */
export const gear = (cx: number, cy: number, r: number, teeth = 16): Stroke[] => [
  ...rings(cx, cy, r, r * 0.55, r * 0.18),
  ...ticks(cx, cy, r, r * 1.2, teeth),
  ...ticks(cx, cy, r * 0.18, r * 0.55, 5),
];

export function dashed(from: Point, to: Point, on = 12, off = 7): Stroke[] {
  const total = length(from, to);
  const out: Stroke[] = [];
  for (let d = 0; d < total; d += on + off)
    out.push([lerp(from, to, d / total), lerp(from, to, Math.min(1, (d + on) / total))]);
  return out;
}

/** Rows of short dashes that read as a block of fine annotation text. */
export function notes(x: number, y: number, width: number, rows: number, gap = 9): Stroke[] {
  const out: Stroke[] = [];
  for (let row = 0; row < rows; row++) {
    const end = x + width * (0.55 + ((row * 37) % 46) / 100);
    for (let at = x, word = row; at < end; word++) {
      const size = 5 + ((word * 13) % 17);
      out.push([
        [at, y + row * gap],
        [Math.min(end, at + size), y + row * gap],
      ]);
      at += size + 4;
    }
  }
  return out;
}
