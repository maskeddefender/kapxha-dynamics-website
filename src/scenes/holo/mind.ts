/**
 * The Autonomous Mind: the camera alone sees where a weapon hit, measures the offset from the
 * intended target, and the next release is corrected onto it.
 */
import { box, circle, delta, draw, place, type Wire } from "./models";
import { bend, clamp, hash, lerp, span, TAU, type HoloScene, type Space, type Vec } from "./space";

const CYCLE = 10;
const height = (x: number, z: number) =>
  -0.86 + Math.sin(x * 2.1 + 1) * 0.07 + Math.cos(z * 2.7 - x) * 0.06 + Math.sin((x + z) * 4.3) * 0.025;
const ground = (x: number, z: number): Vec => [x, height(x, z), z];
const along = (from: number, to: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);

const TERRAIN: Wire = [
  ...along(-1.15, 1.15, 17).map((z) => along(-1.9, 1.9, 48).map((x) => ground(x, z))),
  ...along(-1.9, 1.9, 28).map((x) => along(-1.15, 1.15, 30).map((z) => ground(x, z))),
];
const lift = (p: Vec): Vec => [p[0], p[1] + 0.16, p[2]];
const TARGET = ground(0.52, 0.1);
const IMPACT = ground(-0.05, 0.52);

function landscape(space: Space, t: number) {
  for (const line of TERRAIN) space.path(line, "bone", 0.13);
  // optical flow: ground features streaming past as the camera moves
  for (let i = 0; i < 90; i++) {
    const x = 1.9 - ((hash(i) * 3.8 + t * 0.22) % 3.8);
    const z = hash(i + 200) * 2.3 - 1.15;
    const edge = clamp((1.9 - Math.abs(x)) * 2.5);
    space.dot(ground(x, z), 1.4, "accent", 0.7 * edge);
    space.line(ground(x, z), ground(x + 0.1, z), "accent", 0.35 * edge);
  }
  for (const [x, z, h] of [
    [-1.3, -0.5, 0.2],
    [-1.12, -0.62, 0.3],
    [1.35, -0.55, 0.16],
    [-0.8, -0.2, 0.12],
    [1.1, 0.7, 0.1],
  ])
    for (const edge of box([x, height(x, z) + h / 2, z], [0.15, h, 0.15])) space.path(edge, "bone", 0.45);
}

function marker(space: Space, at: Vec, tone: "danger" | "accent", alpha: number, radius: number) {
  space.path(circle(at, radius, "y", 30), tone, alpha, { width: 1.4 });
  space.path(circle(at, radius * 0.5, "y", 20), tone, alpha * 0.6);
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    space.line(
      [at[0] + x * radius * 0.7, at[1], at[2] + z * radius * 0.7],
      [at[0] + x * radius * 1.5, at[1], at[2] + z * radius * 1.5],
      tone,
      alpha,
    );
}

function burst(space: Space, at: Vec, k: number, tone: "danger" | "accent") {
  if (k <= 0 || k >= 1) return;
  space.path(circle(at, 0.04 + k * 0.38, "y", 36), tone, 1 - k, { width: 2 });
  space.path(circle(at, 0.02 + k * 0.22, "y", 28), tone, 1 - k);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    const reach = k * (0.18 + hash(i) * 0.24);
    const spark = (r: number): Vec => [
      at[0] + Math.cos(a) * r,
      at[1] + Math.sin(k * Math.PI) * hash(i + 9) * 0.3 * (r / (reach || 1)),
      at[2] + Math.sin(a) * r,
    ];
    space.line(spark(reach * 0.55), spark(reach), tone, 1 - k, 1.4);
  }
}

/** A falling weapon from `from` to `to`, drawn up to `k`, with a trail. */
function release(space: Space, from: Vec, to: Vec, k: number, tone: "bone" | "accent", alpha: number) {
  if (k <= 0) return;
  const via: Vec = [lerp(from, to, 0.55)[0], from[1] - 0.05, lerp(from, to, 0.55)[2]];
  const upTo = Math.min(1, k);
  const trail = along(0, upTo, 30).map((u) => bend(from, via, to, u));
  space.path(trail, tone, alpha * 0.55, { width: 1.4 });
  for (let i = 2; i < 30; i += 3) space.dot(trail[i], 1.3, tone, alpha);
  if (k < 1) {
    space.dot(trail[30], 3.4, tone, 1);
    space.brackets(trail[30], 9, tone, 0.8);
  }
}

export const mindScene: HoloScene = {
  alt: "An aircraft's camera measures the offset between the intended target and where the weapon hit, and the next release is corrected onto the target.",
  extent: [1.95, 1.38],
  pitch: 0.46,
  stillAt: 4.2,
  paint(space, time) {
    const t = time % CYCLE;
    landscape(space, time);

    const eye: Vec = [-0.95 + Math.sin(time * 0.3) * 0.18, 0.74 + Math.sin(time * 0.7) * 0.03, -0.1];
    const craft = { at: eye, size: 0.36, roll: Math.sin(time * 0.5) * 0.12, pitch: -0.1 };
    draw(space, delta, craft, "bone", 0.95, 1.2);
    const camera = place([0.5, -0.12, 0], craft);
    space.dot(camera, 3, "accent", 1);
    space.label(eye, "COMPANION BOARD", "bone", 0.75, 0, -56);

    // what the camera sees: a footprint round the target, swept line by line
    const half = [0.72, 0.5];
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => ground(0.25 + i * half[0], 0.2 + j * half[1]));
    for (const corner of corners) space.line(camera, corner, "accent", 0.3);
    space.path(corners, "accent", 0.65, { closed: true, width: 1.2 });
    const sweep = 0.25 - half[0] + ((time * 0.45) % 1) * half[0] * 2;
    const scan = along(0.2 - half[1], 0.2 + half[1], 16).map((z) => ground(sweep, z));
    space.path(scan, "accent", 0.9, { width: 1.6 });
    space.line(camera, scan[8], "accent", 0.5);

    marker(space, TARGET, "danger", 0.95, 0.13);
    space.label(TARGET, "INTENDED TARGET", "danger", 1, 14, -20, "left");

    // first release misses
    release(space, eye, IMPACT, span(t, 0.4, 2.8), "bone", t < 5 ? 1 : 0.35);
    burst(space, IMPACT, (t - 2.8) / 1.3, "danger");
    const seen = span(t, 2.9, 3.4);
    if (seen > 0) {
      marker(space, IMPACT, "danger", seen * (t < 7.5 ? 0.8 : 0.35), 0.08);
      space.label(IMPACT, "IMPACT", "bone", seen, -10, 20, "right");
    }
    // measure the offset, as a dimension line on the ground
    const measured = span(t, 3.4, 4.4);
    if (measured > 0) {
      const end = lerp(IMPACT, TARGET, measured);
      space.line(IMPACT, lift(IMPACT), "accent", 0.9);
      space.line(end, lift(end), "accent", 0.9);
      space.line(lift(IMPACT), lift(end), "accent", 1, 2);
      for (let i = 0; i <= 10; i++) {
        const p = lift(lerp(IMPACT, end, i / 10));
        space.line(p, [p[0], p[1] + (i % 5 === 0 ? 0.06 : 0.03), p[2]], "accent", 0.8);
      }
      space.label(lift(lerp(IMPACT, TARGET, 0.5)), "MEASURED OFFSET", "accent", measured, 0, -18);
    }
    // corrected release lands on the target
    release(space, eye, TARGET, span(t, 5, 7.3), "accent", 1);
    burst(space, TARGET, (t - 7.3) / 1.4, "accent");
    if (t > 7.3) {
      marker(space, TARGET, "accent", span(t, 7.3, 7.8), 0.19);
      space.label(TARGET, "CORRECTED", "accent", span(t, 7.4, 7.9), 14, 18, "left");
    }
    if (!space.small)
      space.label([1.35, 0.95, -0.4], "VISION ONLY · NO LRF · NO LiDAR · NO RADAR", "bone", 0.65, 0, 0, "right");
  },
};
