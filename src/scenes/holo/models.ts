/** Wireframe shapes shared by the header scenes. Generic illustrations; all face +x with y up. */
import { add, lerp, TAU, type Space, type Tone, type Vec } from "./space";

export type Wire = readonly (readonly Vec[])[];

export const circle = (center: Vec, radius: number, axis: "x" | "y" | "z" = "y", steps = 32): Vec[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i / steps) * TAU;
    const [u, v] = [Math.cos(a) * radius, Math.sin(a) * radius];
    return add(center, axis === "y" ? [u, 0, v] : axis === "x" ? [0, u, v] : [u, v, 0]);
  });

/** The twelve edges of a box. */
export function box([x, y, z]: Vec, [w, h, d]: Vec): Wire {
  const face = (level: number): Vec[] => [
    [x - w / 2, level, z - d / 2],
    [x + w / 2, level, z - d / 2],
    [x + w / 2, level, z + d / 2],
    [x - w / 2, level, z + d / 2],
    [x - w / 2, level, z - d / 2],
  ];
  const low = face(y - h / 2);
  const high = face(y + h / 2);
  return [low, high, ...[0, 1, 2, 3].map((i) => [low[i], high[i]])];
}

const both = <T>(make: (side: 1 | -1) => T[]) => [...make(1), ...make(-1)];

export const delta: Wire = [
  [
    [1, 0, 0],
    [0.55, 0, 0.1],
    [-0.5, 0, 0.9],
    [-0.72, 0, 0.9],
    [-0.55, 0, 0.12],
    [-0.8, 0, 0],
    [-0.55, 0, -0.12],
    [-0.72, 0, -0.9],
    [-0.5, 0, -0.9],
    [0.55, 0, -0.1],
    [1, 0, 0],
  ],
  [
    [1, 0, 0],
    [0.5, 0.13, 0],
    [-0.4, 0.12, 0],
    [-0.8, 0, 0],
  ],
  circle([-0.84, 0, 0], 0.17, "x", 18),
  ...both((s) => [
    [
      [-0.5, 0, 0.9 * s],
      [-0.78, 0.28, 0.92 * s],
      [-0.76, 0, 0.9 * s],
    ] as Vec[],
    [
      [0.38, 0, 0.13 * s],
      [-0.6, 0, 0.68 * s],
    ] as Vec[],
    [
      [0.5, 0.13, 0],
      [-0.5, 0, 0.5 * s],
    ] as Vec[],
  ]),
];

const wheel = (x: number, z: number): Wire => [
  circle([x, -0.28, z], 0.24, "z", 14),
  circle([x, -0.28, z * 1.28], 0.24, "z", 14),
  circle([x, -0.28, z * 1.28], 0.08, "z", 8),
  ...[0, 1, 2, 3].map((i) => {
    const [u, v] = [Math.cos((i / 4) * TAU) * 0.24, Math.sin((i / 4) * TAU) * 0.24];
    return [
      [x + u, -0.28 + v, z],
      [x + u, -0.28 + v, z * 1.28],
    ] as Vec[];
  }),
];

export const rover: Wire = [
  ...box([0, -0.08, 0], [1.45, 0.26, 0.72]),
  ...[-0.55, 0, 0.55].flatMap((x) => both((s) => [...wheel(x, 0.45 * s)])),
  // roll cage and camera mast
  ...box([-0.12, 0.36, 0], [0.82, 0.04, 0.6]),
  ...both((s) =>
    [-0.53, 0.29].map(
      (x) =>
        [
          [x, 0.05, 0.3 * s],
          [x, 0.38, 0.3 * s],
        ] as Vec[],
    ),
  ),
  [
    [0.28, 0.38, 0],
    [0.28, 0.66, 0],
  ],
  ...box([0.31, 0.72, 0], [0.2, 0.13, 0.17]),
  circle([0.42, 0.72, 0], 0.045, "x", 10),
];

const hull = (y: number, width: number): Vec[] => [
  [0.95, y, 0],
  [0.55, y, width],
  [-0.8, y, width],
  [-0.8, y, -width],
  [0.55, y, -width],
  [0.95, y, 0],
];

export const vessel: Wire = [
  hull(0.05, 0.36),
  hull(-0.2, 0.24),
  ...[0, 1, 2, 3, 4].map((i) => [hull(0.05, 0.36)[i], hull(-0.2, 0.24)[i]]),
  ...box([-0.2, 0.2, 0], [0.55, 0.3, 0.4]),
  [
    [-0.25, 0.35, 0],
    [-0.25, 0.78, 0],
  ],
  circle([-0.25, 0.62, 0], 0.15, "y", 14),
  [
    [0.2, 0.05, 0],
    [0.65, 0.05, 0],
  ],
];

/** A tapered eight-sided segment from `a` to `b`, for limbs. Assumes it runs mostly up and down. */
function strut(a: Vec, b: Vec, from: number, to: number): Wire {
  const ends = [circle(a, from, "y", 8), circle(lerp(a, b, 0.35), from * 1.12, "y", 8), circle(b, to, "y", 8)];
  return [...ends, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ends.map((ring) => ring[i]))];
}

export const humanoid: Wire = [
  // helmet and visor
  circle([0, 0.8, 0], 0.13, "x", 16),
  circle([0, 0.8, 0], 0.13, "z", 16),
  circle([0, 0.84, 0], 0.12, "y", 16),
  circle([0, 0.76, 0], 0.115, "y", 16),
  [
    [0.12, 0.82, -0.07],
    [0.14, 0.8, 0],
    [0.12, 0.82, 0.07],
  ],
  ...strut([0, 0.69, 0], [0, 0.57, 0], 0.05, 0.065),
  // chest plate, waist and hips
  ...box([0, 0.44, 0], [0.25, 0.24, 0.5]),
  ...box([0, 0.23, 0], [0.18, 0.14, 0.3]),
  ...box([0, 0.06, 0], [0.22, 0.14, 0.38]),
  ...box([-0.17, 0.42, 0], [0.1, 0.3, 0.3]),
  [
    [0.13, 0.53, -0.17],
    [0.13, 0.36, 0],
    [0.13, 0.53, 0.17],
  ],
  circle([0.132, 0.44, 0], 0.045, "x", 10),
  ...both((s) => [
    circle([0, 0.5, 0.31 * s], 0.09, "x", 12),
    ...strut([0, 0.48, 0.32 * s], [0.02, 0.19, 0.4 * s], 0.07, 0.048),
    ...strut([0.02, 0.18, 0.4 * s], [0.19, -0.07, 0.39 * s], 0.055, 0.035),
    ...box([0.22, -0.12, 0.39 * s], [0.07, 0.09, 0.06]),
    ...strut([0, -0.01, 0.13 * s], [0.06, -0.41, 0.17 * s], 0.095, 0.062),
    circle([0.1, -0.42, 0.17 * s], 0.055, "x", 10),
    ...strut([0.06, -0.43, 0.17 * s], [0, -0.8, 0.18 * s], 0.075, 0.042),
    ...box([0.07, -0.85, 0.18 * s], [0.26, 0.07, 0.13]),
  ]),
];

export type Place = { at: Vec; size?: number; yaw?: number; pitch?: number; roll?: number };

/** Moves a local point into the world. */
export function place(point: Vec, { at, size = 1, yaw = 0, pitch = 0, roll = 0 }: Place): Vec {
  let [x, y, z] = point;
  [y, z] = [y * Math.cos(roll) - z * Math.sin(roll), z * Math.cos(roll) + y * Math.sin(roll)];
  [x, y] = [x * Math.cos(pitch) - y * Math.sin(pitch), y * Math.cos(pitch) + x * Math.sin(pitch)];
  [x, z] = [x * Math.cos(yaw) - z * Math.sin(yaw), z * Math.cos(yaw) + x * Math.sin(yaw)];
  return [at[0] + x * size, at[1] + y * size, at[2] + z * size];
}

export function draw(space: Space, wire: Wire, where: Place, tone: Tone, alpha: number, width = 1) {
  for (const line of wire)
    space.path(
      line.map((p) => place(p, where)),
      tone,
      alpha,
      { width },
    );
}

/** A surveyed ground plane: rings, bearing spokes and degree ticks. */
export function polarGround(space: Space, y: number, radius: number, alpha = 0.14) {
  for (let i = 1; i <= 4; i++) space.path(circle([0, y, 0], (radius * i) / 4, "y", 72), "bone", alpha);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU;
    const at = (r: number): Vec => [Math.cos(a) * r, y, Math.sin(a) * r];
    if (i % 6 === 0) space.line(at(radius * 0.25), at(radius), "bone", alpha * 0.7);
    space.line(at(radius), at(radius * (i % 6 === 0 ? 1.09 : 1.04)), "bone", alpha * 2);
  }
}
