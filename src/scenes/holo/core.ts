/** ARISMONO: a core inside a neural shell, its five layers as rings, linked to four kinds of body. */
import { cognitiveLayers, platforms } from "../../content/site";
import { circle, delta, draw, humanoid, place, polarGround, rover, vessel } from "./models";
import { add, distance, hash, lerp, scale, TAU, type HoloScene, type Space, type Vec } from "./space";

/** Evenly spread points on a sphere. */
const sphere = (count: number, radius: number): Vec[] =>
  Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    return [Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius];
  });

const SHELL = sphere(300, 0.82);
const SYNAPSES = SHELL.flatMap((a, i) =>
  SHELL.slice(i + 1)
    .filter((b) => distance(a, b) < 0.21)
    .map((b) => [a, b] as const),
);

const PHI = 1.618;
const ICOSA: Vec[] = (
  [
    [-1, PHI, 0],
    [1, PHI, 0],
    [-1, -PHI, 0],
    [1, -PHI, 0],
    [0, -1, PHI],
    [0, 1, PHI],
    [0, -1, -PHI],
    [0, 1, -PHI],
    [PHI, 0, -1],
    [PHI, 0, 1],
    [-PHI, 0, -1],
    [-PHI, 0, 1],
  ] as Vec[]
).map((v) => scale(v, 1 / Math.hypot(1, PHI)));
const EDGES = ICOSA.flatMap((a, i) =>
  ICOSA.slice(i + 1)
    .filter((b) => distance(a, b) < 1.1)
    .map((b) => [a, b] as const),
);

const BODIES = [delta, rover, vessel, humanoid];

function mind(space: Space, t: number) {
  const turn = (p: Vec) => place(p, { at: [0, 0, 0], yaw: t * 0.1 });
  for (const [a, b] of SYNAPSES) space.line(turn(a), turn(b), "bone", 0.07);
  for (let i = 0; i < SHELL.length; i++)
    space.dot(turn(SHELL[i]), 1, "bone", 0.22 + 0.3 * Math.max(0, Math.sin(t * 1.7 + i)));
  // thoughts firing across the shell
  for (let i = 0; i < 26; i++) {
    const beat = t * 0.9 + hash(i) * 7;
    const [a, b] = SYNAPSES[Math.floor(hash(i * 31 + Math.floor(beat)) * SYNAPSES.length)];
    const k = beat % 1;
    space.line(turn(a), turn(b), "accent", 0.7 * Math.sin(k * Math.PI), 1.4);
    space.dot(turn(lerp(a, b, k)), 1.8, "accent", Math.sin(k * Math.PI));
  }
  const solid = (size: number, yaw: number, roll: number, alpha: number, width: number) => {
    for (const [a, b] of EDGES) {
      const where = { at: [0, 0, 0] as Vec, size, yaw, roll };
      space.line(place(a, where), place(b, where), "accent", alpha, width);
    }
  };
  solid(0.36, t * 0.35, t * 0.22, 0.85, 1.4);
  solid(0.19, -t * 0.6, -t * 0.4, 0.55, 1);
  space.dot([0, 0, 0], 5 + Math.sin(t * 3) * 1.4, "accent", 0.95);
}

function layers(space: Space, t: number) {
  const active = Math.floor(t / 2.4) % cognitiveLayers.length;
  cognitiveLayers.forEach((layer, i) => {
    const on = i === active;
    const radius = 0.5 + i * 0.105;
    const where = {
      at: [0, 0, 0] as Vec,
      pitch: 0.5 * Math.sin(i * 2.1),
      roll: 0.45 * Math.cos(i * 1.7),
      yaw: t * 0.12,
    };
    const around = (a: number, r = radius) => place([Math.cos(a) * r, 0, Math.sin(a) * r], where);
    space.path(
      Array.from({ length: 73 }, (_, s) => around((s / 72) * TAU)),
      on ? "accent" : "bone",
      on ? 0.85 : 0.17,
      { width: on ? 1.5 : 1 },
    );
    for (let s = 0; s < 36; s++) {
      const a = (s / 36) * TAU;
      space.line(around(a), around(a, radius + (on ? 0.04 : 0.02)), on ? "accent" : "bone", on ? 0.6 : 0.14);
    }
    const bead = t * (0.55 - i * 0.05) + i * 1.9;
    for (let s = 0; s < 9; s++)
      space.dot(around(bead - s * 0.045), 3 - s * 0.28, "accent", (on ? 1 : 0.55) * (1 - s / 9));
    if (on) space.label(around(bead), `${layer.index} ${layer.title.toUpperCase()}`, "accent", 1, 0, -15);
    else if (!space.small) space.label(around(bead), layer.index, "bone", 0.45, 0, -11);
  });
}

function bodies(space: Space, t: number) {
  BODIES.forEach((model, i) => {
    const a = t * 0.09 + (i / BODIES.length) * TAU + 0.5;
    const at: Vec = [Math.cos(a) * 1.6, -0.72 + Math.sin(t * 1.3 + i * 2) * 0.03, Math.sin(a) * 1.6];
    draw(space, model, { at, size: 0.27, yaw: a + Math.PI / 2 }, "bone", 0.8);
    space.path(circle([at[0], -1.02, at[2]], 0.34, "y", 28), "accent", 0.35);
    const from = scale(at, 0.24);
    const to = add(at, [0, 0.05, 0]);
    space.line(from, to, "accent", 0.2);
    for (let s = 0; s < 4; s++) {
      const k = (t * 0.55 + s / 4 + i * 0.13) % 1;
      space.line(lerp(from, to, k), lerp(from, to, Math.min(1, k + 0.05)), "accent", 0.95, 2.4);
    }
    space.label([at[0], -1.02, at[2]], platforms[i].code, "bone", 0.85, 0, 17);
  });
}

export const coreScene: HoloScene = {
  alt: "ARISMONO as a rotating core: a neural shell, five cognitive layers as rings, and data flowing to aerial, ground, surface and robotic platforms.",
  extent: [2.15, 1.62],
  pitch: 0.34,
  rise: 0.34,
  stillAt: 1.2,
  paint(space, t) {
    polarGround(space, -1.04, 1.84, 0.1);
    mind(space, t);
    layers(space, t);
    bodies(space, t);
  },
};
