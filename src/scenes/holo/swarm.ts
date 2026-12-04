/** Nano Swarm Kits: palm-sized drones deploy, surround a building, split the work and heal gaps. */
import { box, circle, polarGround } from "./models";
import { add, distance, hash, lerp, span, TAU, type HoloScene, type Space, type Vec } from "./space";

const COUNT = 210;
const FLOOR = -0.98;
const STAGE = 5;

type Shape = (i: number, t: number) => Vec;

/** Packed tight, just out of the backpack. */
const deploy: Shape = (i, t) => {
  const k = hash(i);
  const a = hash(i + 11) * TAU + t * 1.4;
  return [-1.35 + Math.cos(a) * k * 0.32, FLOOR + 0.22 + k * 0.75 + hash(i + 5) * 0.2, 0.35 + Math.sin(a) * k * 0.32];
};
/** A turning shell around the objective. */
const encircle: Shape = (i, t) => {
  const y = 1 - (2 * (i + 0.5)) / COUNT;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.39996 + t * 0.35;
  return [Math.cos(a) * r * 1.12, y * 0.82, Math.sin(a) * r * 1.12];
};
/** Four teams, each with its own ring. */
const TEAMS: readonly [Vec, string][] = [
  [[-1.2, 0.35, 0], "INTERIOR"],
  [[0, 0.86, 0], "OVERWATCH"],
  [[1.2, 0.35, 0], "MAPPING"],
  [[0, -0.1, 0.95], "RELAY"],
];
const partition: Shape = (i, t) => {
  const team = i % TEAMS.length;
  const inner = hash(i + 2) * 0.22 + 0.2;
  const a = hash(i + 7) * TAU + t * (team % 2 ? -0.8 : 0.8);
  return add(TEAMS[team][0], [Math.cos(a) * inner, (hash(i + 9) - 0.5) * 0.22, Math.sin(a) * inner]);
};
/** An even mesh overhead that closes its own gaps. */
const mesh: Shape = (i, t) => {
  const column = i % 21;
  const row = Math.floor(i / 21);
  const [x, z] = [-1.5 + column * 0.15, -0.74 + row * 0.165];
  return [x, 0.55 + Math.sin(x * 2.4 + t * 1.6) * 0.14 + Math.cos(z * 3 + t) * 0.07, z];
};

const SHAPES = [
  { shape: deploy, title: "BACKPACK DEPLOY" },
  { shape: encircle, title: "ENCIRCLEMENT" },
  { shape: partition, title: "TASK PARTITIONING" },
  { shape: mesh, title: "SELF-HEALING MESH" },
];

function positions(t: number) {
  const stage = Math.floor(t / STAGE) % SHAPES.length;
  const local = t % STAGE;
  const from = SHAPES[(stage + SHAPES.length - 1) % SHAPES.length].shape;
  const to = SHAPES[stage].shape;
  // each drone sets off at its own moment
  const drones = Array.from({ length: COUNT }, (_, i) => {
    const k = span(local, hash(i + 31) * 0.9, 1.5 + hash(i + 31) * 0.9);
    return add(lerp(from(i, t), to(i, t), k), [0, Math.sin(t * 5 + i) * 0.008, 0]);
  });
  return { stage, local, drones };
}

/** A tiny quadrotor: two crossed arms and four rotor discs. */
function drone(space: Space, at: Vec, size: number, tone: "bone" | "accent", alpha: number) {
  const arm = (x: number, z: number): Vec => add(at, [x * size, 0, z * size]);
  space.line(arm(-1, -1), arm(1, 1), tone, alpha);
  space.line(arm(-1, 1), arm(1, -1), tone, alpha);
  for (const [x, z] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    space.dot(arm(x, z), 1, tone, alpha);
}

function objective(space: Space, t: number) {
  const base: Vec = [0, FLOOR + 0.36, 0];
  for (const edge of box(base, [0.62, 0.72, 0.46])) space.path(edge, "bone", 0.65, { width: 1.2 });
  for (const level of [-0.12, 0.12])
    space.path(box(add(base, [0, level, 0]), [0.62, 0, 0.46])[0], "bone", 0.35, { closed: true });
  for (let i = 0; i < 12; i++) {
    const x = -0.24 + (i % 4) * 0.16;
    const y = -0.24 + Math.floor(i / 4) * 0.24;
    for (const edge of box(add(base, [x, y, 0.232]), [0.07, 0.1, 0])) space.path(edge, "bone", 0.3);
  }
  space.path(circle([0, FLOOR, 0], 0.55 + Math.sin(t * 2) * 0.04, "y", 48), "danger", 0.55);
  space.brackets(base, space.small ? 30 : 48, "danger", 0.6);
}

export const swarmScene: HoloScene = {
  alt: "A swarm of palm-sized drones deploys from a backpack, surrounds a building, splits into teams and forms a mesh that heals itself.",
  extent: [2.05, 1.45],
  pitch: 0.36,
  rise: 0.2,
  stillAt: 7.5,
  paint(space, t) {
    polarGround(space, FLOOR, 1.75, 0.1);
    objective(space, t);
    const { stage, local, drones } = positions(t);
    for (const edge of box([-1.35, FLOOR + 0.13, 0.35], [0.22, 0.26, 0.14]))
      space.path(edge, "accent", 0.9, { width: 1.3 });

    // some drones drop out; their neighbours simply link around them
    const lost = (i: number) => stage === 3 && local > 2 && hash(i + Math.floor(t / STAGE)) < 0.05;
    for (let i = 0; i < COUNT; i += 3) {
      if (lost(i)) continue;
      const near: [number, number][] = [];
      for (let j = 0; j < COUNT; j += 1) {
        if (j === i || lost(j)) continue;
        const d = distance(drones[i], drones[j]);
        if (d < 0.5) near.push([d, j]);
      }
      near.sort((a, b) => a[0] - b[0]);
      near.slice(0, 2).forEach(([, j], n) => {
        space.line(drones[i], drones[j], "accent", 0.22);
        if ((i + n) % 5 === 0) space.dot(lerp(drones[i], drones[j], (t * 1.3 + hash(i)) % 1), 1.7, "accent", 0.95);
      });
    }
    drones.forEach((at, i) => {
      if (lost(i)) {
        space.brackets(at, 6, "danger", 0.9);
        return;
      }
      const leader = i % 17 === 0;
      drone(space, at, leader ? 0.036 : 0.022, leader ? "accent" : "bone", leader ? 1 : 0.8);
      if (leader) space.path(circle(at, 0.07, "y", 14), "accent", 0.5);
    });

    if (stage === 2)
      TEAMS.forEach(([at, role]) => space.label(add(at, [0, 0.24, 0]), role, "accent", span(local, 1.4, 2), 0, -8));
    if (stage === 3 && local > 2.2) space.label([0, 0.95, -0.7], "NODE LOST · MESH REROUTED", "danger", 0.95, 0, -10);
    space.label([0, FLOOR, 1.25], `0${stage + 1} · ${SHAPES[stage].title}`, "bone", 0.95, 0, space.small ? -16 : 8);
  },
};
