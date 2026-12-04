/** Tactical Rover: the ground turns into a 3D point cloud as the rover works its way round it. */
import { box, circle, draw, rover } from "./models";
import { add, clamp, distance, hash, TAU, type HoloScene, type Space, type Vec } from "./space";

const FLOOR = -0.72;
const LAP = 18;
const REACH = 0.82;
const BLOCKS: readonly [x: number, z: number, w: number, h: number, d: number][] = [
  [0, -0.05, 0.42, 0.55, 0.34],
  [-0.32, 0.12, 0.2, 0.3, 0.22],
  [-1.52, -0.7, 0.3, 0.72, 0.3],
  [1.55, -0.62, 0.34, 0.5, 0.42],
  [1.62, 0.58, 0.24, 0.26, 0.24],
  [-1.5, 0.74, 0.5, 0.18, 0.22],
  [0.55, -1.02, 0.55, 0.34, 0.2],
];

const route = (u: number): Vec => [
  Math.cos(u * TAU) * 1.03 + Math.sin(u * TAU * 3) * 0.05,
  FLOOR + 0.17,
  Math.sin(u * TAU) * 0.64,
];
const STOPS = Array.from({ length: 120 }, (_, i) => route(i / 120));
/** The share of the lap after which the rover has first seen `at`; Infinity if it never does. */
const firstSeen = (at: Vec) => {
  const first = STOPS.findIndex((stop) => distance(stop, at) < REACH);
  return first < 0 ? Infinity : first / STOPS.length;
};
const OBSTACLES = BLOCKS.map(([x, z, w, h, d]) => ({ x, z, w, h, d, seen: firstSeen([x, FLOOR + h / 2, z]) }));

/** Every surface sample, with the share of the lap after which the rover has first seen it. */
const CLOUD = (() => {
  const points: { at: Vec; tall: boolean }[] = [];
  for (let i = 0; i < 52; i++)
    for (let j = 0; j < 32; j++) {
      const x = -1.9 + (i / 51) * 3.8 + (hash(i * 40 + j) - 0.5) * 0.05;
      const z = -1.18 + (j / 31) * 2.36 + (hash(j * 77 + i) - 0.5) * 0.05;
      if (BLOCKS.some(([bx, bz, w, , d]) => Math.abs(x - bx) < w / 2 && Math.abs(z - bz) < d / 2)) continue;
      points.push({ at: [x, FLOOR + Math.sin(x * 3) * Math.cos(z * 4) * 0.035, z], tall: false });
    }
  BLOCKS.forEach(([x, z, w, h, d], b) => {
    for (let n = 0; n < 130; n++) {
      const face = Math.floor(hash(n + b * 500) * 5);
      const [u, v] = [hash(n * 3 + b) - 0.5, hash(n * 7 + b)];
      const at: Vec =
        face === 4
          ? [x + u * w, FLOOR + h, z + (v - 0.5) * d]
          : face < 2
            ? [x + u * w, FLOOR + v * h, z + (face ? d / 2 : -d / 2)]
            : [x + (face === 2 ? w / 2 : -w / 2), FLOOR + v * h, z + u * d];
      points.push({ at, tall: true });
    }
  });
  return points.map((p) => ({ ...p, seen: firstSeen(p.at) }));
})();

function cloud(space: Space, u: number, lap: number, here: Vec) {
  for (const { at, tall, seen } of CLOUD) {
    // a point mapped on the previous lap stays until the new map replaces it
    const age = seen <= u ? u - seen : lap > 0 && Number.isFinite(seen) ? 1 + u - seen : -1;
    if (age < 0) {
      space.dot(at, 0.85, "bone", 0.2);
      continue;
    }
    const fresh = clamp(1 - age * 14);
    const near = distance(at, here) < REACH;
    if (fresh > 0 || near) space.dot(at, 1.15 + fresh * 1.2, "accent", 0.55 + fresh * 0.45);
    else space.dot(at, tall ? 1.3 : 1.05, "bone", (tall ? 0.8 : 0.52) * (1 - age * 0.35));
  }
}

function surroundings(space: Space, u: number, lap: number, here: Vec) {
  for (const { x, z, w, h, d, seen } of OBSTACLES) {
    const known = seen <= u || (lap > 0 && seen < Infinity);
    for (const edge of box([x, FLOOR + h / 2, z], [w, h, d]))
      space.path(edge, known ? "accent" : "bone", known ? 0.5 : 0.14);
    if (known && distance(here, [x, FLOOR, z]) < 0.75) {
      space.brackets([x, FLOOR + h / 2, z], 20, "danger", 0.9);
      space.label([x, FLOOR + h, z], "OBSTACLE", "danger", 1, 0, -22);
    }
  }
}

export const roverScene: HoloScene = {
  alt: "A ground rover drives a loop around obstacles, scanning them into a live 3D point-cloud map with no radio link.",
  extent: [2.02, 1.3],
  pitch: 0.62,
  stillAt: 12,
  paint(space, t) {
    const lap = Math.floor(t / LAP);
    const u = (t / LAP) % 1;
    const here = route(u);
    const ahead = route(u + 0.01);
    const yaw = Math.atan2(ahead[2] - here[2], ahead[0] - here[0]);

    cloud(space, u, lap, here);
    surroundings(space, u, lap, here);

    // the planned way ahead, the track behind, and the keyframes dropped along it
    for (let i = 1; i < 26; i += 2) space.line(route(u + i * 0.008), route(u + (i + 1) * 0.008), "accent", 0.8, 1.6);
    const driven = Math.min(1, t / LAP);
    space.path(
      Array.from({ length: 90 }, (_, i) => route(u - (i / 89) * Math.min(driven, 0.8))),
      "bone",
      0.55,
      { width: 1.4 },
    );
    for (let k = 0; k < 14; k++) {
      if (k / 14 > driven + (lap > 0 ? 1 : 0)) continue;
      const p = add(route(k / 14), [0, 0.02, 0]);
      space.dot(p, 2, "accent", 0.85);
      space.path(circle(p, 0.055, "y", 14), "accent", 0.45);
    }

    const machine = { at: here, size: 0.38, yaw };
    draw(space, rover, machine, "bone", 1, 1.2);
    const eye = add(here, [Math.cos(yaw) * 0.1, 0.24, Math.sin(yaw) * 0.1]);
    for (let i = 0; i < 30; i++) {
      const a = yaw + ((i / 29) * 1.5 - 0.75) + Math.sin(t * 2.3) * 0.12;
      const r = 0.45 + hash(i + Math.floor(t * 6)) * 0.4;
      const hit: Vec = [here[0] + Math.cos(a) * r, FLOOR + hash(i * 3) * 0.08, here[2] + Math.sin(a) * r];
      space.line(eye, hit, "accent", 0.22);
      space.dot(hit, 1.7, "accent", 0.9);
    }
    for (let r = 1; r <= 3; r++) {
      const k = (t * 0.6 + r / 3) % 1;
      space.path(circle([here[0], FLOOR, here[2]], k * REACH, "y", 48), "accent", 0.5 * (1 - k));
    }
    space.label(eye, "NEAR-IR DEPTH", "accent", 1, 0, -22);

    const mapped = Math.round(
      (CLOUD.filter((p) => p.seen <= u || (lap > 0 && p.seen < Infinity)).length / CLOUD.length) * 100,
    );
    space.label([-1.45, 0.34, -0.8], `3D POINT CLOUD · ${mapped}% MAPPED`, "bone", 0.85, 0, 0, "left");
    space.label([1.45, 0.34, -0.8], "RF SILENT", "danger", 0.9, 0, 0, "right");
  },
};
