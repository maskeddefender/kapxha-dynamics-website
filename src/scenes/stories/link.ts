/** The radio link is jammed; the aircraft's own core takes over, chooses a route and carries on. */
import {
  aircraft,
  between,
  box,
  brackets,
  clamp,
  core,
  curve,
  hash,
  mix,
  path,
  ring,
  samples,
  segment,
  span,
  status,
  TAU,
  text,
  type Point,
  type Scene,
  type Story,
} from "./kit";

const MAST: Point = [214, 368];
const OBJECTIVE: Point = [884, 150];
const APPROACH = [
  [292, 318],
  [340, 288],
  [388, 322],
  [452, 292],
] as const;
const CHOSEN = [
  [452, 292],
  [540, 120],
  [690, 330],
  [848, 168],
] as const;
/** routes the core considers and rejects */
const REJECTED: readonly (readonly [Point, Point, Point, Point])[] = [
  [
    [452, 292],
    [540, 330],
    [660, 360],
    [884, 150],
  ],
  [
    [452, 292],
    [560, 40],
    [720, 20],
    [884, 150],
  ],
  [
    [452, 292],
    [600, 260],
    [640, 230],
    [884, 150],
  ],
  [
    [452, 292],
    [520, 440],
    [760, 420],
    [884, 150],
  ],
];
const THREATS = [
  { at: [622, 312] as Point, r: 66 },
  { at: [716, 92] as Point, r: 52 },
  { at: [668, 222] as Point, r: 34 },
];
const LAYERS = ["PERCEPTION", "INTERPRETATION", "DECISION", "ACTION", "ADAPTATION", "COMMUNICATION"];

function position(time: number): Point {
  if (time < 6) return curve(...APPROACH, time / 6);
  if (time < 8.8) return [452 + Math.sin(time - 6) * 5, 292 + Math.sin((time - 6) * 2.1) * 4];
  if (time < 12.4) return curve(...CHOSEN, span(time, 8.8, 12.4));
  const k = (time - 12.4) * 1.5;
  return [848 + Math.sin(k) * 14, 168 - (1 - Math.cos(k)) * 9];
}

/** Where the aircraft is, and which way it points. */
function flight(t: number): { at: Point; angle: number } {
  const at = position(t);
  const ahead = position(t + 0.08);
  const thinking = t >= 6 && t < 8.8;
  return { at, angle: thinking ? -0.65 + Math.sin(t * 1.4) * 0.12 : Math.atan2(ahead[1] - at[1], ahead[0] - at[0]) };
}

function terrain(s: Scene) {
  const { colors, view } = s;
  for (let x = Math.floor(view.left / 50) * 50; x < view.right; x += 50) {
    segment(s, [x, view.top], [x, view.bottom], { color: colors.bone, alpha: 0.055, width: 1 });
  }
  for (let y = Math.floor(view.top / 50) * 50; y < view.bottom; y += 50) {
    segment(s, [view.left, y], [view.right, y], { color: colors.bone, alpha: 0.055, width: 1 });
  }
  const hills: [number, number, number][] = [
    [770, 470, 9],
    [330, 110, 7],
    [1010, 300, 6],
  ];
  hills.forEach(([hx, hy, rings], h) => {
    for (let i = 1; i <= rings; i++) {
      const points: Point[] = Array.from({ length: 49 }, (_, k) => {
        const a = (k / 48) * TAU;
        const r = i * 20 * (1 + Math.sin(a * 3 + h * 2 + i * 0.35) * 0.13 + Math.sin(a * 5 + h) * 0.06);
        return [hx + Math.cos(a) * r * 1.35, hy + Math.sin(a) * r * 0.8];
      });
      path(s, points, { color: colors.bone, alpha: i % 3 === 0 ? 0.2 : 0.1, width: 1 });
    }
  });
}

/** Landmarks, a compass and, while the link holds, the route the operator planned. */
function mapDressing(s: Scene) {
  const { colors, t } = s;
  for (const [x, y, w, h] of [
    [548, 505, 34, 24],
    [592, 486, 22, 43],
    [624, 512, 40, 17],
    [258, 150, 26, 20],
    [292, 138, 18, 32],
  ]) {
    const pen = { color: colors.bone, alpha: 0.4, width: 1, fill: colors.paper };
    box(s, x, y, w, h, pen);
    path(
      s,
      [
        [x, y],
        [x + 10, y - 8],
        [x + w + 10, y - 8],
        [x + w, y],
      ],
      pen,
      true,
    );
    path(
      s,
      [
        [x + w + 10, y - 8],
        [x + w + 10, y + h - 8],
        [x + w, y + h],
      ],
      { ...pen, fill: undefined },
    );
  }
  for (let i = 0; i < 30; i++) {
    const x = 450 + hash(i * 5) * 340;
    const y = 458 + hash(i * 5 + 1) * 118;
    if (x > 540 && x < 676 && y > 470) continue;
    ring(s, x, y, 5 + hash(i) * 3, { color: colors.bone, alpha: 0.3, width: 1 });
    segment(s, [x, y + 5], [x, y + 12], { color: colors.bone, alpha: 0.3, width: 1 });
  }
  compass(s, colors.bone, 1 - span(t, 4.9, 5.4) * (1 - span(t, 13.2, 13.9)));
  const planned = 1 - span(t, 4.7, 5.4);
  if (planned > 0) {
    const route = [
      [452, 292],
      [560, 250],
      [740, 230],
      [852, 170],
    ] as const;
    path(s, samples(route), { color: colors.bone, alpha: planned * 0.45, width: 1.2, dash: [3, 7], shift: t * 8 });
    for (let i = 1; i <= 3; i++) {
      ring(s, ...curve(...route, i / 4), 5, { color: colors.bone, alpha: planned * 0.6, width: 1, fill: colors.paper });
    }
    text(s, "PLANNED ROUTE", 668, 266, { size: 11, alpha: planned * 0.65 });
  }
}

function compass(s: Scene, bone: string, alpha: number) {
  if (alpha <= 0) return;
  const [x, y] = [900, 480];
  const pen = (strength: number) => ({ color: bone, alpha: alpha * strength, width: 1 });
  ring(s, x, y, 48, pen(0.4));
  ring(s, x, y, 38, { ...pen(0.25), dash: [2, 4] });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    segment(s, [x + Math.cos(a) * 43, y + Math.sin(a) * 43], [x + Math.cos(a) * 48, y + Math.sin(a) * 48], pen(0.45));
  }
  const heading = -1.1 + Math.sin(s.t * 0.8) * 0.08;
  const tip = (turn: number, r: number): Point => [x + Math.cos(heading + turn) * r, y + Math.sin(heading + turn) * r];
  path(
    s,
    [tip(0, 34), tip(2.7, 14), tip(-2.7, 14)],
    { color: s.colors.accent, alpha, width: 1.2, fill: s.colors.accent, fillAlpha: alpha * 0.3 },
    true,
  );
  text(s, "N", x, y - 62, { size: 12, alpha: alpha * 0.7 });
}

function station(s: Scene) {
  const { colors, t } = s;
  const lost = t > 4.7;
  const pen = { color: colors.bone, width: 1.4 };
  ring(s, 130, 524, 118, { color: colors.bone, alpha: 0.18, width: 1, dash: [3, 4] }, 18);
  // the operator
  ring(s, 52, 442, 13, { ...pen, fill: colors.paper });
  path(
    s,
    [
      [32, 520],
      [34, 480],
      [44, 460],
      [62, 460],
      [74, 478],
      [92, 492],
    ],
    pen,
  );
  segment(s, [52, 462], [52, 520], { ...pen, alpha: 0.5 });
  // ground station: screen, lid and keyboard
  box(s, 86, 420, 104, 74, { ...pen, fill: colors.paper });
  box(s, 93, 427, 90, 60, { color: colors.bone, alpha: 0.6, width: 1 });
  path(
    s,
    [
      [86, 494],
      [190, 494],
      [206, 520],
      [70, 520],
    ],
    { ...pen, fill: colors.paper },
    true,
  );
  for (let i = 0; i < 9; i++)
    segment(s, [90 + i * 12, 502], [86 + i * 13.4, 512], { color: colors.bone, alpha: 0.45, width: 1 });
  if (lost) {
    for (let i = 0; i < 70; i++) {
      const seed = i + Math.floor(t * 14) * 71;
      box(s, 94 + hash(seed) * 82, 428 + hash(seed + 1) * 56, 3 + hash(seed + 2) * 9, 2, {
        fill: i % 9 === 0 ? colors.danger : colors.bone,
        fillAlpha: 0.2 + hash(seed + 3) * 0.55,
      });
    }
    text(s, "NO SIGNAL", 138, 457, { color: colors.danger, size: 11, floor: 7, weight: 700 });
  } else {
    path(
      s,
      [
        [94, 466],
        [112, 458],
        [128, 463],
        [146, 452],
        [164, 460],
        [182, 455],
      ],
      { color: colors.bone, alpha: 0.6, width: 1 },
    );
    brackets(s, 138 + Math.sin(t) * 12, 446, 9, { color: colors.accent, width: 1.2 });
    for (let i = 0; i < 5; i++)
      box(s, 98 + i * 6, 482 - i * 2.5, 4, 2 + i * 2.5, { fill: colors.accent, fillAlpha: 0.9 });
  }
  // antenna mast
  segment(s, [204, 520], [213, 372], pen);
  segment(s, [228, 520], [217, 372], pen);
  for (let i = 0; i < 7; i++) {
    const y = 520 - i * 21;
    const w = 12 - i * 1.5;
    path(
      s,
      [
        [216 - w, y],
        [216 + w - 1.5, y - 21],
        [216 - w + 1.5, y - 21],
        [216 + w, y],
      ],
      { color: colors.bone, alpha: 0.45, width: 0.9 },
    );
  }
  for (const [y, w] of [
    [368, 20],
    [356, 15],
    [346, 10],
  ])
    segment(s, [215 - w, y], [215 + w, y], pen);
  segment(s, [215, 372], [215, 338], pen);
  text(s, "OPERATOR", 130, 552, { size: 14 });
}

function link(s: Scene, to: Point) {
  const { colors, t } = s;
  const jam = span(t, 3.5, 4.7);
  const broken = span(t, 4.7, 5);
  const gone = span(t, 7.4, 8.6);
  if (gone >= 1) return;
  const length = Math.hypot(to[0] - MAST[0], to[1] - MAST[1]) || 1;
  const normal: Point = [-(to[1] - MAST[1]) / length, (to[0] - MAST[0]) / length];
  const strand = (phase: number, from: number, upTo: number): Point[] =>
    Array.from({ length: 41 }, (_, i) => {
      const k = mix(from, upTo, i / 40);
      const noise = (hash(i + Math.floor(t * 18) * 53 + phase * 7) - 0.5) * 38 * jam;
      const wave = Math.sin(k * 26 - t * 9 + phase) * 8 * Math.sin(k * Math.PI) + noise * Math.sin(k * Math.PI);
      const base = between(MAST, to, k);
      return [base[0] + normal[0] * wave, base[1] + normal[1] * wave - Math.sin(k * Math.PI) * 62];
    });
  const color = jam > 0.35 ? colors.danger : colors.accent;
  const alpha = (1 - gone) * (1 - broken * 0.45);
  for (const phase of [0, Math.PI]) {
    if (broken > 0) {
      path(s, strand(phase, 0, 0.5 - broken * 0.2), { color, alpha, width: 1.2, dash: [5, 4] });
      path(s, strand(phase, 0.5 + broken * 0.2, 1), { color, alpha, width: 1.2, dash: [5, 4] });
    } else {
      path(s, strand(phase, 0, 1), { color, alpha: phase ? 0.45 : 1, width: 1.4 });
    }
  }
  const middle: Point = [(MAST[0] + to[0]) / 2, (MAST[1] + to[1]) / 2 - 62];
  if (broken === 0) {
    // commands travel out, video travels back
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.45 + i / 5) % 1;
      const out = between(MAST, to, k);
      box(s, out[0] - 4, out[1] - Math.sin(k * Math.PI) * 62 - 4, 8, 8, { fill: color, fillAlpha: 1 - jam * 0.6 });
      const back = between(to, MAST, k);
      ring(s, back[0], back[1] - Math.sin(k * Math.PI) * 62, 3, {
        color: colors.bone,
        alpha: 0.8 - jam * 0.5,
        width: 1,
      });
    }
    text(s, jam > 0.35 ? "INTERFERENCE" : "RADIO LINK", middle[0] - 16, middle[1] - 26, { color, size: 12 });
    return;
  }
  const spark = 1 - span(t, 4.7, 6.2);
  for (let i = 0; i < 18; i++) {
    const a = hash(i) * TAU;
    const reach = 14 + hash(i + 40) * 60 * (1 - spark);
    segment(
      s,
      [middle[0] + Math.cos(a) * reach, middle[1] + Math.sin(a) * reach],
      [middle[0] + Math.cos(a) * (reach + 12), middle[1] + Math.sin(a) * (reach + 12)],
      {
        color: colors.danger,
        alpha: spark,
        width: 1.6,
      },
    );
  }
  for (const d of [-1, 1])
    segment(s, [middle[0] - 17, middle[1] - 17 * d], [middle[0] + 17, middle[1] + 17 * d], {
      color: colors.danger,
      alpha: 1 - gone,
      width: 3.5,
    });
  ring(s, middle[0], middle[1], 30, {
    color: colors.danger,
    alpha: (1 - gone) * 0.6,
    width: 1,
    dash: [4, 4],
    shift: t * 20,
  });
  text(s, "LINK LOST", middle[0], middle[1] - 48, {
    color: colors.danger,
    size: 15,
    alpha: (1 - gone) * (0.6 + 0.4 * Math.abs(Math.sin(t * 6))),
    weight: 700,
  });
}

function jammer(s: Scene) {
  const { colors, t } = s;
  const on = span(t, 3, 3.8) * (1 - span(t, 12.8, 13.6) * 0.6);
  if (on <= 0) return;
  const [x, y] = [392, 500];
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.55 + i / 4) % 1;
    ring(
      s,
      x,
      y - 52,
      20 + k * 190,
      { color: colors.danger, alpha: on * (1 - k) * 0.55, width: 1.4, dash: [10, 7] },
      20 + k * 190,
      Math.PI * 1.05,
      Math.PI * 1.95,
    );
  }
  const pen = { color: colors.danger, alpha: on, width: 1.4 };
  path(
    s,
    [
      [x - 26, y + 22],
      [x, y - 40],
      [x + 26, y + 22],
    ],
    pen,
  );
  segment(s, [x - 15, y - 4], [x + 15, y - 4], pen);
  segment(s, [x, y - 40], [x, y + 22], pen);
  box(s, x - 22, y - 62, 44, 20, { ...pen, fill: colors.paper });
  for (let i = 0; i < 5; i++) segment(s, [x - 15 + i * 7.5, y - 58], [x - 15 + i * 7.5, y - 46], pen);
  ring(s, x, y + 22, 40, { color: colors.danger, alpha: on * 0.4, width: 1 }, 8);
  text(s, "JAMMER", x, y + 50, { color: colors.danger, size: 13, alpha: on });
}

function planning(s: Scene) {
  const { colors, t } = s;
  const show = span(t, 6, 6.6);
  if (show <= 0) return;
  const settle = span(t, 7.4, 8.4);
  const faded = 1 - span(t, 8.8, 9.8);
  THREATS.forEach(({ at, r }, i) => {
    const alpha = show * (1 - span(t, 13, 13.8));
    ring(s, at[0], at[1], r, {
      color: colors.danger,
      alpha: alpha * 0.8,
      width: 1.2,
      dash: [6, 5],
      shift: t * 12,
      fill: colors.danger,
      fillAlpha: alpha * 0.07,
    });
    for (let k = -r; k < r; k += 11) {
      const half = Math.sqrt(r * r - k * k) * 0.7;
      segment(s, [at[0] + k - half * 0.5, at[1] + half], [at[0] + k + half * 0.5, at[1] - half], {
        color: colors.danger,
        alpha: alpha * 0.16,
        width: 0.8,
      });
    }
    if (i === 0) text(s, "THREAT", at[0], at[1] + r + 16, { color: colors.danger, size: 11, alpha });
  });
  const grow = span(t, 6.2, 7.3);
  REJECTED.forEach((route, i) => {
    const color = settle > 0.15 ? colors.danger : colors.accent;
    path(s, samples(route, grow), {
      color,
      alpha: show * faded * (0.75 - settle * 0.35),
      width: 1.2,
      dash: [4, 5],
      shift: t * 14,
    });
    const mid = curve(...route, 0.52);
    if (settle > 0.3) {
      for (const d of [-1, 1])
        segment(s, [mid[0] - 7, mid[1] - 7 * d], [mid[0] + 7, mid[1] + 7 * d], {
          color: colors.danger,
          alpha: faded * settle,
          width: 2,
        });
    }
    if (grow >= 1) ring(s, ...curve(...route, 0.2 + i * 0.07), 3, { fill: color, fillAlpha: faded });
  });
  path(s, samples(CHOSEN, grow), {
    color: colors.accent,
    alpha: show * (0.6 + settle * 0.4) * (1 - span(t, 13, 13.8)),
    width: 1.4 + settle * 1.8,
    dash: settle > 0.8 ? [14, 5] : [4, 5],
    shift: t * 30,
  });
  for (let i = 1; i <= 3; i++) {
    const p = curve(...CHOSEN, i / 4);
    ring(s, p[0], p[1], 6, {
      color: colors.accent,
      alpha: settle * (1 - span(t, 13, 13.8)),
      width: 1.4,
      fill: colors.paper,
    });
    text(s, `WP ${i}`, p[0] - 4, p[1] - 18, { color: colors.accent, size: 10, alpha: settle * faded, floor: 7 });
  }
  text(s, "ROUTE SELECTED", 560, 150, { color: colors.accent, size: 13, alpha: settle * faded });
}

function layers(s: Scene) {
  const { colors, t } = s;
  const show = span(t, 5.2, 5.8) * (1 - span(t, 13.2, 13.9));
  if (show <= 0 || s.unit < 0.55) return;
  const [x, y] = [756, 372];
  box(s, x, y, 228, 208, {
    color: colors.accent,
    alpha: show * 0.8,
    width: 1,
    fill: colors.paper,
    fillAlpha: show * 0.94,
  });
  text(s, "ON-BOARD CORE", x + 14, y + 20, { color: colors.accent, align: "left", size: 13, alpha: show, weight: 700 });
  segment(s, [x, y + 36], [x + 228, y + 36], { color: colors.accent, alpha: show * 0.5, width: 1 });
  LAYERS.forEach((name, i) => {
    const row = y + 54 + i * 27;
    const lit = span(t, 5.7 + i * 0.4, 6.1 + i * 0.4);
    const pulse = t > 8.8 ? 0.55 + 0.45 * Math.sin(t * 5 - i) : 1;
    box(s, x + 14, row - 6, 12, 12, {
      color: colors.accent,
      alpha: show,
      width: 1,
      fill: colors.accent,
      fillAlpha: show * lit * pulse,
    });
    text(s, name, x + 38, row, { align: "left", size: 12, alpha: show * (0.35 + lit * 0.65) });
    segment(s, [x + 168, row], [x + 168 + 46 * lit * (0.5 + hash(i + 3) * 0.5), row], {
      color: colors.accent,
      alpha: show * 0.7,
      width: 3,
    });
  });
  const { at } = flight(t);
  path(
    s,
    [
      [x, y + 36],
      [x - 40, y + 36],
      [at[0], at[1]],
    ],
    { color: colors.accent, alpha: show * 0.35, width: 1, dash: [2, 5] },
  );
}

function objective(s: Scene) {
  const { colors, t } = s;
  const reached = span(t, 12, 12.6);
  const [x, y] = OBJECTIVE;
  const color = colors.accent;
  ring(s, x, y, 34, { color, width: 1.4, dash: [14, 8], shift: t * 18 });
  ring(s, x, y, 20, { color, alpha: 0.7, width: 1 });
  ring(s, x, y, 5, { fill: color, fillAlpha: 1 });
  for (const [dx, dy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    segment(s, [x + dx * 24, y + dy * 24], [x + dx * 50, y + dy * 50], { color, width: 1.4 });
  if (reached > 0) {
    brackets(s, x, y, mix(110, 54, reached), { color, alpha: reached, width: 2.2 });
    ring(s, x, y, 34 + ((t * 1.2) % 1) * 60, { color, alpha: reached * (1 - ((t * 1.2) % 1)), width: 1.4 });
  }
  text(s, reached > 0.5 ? "OBJECTIVE REACHED" : "OBJECTIVE", x - 4, y + 76, {
    color,
    size: 13,
    weight: reached > 0.5 ? 700 : 500,
  });
}

function paint(s: Scene) {
  const { colors, t } = s;
  const plane = flight(t);
  terrain(s);
  mapDressing(s);
  jammer(s);
  planning(s);
  objective(s);
  station(s);
  link(s, plane.at);
  // where it has been
  for (let i = 1; i < 34; i++) {
    const past = t - i * 0.17;
    if (past < 0) break;
    const p = flight(past).at;
    ring(s, p[0], p[1], 2.2, { fill: past > 4.9 ? colors.accent : colors.bone, fillAlpha: 0.6 * (1 - i / 34) });
  }
  // forward sensor sweep once it flies on its own
  const scanning = span(t, 8.8, 9.4) * (1 - span(t, 12.4, 13));
  if (scanning > 0) {
    const sweep = plane.angle + Math.sin(t * 5) * 0.5;
    const tip = (a: number): Point => [plane.at[0] + Math.cos(a) * 150, plane.at[1] + Math.sin(a) * 150];
    path(
      s,
      [plane.at, tip(plane.angle - 0.5), tip(plane.angle), tip(plane.angle + 0.5)],
      { color: colors.accent, alpha: scanning * 0.5, width: 1, fill: colors.accent, fillAlpha: scanning * 0.08 },
      true,
    );
    segment(s, plane.at, tip(sweep), { color: colors.accent, alpha: scanning, width: 1.4 });
  }
  aircraft(s, plane.at[0], plane.at[1], plane.angle, 62);
  core(s, plane.at[0], plane.at[1], 11, span(t, 5.1, 6));
  const label = clamp(1 - span(t, 8.6, 9.2));
  text(s, t > 5.1 ? "CORE AWAKE" : "AIRCRAFT", plane.at[0], plane.at[1] + 66, {
    color: t > 5.1 ? colors.accent : colors.bone,
    size: 12,
    alpha: label,
  });
  layers(s);

  if (t < 3.5) status(s, "LINK UP", colors.accent);
  else if (t < 5.4) status(s, "LINK JAMMED", colors.danger);
  else status(s, "ON-BOARD AUTONOMY", colors.accent);
  if (t > 5.4) status(s, "NO OPERATOR INPUT", colors.danger, "right");
}

export const linkStory: Story = {
  duration: 14,
  phases: [
    { label: "Link up", at: 0 },
    { label: "Jammed", at: 3.5 },
    { label: "Core decides", at: 5.6 },
    { label: "Objective", at: 8.8 },
  ],
  stillAt: 8.2,
  alt: "Animation: an operator's radio link to an aircraft is jammed and breaks. The aircraft's on-board core weighs several routes, rejects those through threat areas, and flies the chosen one to its objective.",
  paint,
};
