/** ARISMONO's approach: a mind trained virtually, separated from any one machine, then installed on many. */
import { platforms } from "../../content/site";
import {
  aircraft,
  box,
  brackets,
  hash,
  mix,
  path,
  ring,
  segment,
  span,
  TAU,
  text,
  type Point,
  type Scene,
  type Story,
} from "./kit";

const CORE: Point = [476, 300];
const BAY = { x: 742, width: 218, height: 112 };
const bayTop = (i: number) => 52 + i * 126;

/** A point on the isometric simulation floor, u and v in 0–1. */
const floor = (u: number, v: number, lift = 0): Point => [190 + (u - v) * 150, 262 + (u + v) * 92 - lift];

function simulation(s: Scene) {
  const { colors, t } = s;
  for (let i = 0; i <= 10; i++) {
    segment(s, floor(i / 10, 0), floor(i / 10, 1), { color: colors.bone, alpha: 0.2, width: 1 });
    segment(s, floor(0, i / 10), floor(1, i / 10), { color: colors.bone, alpha: 0.2, width: 1 });
  }
  // the volume the virtual world fills
  for (const [u, v] of [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ])
    segment(s, floor(u, v), floor(u, v, 150), { color: colors.bone, alpha: 0.25, dash: [3, 4] });
  path(
    s,
    [floor(0, 0, 150), floor(1, 0, 150), floor(1, 1, 150), floor(0, 1, 150)],
    {
      color: colors.bone,
      alpha: 0.25,
      dash: [3, 4],
    },
    true,
  );
  for (let i = 0; i < 6; i++) {
    const place = (at: number) =>
      floor(
        0.5 + Math.cos(at * (0.7 + hash(i) * 0.6) + i * 1.9) * (0.16 + hash(i + 3) * 0.26),
        0.5 + Math.sin(at * (0.7 + hash(i) * 0.6) + i * 1.9) * (0.16 + hash(i + 5) * 0.26),
        34 + i * 17,
      );
    const here = place(t * 1.3);
    const next = place(t * 1.3 + 0.06);
    path(
      s,
      Array.from({ length: 18 }, (_, k) => place(t * 1.3 - k * 0.07)),
      { color: colors.accent, alpha: 0.4 },
    );
    segment(s, here, [here[0], here[1] + 34 + i * 17], { color: colors.bone, alpha: 0.18, dash: [2, 3] });
    aircraft(s, here[0], here[1], Math.atan2(next[1] - here[1], next[0] - here[0]), 15, { alpha: i ? 0.65 : 1 });
  }
  text(s, "VIRTUAL TRAINING GROUND", 190, 488, { size: 14 });
}

function mind(s: Scene) {
  const { colors, t } = s;
  const grown = span(t, 0.4, 3.2);
  const freed = span(t, 3.6, 5);
  // experience streams from the simulation into the core
  for (let i = 0; i < 34; i++) {
    const k = (t * 0.45 + hash(i)) % 1;
    const from = floor(hash(i + 1), hash(i + 2), hash(i + 4) * 130);
    const x = mix(from[0], CORE[0], k);
    const y = mix(from[1], CORE[1], k) - Math.sin(k * Math.PI) * 40;
    ring(s, x, y, 2.2, { fill: colors.accent, fillAlpha: Math.sin(k * Math.PI) * (1 - freed * 0.75) });
  }
  const hexagon = (r: number, turn: number): Point[] =>
    Array.from({ length: 6 }, (_, i) => [
      CORE[0] + Math.cos(turn + (i * TAU) / 6) * r,
      CORE[1] + Math.sin(turn + (i * TAU) / 6) * r,
    ]);
  const size = 34 + grown * 30;
  path(s, hexagon(size, t * 0.25), { color: colors.accent, width: 2.2, fill: colors.paper }, true);
  path(s, hexagon(size * 0.66, -t * 0.4), { color: colors.accent, alpha: 0.7 }, true);
  const nodes = hexagon(size * 0.66, -t * 0.4);
  nodes.forEach((a, i) =>
    nodes.slice(i + 2).forEach((b) => segment(s, a, b, { color: colors.accent, alpha: 0.28 * grown, width: 0.8 })),
  );
  nodes.forEach((p, i) =>
    ring(s, p[0], p[1], 3, { fill: colors.accent, fillAlpha: grown * (0.5 + 0.5 * Math.sin(t * 4 + i)) }),
  );
  ring(s, CORE[0], CORE[1], 6 + Math.sin(t * 3) * 1.5, { fill: colors.accent });
  // detached from any one machine
  for (let r = 0; r < 3; r++)
    ring(s, CORE[0], CORE[1], size + 18 + r * 13, {
      color: colors.accent,
      alpha: freed * (0.55 - r * 0.15),
      dash: [3 + r * 3, 7],
      shift: t * (r % 2 ? -22 : 22),
    });
  text(s, "ARISMONO", CORE[0], CORE[1] + size + 66, { size: 19, weight: 600 });
  text(s, freed > 0.5 ? "SOFTWARE, FREE OF HARDWARE" : "LEARNING", CORE[0], CORE[1] + size + 90, {
    size: 11,
    color: colors.accent,
  });
}

function machine(s: Scene, i: number, x: number, y: number, color: string, live: number) {
  const bob = Math.sin(s.t * 3 + i) * 3 * live;
  const pen = { color, width: 1.6, fill: s.colors.paper };
  if (i === 0) return aircraft(s, x, y + bob, 0, 30, { color });
  if (i === 1) {
    box(s, x - 34, y - 14 + bob * 0.4, 68, 20, pen);
    box(s, x - 16, y - 28 + bob * 0.4, 28, 14, pen);
    for (const dx of [-24, 0, 24]) {
      ring(s, x + dx, y + 14, 11, pen);
      const a = s.t * 4 * live;
      segment(
        s,
        [x + dx - Math.cos(a) * 11, y + 14 - Math.sin(a) * 11],
        [x + dx + Math.cos(a) * 11, y + 14 + Math.sin(a) * 11],
        { color, alpha: 0.6 },
      );
    }
    return;
  }
  if (i === 2) {
    path(
      s,
      [
        [x - 40, y - 4 + bob],
        [x + 44, y - 4 + bob],
        [x + 26, y + 14 + bob],
        [x - 34, y + 14 + bob],
      ],
      pen,
      true,
    );
    box(s, x - 20, y - 20 + bob, 28, 16, pen);
    segment(s, [x - 6, y - 20 + bob], [x - 6, y - 36 + bob], { color });
    path(
      s,
      Array.from({ length: 25 }, (_, k) => [x - 48 + k * 4, y + 21 + Math.sin(k * 0.8 + s.t * 4) * 3] as Point),
      { color, alpha: 0.6 },
    );
    return;
  }
  const step = Math.sin(s.t * 4) * 7 * live;
  ring(s, x, y - 27, 8, pen);
  box(s, x - 9, y - 17, 18, 24, pen);
  for (const side of [-1, 1]) {
    path(
      s,
      [
        [x + side * 9, y - 13],
        [x + side * 19, y - 2],
        [x + side * 18 + step * side, y + 12],
      ],
      { color, width: 1.6 },
    );
    path(
      s,
      [
        [x + side * 5, y + 7],
        [x + side * 8 + step * side, y + 20],
        [x + side * 8 + step * side * 1.5, y + 33],
      ],
      { color, width: 1.6 },
    );
  }
}

function hardware(s: Scene) {
  const { colors, t } = s;
  platforms.forEach((platform, i) => {
    const top = bayTop(i);
    const middle = top + BAY.height / 2;
    const sent = span(t, 7 + i * 0.35, 8.4 + i * 0.35);
    const live = span(t, 8.4 + i * 0.35, 8.8 + i * 0.35);
    const from: Point = [CORE[0] + 106, CORE[1] + (i - 1.5) * 22];
    const wire: Point[] = [from, [from[0] + 52, from[1]], [BAY.x - 46, middle], [BAY.x, middle]];
    path(s, wire, { color: colors.bone, alpha: 0.18, dash: [3, 4] });
    if (sent > 0) {
      path(s, wire, { color: colors.accent, alpha: 0.75, width: 1.8, dash: [10, 7], shift: t * 40 });
      const leg = Math.min(2, Math.floor(sent * 3));
      const k = sent * 3 - leg;
      ring(s, mix(wire[leg][0], wire[leg + 1][0], k), mix(wire[leg][1], wire[leg + 1][1], k), 6, {
        fill: colors.accent,
        fillAlpha: 1 - live,
      });
    }
    box(s, BAY.x, top, BAY.width, BAY.height, {
      color: live ? colors.accent : colors.bone,
      alpha: 0.3 + live * 0.55,
      fill: colors.paper,
      fillAlpha: 1,
    });
    machine(s, i, BAY.x + 70, middle - 4, live > 0.5 ? colors.accent : colors.bone, live);
    text(s, platform.code, BAY.x + 204, top + 22, { align: "right", size: 14, weight: 600 });
    text(s, live > 0.5 ? "MIND INSTALLED" : "HARDWARE", BAY.x + 204, top + BAY.height - 18, {
      align: "right",
      size: 10,
      color: live > 0.5 ? colors.accent : colors.bone,
    });
    // thinking on board: its own heartbeat, no outside link needed
    const board = span(t, 10.8, 11.6);
    if (board > 0) {
      path(
        s,
        Array.from({ length: 30 }, (_, k) => {
          const spike = (k + Math.floor(t * 18) + i * 7) % 15 === 0 ? -14 : Math.sin(k + t * 7) * 2;
          return [BAY.x + 128 + k * 2.6, middle + spike] as Point;
        }),
        { color: colors.accent, alpha: board, width: 1.4 },
      );
      brackets(s, BAY.x + 70, middle - 4, 52, { color: colors.accent, alpha: board * 0.7 });
    }
  });
}

function silence(s: Scene) {
  const { colors, t } = s;
  const k = span(t, 11, 12);
  if (k <= 0) return;
  const at: Point = [CORE[0], 92];
  box(s, at[0] - 108, at[1] - 22, 216, 44, {
    color: colors.danger,
    alpha: k * 0.7,
    dash: [5, 5],
    fill: colors.paper,
    fillAlpha: k,
  });
  text(s, "GPS · RADIO · RADAR", at[0], at[1], { color: colors.danger, alpha: k, size: 13 });
  segment(s, [at[0] - 104, at[1] + 18], [at[0] - 104 + 208 * k, at[1] - 18], { color: colors.danger, width: 2 });
  text(s, "NOT REQUIRED", at[0], at[1] + 40, { alpha: k, size: 11 });
}

export const decoupleStory: Story = {
  duration: 15,
  phases: [
    { label: "Train virtually", at: 0 },
    { label: "Decouple the mind", at: 3.5 },
    { label: "Install on hardware", at: 7 },
    { label: "Run on board", at: 10.6 },
  ],
  stillAt: 13,
  alt: "A mind is trained in a virtual world, separated from any one machine, installed on aerial, ground, surface and robotic platforms, and then runs on board with no GPS, radio or radar.",
  paint(s) {
    simulation(s);
    mind(s);
    hardware(s);
    silence(s);
  },
};
