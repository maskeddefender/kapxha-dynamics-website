/** Portable Interceptor: one soldier, a dual-silo launcher, and a watched dome of sky. */
import { box, circle, delta, draw, humanoid, place, polarGround, type Wire } from "./models";
import { add, bend, hash, lerp, span, TAU, type HoloScene, type Space, type Vec } from "./space";

const FLOOR = -0.92;
const DOME = 1.75;
const CYCLE = 6;
const THREATS = [
  { radius: 1.45, high: 0.55, speed: 0.17, phase: 0.4 },
  { radius: 1.2, high: 0.92, speed: -0.13, phase: 2.7 },
  { radius: 1.6, high: 0.2, speed: 0.11, phase: 4.6 },
];

const flight = (i: number, t: number): Vec => {
  const { radius, high, speed, phase } = THREATS[i];
  const a = phase + t * speed;
  return [Math.cos(a) * radius, high + Math.sin(t * 0.8 + i * 2) * 0.1, Math.sin(a) * radius * 0.75];
};

function dome(space: Space, t: number) {
  polarGround(space, FLOOR, DOME, 0.13);
  const on = (azimuth: number, elevation: number, r = DOME): Vec => [
    Math.cos(azimuth) * Math.cos(elevation) * r,
    FLOOR + Math.sin(elevation) * r,
    Math.sin(azimuth) * Math.cos(elevation) * r,
  ];
  for (let i = 0; i < 12; i++)
    space.path(
      Array.from({ length: 19 }, (_, s) => on((i / 12) * TAU, (s / 18) * (Math.PI / 2))),
      "bone",
      0.09,
    );
  for (let level = 1; level <= 4; level++)
    space.path(
      Array.from({ length: 73 }, (_, s) => on((s / 72) * TAU, level * 0.31)),
      "bone",
      0.09,
    );
  // the search sweep, trailing off behind its leading edge
  for (let lag = 0; lag < 14; lag++) {
    const a = t * 0.9 - lag * 0.045;
    const alpha = 0.55 * (1 - lag / 14) ** 2;
    space.path(
      Array.from({ length: 15 }, (_, s) => on(a, (s / 14) * (Math.PI / 2))),
      "accent",
      alpha,
    );
    space.line([0, FLOOR, 0], on(a, 0), "accent", alpha);
  }
  for (let i = 0; i < 80; i++)
    space.dot(on(hash(i) * TAU, hash(i + 50) * 1.4), 0.9, "bone", 0.18 + 0.2 * Math.max(0, Math.sin(t * 2 + i)));
}

const TUBE: Wire = [
  circle([-0.45, 0, 0], 0.075, "x", 14),
  circle([0.5, 0, 0], 0.075, "x", 14),
  circle([0.42, 0, 0], 0.085, "x", 14),
  ...[0, 1, 2, 3].map((i) => {
    const [y, z] = [Math.cos((i / 4) * TAU) * 0.075, Math.sin((i / 4) * TAU) * 0.075];
    return [
      [-0.45, y, z],
      [0.5, y, z],
    ] as Vec[];
  }),
];

function soldier(space: Space, aim: Vec) {
  const feet: Vec = [0, FLOOR + 0.46, 0];
  const yaw = Math.atan2(aim[2], aim[0]);
  const pitch = Math.atan2(aim[1] - FLOOR - 0.8, Math.hypot(aim[0], aim[2])) * 0.8;
  draw(space, humanoid, { at: feet, size: 0.54, yaw }, "bone", 0.85);
  const shoulder = place([0, 0.6, 0.3], { at: feet, size: 0.54, yaw });
  const launcher = { at: shoulder, size: 0.62, yaw, pitch };
  for (const z of [-0.085, 0.085])
    draw(
      space,
      TUBE.map((line) => line.map((p): Vec => add(p, [0, 0, z]))),
      launcher,
      "accent",
      0.95,
      1.2,
    );
  draw(space, box([0.05, -0.12, 0], [0.2, 0.09, 0.12]), launcher, "bone", 0.8);
  // the pocket ground control station
  const tablet: Vec = [0.52, FLOOR + 0.34, 0.52];
  for (const edge of box(tablet, [0.26, 0.17, 0.02])) space.path(edge, "bone", 0.8);
  for (let i = 0; i < 3; i++)
    space.line(
      add(tablet, [-0.09, -0.04 + i * 0.04, 0.015]),
      add(tablet, [0.09, -0.04 + i * 0.04, 0.015]),
      "accent",
      0.7,
    );
  space.line(shoulder, tablet, "accent", 0.35);
  space.label(tablet, "POCKET GCS", "bone", 0.8, 12, 20, "left");
  space.label([0, FLOOR, 0], "DUAL-TUBE SILO", "bone", 0.85, 0, 18);
  return place([0.55, 0, 0], launcher);
}

export const interceptorScene: HoloScene = {
  alt: "A soldier with a shoulder-mounted dual-silo launcher watches a dome of sky, locks on to aerial threats and intercepts them one at a time.",
  extent: [2.12, 1.55],
  pitch: 0.3,
  rise: 0.28,
  stillAt: 3.1,
  paint(space, time) {
    dome(space, time);
    const t = time % CYCLE;
    const engaged = Math.floor(time / CYCLE) % THREATS.length;
    const hitAt = 4;
    const meet = flight(engaged, time - t + hitAt);
    const muzzle = soldier(space, flight(engaged, time - t + Math.min(t, hitAt)));

    THREATS.forEach((_threat, i) => {
      const chosen = i === engaged;
      const down = chosen && t >= hitAt;
      const at = flight(i, down ? time - t + hitAt : time);
      const back = chosen && t > 5.3 ? span(t, 5.3, 6) : down ? 0 : 1;
      if (back <= 0) return;
      const now = flight(i, time);
      const ahead = flight(i, time + 0.2);
      const yaw = Math.atan2(ahead[2] - now[2], ahead[0] - now[0]);
      draw(space, delta, { at: now, size: 0.17, yaw }, "danger", back, 1.2);
      space.path(
        Array.from({ length: 30 }, (_, s) => flight(i, time - s * 0.12)),
        "danger",
        0.3 * back,
      );
      space.line(now, [now[0], FLOOR, now[2]], "bone", 0.16 * back);
      space.path(circle([now[0], FLOOR, now[2]], 0.07, "y", 16), "danger", 0.4 * back);
      const lock = chosen ? span(t, 0.2, 1.5) : 0;
      if (chosen && t < 5.3) {
        space.brackets(at, 36 - lock * 18, lock >= 1 ? "accent" : "bone", 0.95);
        space.label(at, lock >= 1 ? "VISUAL LOCK" : "ACQUIRING", "accent", 1, 0, -32);
      } else if (!space.small) space.label(now, `TRACK 0${i + 1}`, "bone", 0.55 * back, 0, -22);
    });

    if (t > 0.2 && t < hitAt) space.line(muzzle, flight(engaged, time), "accent", 0.22);
    const k = span(t, 1.7, hitAt);
    if (k > 0 && t < hitAt) {
      const via: Vec = [
        muzzle[0] + (meet[0] - muzzle[0]) * 0.25,
        meet[1] + 0.35,
        muzzle[2] + (meet[2] - muzzle[2]) * 0.25,
      ];
      const trail = Array.from({ length: 36 }, (_, s) => bend(muzzle, via, meet, (k * s) / 35));
      space.path(trail, "accent", 0.9, { width: 1.8 });
      for (let s = 0; s < 36; s += 3) space.dot(add(trail[s], [0, (hash(s) - 0.5) * 0.05, 0]), 1.5, "accent", s / 40);
      draw(space, delta, { at: trail[35], size: 0.07, yaw: Math.atan2(meet[2], meet[0]) }, "accent", 1, 1.2);
    }
    const boom = (t - hitAt) / 1.2;
    if (boom > 0 && boom < 1) {
      for (const axis of ["x", "y", "z"] as const)
        space.path(circle(meet, 0.05 + boom * 0.34, axis, 28), "accent", 1 - boom, { width: 1.6 });
      for (let i = 0; i < 30; i++) {
        const a = hash(i) * TAU;
        const b = (hash(i + 3) - 0.5) * Math.PI;
        const way: Vec = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
        const reach = boom * (0.25 + hash(i + 7) * 0.3);
        space.line(lerp(meet, add(meet, way), reach * 0.6), lerp(meet, add(meet, way), reach), "accent", 1 - boom, 1.4);
      }
      space.label(meet, "INTERCEPT", "accent", 1 - boom * 0.6, 0, -34);
    }
  },
};
