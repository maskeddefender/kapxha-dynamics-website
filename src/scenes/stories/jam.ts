/** GPS is jammed; camera and inertial sensing take over and the aircraft keeps its position. */
import {
  aircraft,
  between,
  box,
  brackets,
  core,
  hash,
  mix,
  path,
  ring,
  segment,
  span,
  status,
  text,
  type Point,
  type Scene,
  type Story,
} from "./kit";

const HORIZON = 238;
const CRAFT: Point = [500, 216];
const SPEED = 0.075;

/** Ground plane: lateral position and depth 0 (horizon) → 1 (near). */
const ground = (x: number, depth: number): Point => [
  500 + x * (0.16 + Math.pow(depth, 1.7) * 1.5),
  HORIZON + Math.pow(depth, 2) * 390,
];

const FEATURES = Array.from({ length: 84 }, (_, i) => ({
  x: (hash(i * 3) - 0.5) * 900,
  depth: hash(i * 3 + 1),
  building: i % 6 === 0,
  size: 8 + hash(i * 3 + 2) * 18,
}));

const depthAt = (base: number, t: number) => (base + t * SPEED) % 1;

function landscape(s: Scene) {
  const { colors, t, view } = s;
  segment(s, [view.left, HORIZON], [view.right, HORIZON], { color: colors.bone, alpha: 0.4, width: 1 });
  const skyline: Point[] = Array.from({ length: 61 }, (_, i) => {
    const x = view.left + (i / 60) * (view.right - view.left);
    return [x, HORIZON - 6 - Math.abs(Math.sin(x * 0.011) * 18 + Math.sin(x * 0.037) * 7)];
  });
  path(s, skyline, { color: colors.bone, alpha: 0.22, width: 1 });
  for (let k = 0; k < 18; k++) {
    const depth = depthAt(k / 18, t);
    const y = ground(0, depth)[1];
    segment(s, [view.left, y], [view.right, y], { color: colors.bone, alpha: 0.05 + depth * 0.14, width: 1 });
  }
  for (let x = -1100; x <= 1100; x += 110)
    segment(s, ground(x, 0), ground(x, 1.05), { color: colors.bone, alpha: 0.1, width: 1 });
  FEATURES.forEach((f) => {
    const depth = depthAt(f.depth, t);
    const [x, y] = ground(f.x, depth);
    const k = 0.15 + depth * 1.1;
    const alpha = span(depth, 0, 0.12) * (1 - span(depth, 0.93, 1));
    if (f.building) {
      const w = f.size * k * 1.6;
      const h = f.size * k * 1.3;
      const pen = { color: colors.bone, alpha: alpha * 0.55, width: 1, fill: colors.paper, fillAlpha: alpha };
      box(s, x - w / 2, y - h, w, h, pen);
      path(
        s,
        [
          [x - w / 2, y - h],
          [x - w / 2 + 9 * k, y - h - 7 * k],
          [x + w / 2 + 9 * k, y - h - 7 * k],
          [x + w / 2, y - h],
        ],
        pen,
        true,
      );
      path(
        s,
        [
          [x + w / 2 + 9 * k, y - h - 7 * k],
          [x + w / 2 + 9 * k, y - 7 * k],
          [x + w / 2, y],
        ],
        { ...pen, fill: undefined },
      );
      for (let i = 1; i < 3; i++)
        segment(s, [x - w / 2 + (w * i) / 3, y - h], [x - w / 2 + (w * i) / 3, y], {
          color: colors.bone,
          alpha: alpha * 0.25,
          width: 0.8,
        });
    } else {
      segment(s, [x - 4 * k, y], [x + 4 * k, y], { color: colors.bone, alpha: alpha * 0.45, width: 1 });
      segment(s, [x, y - 4 * k], [x, y + 4 * k], { color: colors.bone, alpha: alpha * 0.45, width: 1 });
    }
  });
}

function satellite(s: Scene, x: number, y: number, tilt: number, alarm: number) {
  const { c, colors } = s;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  const pen = { color: alarm > 0.5 ? colors.danger : colors.bone, width: 1.3, fill: colors.paper };
  box(s, -12, -11, 24, 22, pen);
  for (const side of [-1, 1]) {
    segment(s, [side * 12, 0], [side * 20, 0], pen);
    const left = side < 0 ? -62 : 20;
    box(s, left, -10, 42, 20, pen);
    for (let i = 1; i < 5; i++)
      segment(s, [left + i * 8.4, -10], [left + i * 8.4, 10], { color: pen.color, alpha: 0.5, width: 0.8 });
    segment(s, [left, 0], [left + 42, 0], { color: pen.color, alpha: 0.5, width: 0.8 });
  }
  path(
    s,
    [
      [-7, 11],
      [0, 20],
      [7, 11],
    ],
    pen,
  );
  ring(s, 0, -2, 4, { color: pen.color, width: 1 });
  c.restore();
}

const SATELLITES: readonly Point[] = [
  [196, 74],
  [508, 48],
  [822, 84],
];

function sky(s: Scene) {
  const { colors, t } = s;
  const jam = span(t, 3.5, 4.8);
  ring(
    s,
    500,
    640,
    640,
    { color: colors.bone, alpha: 0.14, width: 1, dash: [3, 7] },
    596,
    Math.PI * 1.15,
    Math.PI * 1.85,
  );
  SATELLITES.forEach(([x, y], i) => {
    const at: Point = [x + Math.sin(t * 0.4 + i) * 10, y + Math.cos(t * 0.5 + i * 2) * 5];
    const from: Point = [at[0], at[1] + 20];
    const to: Point = [CRAFT[0], CRAFT[1] - 34];
    if (jam < 0.9) {
      const jitter: Point[] = Array.from({ length: 17 }, (_, k) => {
        const p = between(from, to, k / 16);
        const n = (hash(k + i * 31 + Math.floor(t * 16) * 17) - 0.5) * 26 * jam * Math.sin((k / 16) * Math.PI);
        return [p[0] + n, p[1]];
      });
      const color = jam > 0.2 ? colors.danger : colors.accent;
      path(s, jitter, { color, alpha: 0.85 - jam * 0.5, width: 1.2, dash: [7, 6], shift: t * 34 });
      for (let k = 0; k < 3; k++) {
        const p = between(from, to, (t * 0.6 + k / 3 + i * 0.2) % 1);
        ring(s, p[0], p[1], 3.2, { fill: color, fillAlpha: 1 - jam });
      }
    } else {
      const stub = between(from, to, 0.34);
      segment(s, from, stub, { color: colors.danger, alpha: 0.5, width: 1.2, dash: [4, 6] });
      for (const d of [-1, 1])
        segment(s, [stub[0] - 8, stub[1] - 8 * d], [stub[0] + 8, stub[1] + 8 * d], {
          color: colors.danger,
          width: 2.4,
        });
    }
    satellite(s, at[0], at[1], (i - 1) * 0.22, jam);
  });
  text(s, jam > 0.5 ? "GPS JAMMED" : "GPS SATELLITES", 668, 36, {
    color: jam > 0.5 ? colors.danger : colors.bone,
    size: 13,
    weight: jam > 0.5 ? 700 : 500,
  });
}

function jammer(s: Scene) {
  const { colors, t } = s;
  const on = span(t, 3, 3.7);
  if (on <= 0) return;
  const [x, y] = [128, 452];
  const quiet = 1 - span(t, 10, 11) * 0.5;
  path(
    s,
    [
      [x, y - 46],
      [250, 96],
      [430, 170],
    ],
    { fill: colors.danger, fillAlpha: on * 0.06 * quiet },
    true,
  );
  for (let i = 0; i < 5; i++) {
    const k = (t * 0.6 + i / 5) % 1;
    ring(
      s,
      x,
      y - 46,
      24 + k * 330,
      { color: colors.danger, alpha: on * (1 - k) * 0.6 * quiet, width: 1.4, dash: [12, 8] },
      24 + k * 330,
      -1.35,
      -0.45,
    );
  }
  const pen = { color: colors.danger, alpha: on, width: 1.4, fill: colors.paper };
  box(s, x - 46, y, 92, 30, pen);
  box(s, x + 20, y - 16, 26, 16, pen);
  for (const wx of [-30, -4, 28]) {
    ring(s, x + wx, y + 34, 10, pen);
    ring(s, x + wx, y + 34, 3, pen);
  }
  segment(s, [x - 8, y], [x, y - 44], pen);
  ring(s, x + 4, y - 50, 18, pen, 11, 0.4, Math.PI + 0.9);
  ring(s, x, y - 46, 4, { fill: colors.danger, fillAlpha: on });
  text(s, "JAMMER", x, y + 62, { color: colors.danger, size: 13, alpha: on });
}

/** The position GPS now reports, wandering away from the truth. */
function drift(s: Scene) {
  const { colors, t } = s;
  const away = span(t, 4.2, 7.6);
  const alpha = span(t, 4.2, 4.8) * (1 - span(t, 9.8, 11) * 0.65);
  if (alpha <= 0) return;
  const at: Point = [
    CRAFT[0] + 196 * away + Math.sin(t * 3) * 12 * away,
    CRAFT[1] + 22 * away + Math.cos(t * 2.3) * 9 * away,
  ];
  ring(
    s,
    at[0],
    at[1],
    30 + away * 70,
    {
      color: colors.danger,
      alpha: alpha * 0.8,
      width: 1.2,
      dash: [5, 5],
      shift: t * 14,
      fill: colors.danger,
      fillAlpha: alpha * 0.06,
    },
    16 + away * 40,
  );
  segment(s, CRAFT, at, { color: colors.danger, alpha: alpha * 0.7, width: 1, dash: [3, 4] });
  aircraft(s, at[0], at[1], -Math.PI / 2 + away * 0.7, 40, { ghost: true, color: colors.danger, alpha, squash: 0.62 });
  text(s, "FALSE GPS FIX", at[0] + 8, at[1] + 34 + away * 40, { color: colors.danger, size: 12, alpha });
}

function vision(s: Scene) {
  const { colors, t } = s;
  const on = span(t, 6.4, 7.4);
  if (on <= 0) return;
  const belly: Point = [CRAFT[0], CRAFT[1] + 16];
  const quad: Point[] = [ground(-250, 0.42), ground(250, 0.42), ground(230, 0.9), ground(-230, 0.9)];
  path(
    s,
    quad,
    {
      color: colors.accent,
      alpha: on * 0.8,
      width: 1.2,
      dash: [9, 6],
      shift: t * 22,
      fill: colors.accent,
      fillAlpha: on * 0.055,
    },
    true,
  );
  for (const corner of quad) segment(s, belly, corner, { color: colors.accent, alpha: on * 0.45, width: 1 });
  const sweep = (t * 0.55) % 1;
  segment(s, between(quad[0], quad[3], sweep), between(quad[1], quad[2], sweep), {
    color: colors.accent,
    alpha: on * (1 - sweep * 0.6),
    width: 2,
  });
  let tracked = 0;
  FEATURES.forEach((f, i) => {
    const depth = depthAt(f.depth, t);
    if (depth < 0.43 || depth > 0.89 || Math.abs(f.x) > 235) return;
    const [x, y] = ground(f.x, depth);
    const lock = on * span(depth, 0.43, 0.5) * (1 - span(depth, 0.83, 0.89));
    const half = 6 + depth * 9;
    brackets(s, x, y - (f.building ? f.size * depth * 0.7 : 0), half, {
      color: colors.accent,
      alpha: lock,
      width: 1.4,
    });
    // optical flow: how far this point moved
    path(s, [ground(f.x, depth - 0.075), [x, y]], { color: colors.accent, alpha: lock * 0.9, width: 1.8 });
    ring(s, ...ground(f.x, depth - 0.075), 2.2, { fill: colors.accent, fillAlpha: lock * 0.7 });
    if (tracked++ % 2 === 0)
      segment(s, belly, [x, y], { color: colors.accent, alpha: lock * 0.22, width: 0.8, dash: [2, 5] });
    if (i % 12 === 0)
      text(s, `F${String(i).padStart(2, "0")}`, x + half + 14, y - half, {
        color: colors.accent,
        size: 9,
        floor: 7,
        alpha: lock,
      });
  });
}

function panels(s: Scene) {
  const { colors, t } = s;
  const on = span(t, 6.9, 7.7);
  if (on <= 0 || s.unit < 0.55) return;
  const frame = (x: number, y: number, title: string) => {
    box(s, x, y, 200, 128, {
      color: colors.accent,
      alpha: on * 0.8,
      width: 1,
      fill: colors.paper,
      fillAlpha: on * 0.95,
    });
    segment(s, [x, y + 26], [x + 200, y + 26], { color: colors.accent, alpha: on * 0.5, width: 1 });
    text(s, title, x + 12, y + 14, { color: colors.accent, align: "left", size: 12, alpha: on, weight: 700 });
    path(
      s,
      [
        [x, y + 64],
        [x - 34, y + 64],
        [CRAFT[0] + 26, CRAFT[1] + 4],
      ],
      { color: colors.accent, alpha: on * 0.3, width: 1, dash: [2, 5] },
    );
    const k = (t * 0.8 + y) % 1;
    const p = between([x - 34, y + 64], [CRAFT[0] + 26, CRAFT[1] + 4], k);
    ring(s, p[0], p[1], 3.2, { fill: colors.accent, fillAlpha: on });
  };
  frame(786, 300, "CAMERA");
  // what the lens sees: ground texture sliding past, with matched points
  for (let i = 0; i < 22; i++) {
    const x = 798 + hash(i + 90) * 170;
    const y = 332 + ((hash(i + 130) + t * 0.22) % 1) * 86;
    segment(s, [x, y - 7], [x, y], { color: colors.accent, alpha: on * 0.55, width: 1 });
    if (i % 3 === 0) box(s, x - 4, y - 4, 8, 8, { color: colors.accent, alpha: on, width: 1 });
    else ring(s, x, y, 1.6, { fill: colors.bone, fillAlpha: on * 0.7 });
  }
  frame(786, 448, "IMU");
  ["GYRO", "ACCEL", "HEADING"].forEach((name, row) => {
    const y = 492 + row * 31;
    text(s, name, 798, y, { align: "left", size: 10, floor: 7, alpha: on });
    const trace: Point[] = Array.from({ length: 44 }, (_, i) => {
      const k = i * 0.34 + t * (5 + row) + row * 4;
      return [862 + i * 2.6, y + Math.sin(k) * 5 + Math.sin(k * 2.7) * 3.5 + (hash(Math.floor(k * 3)) - 0.5) * 3];
    });
    path(s, trace, { color: row === 1 ? colors.bone : colors.accent, alpha: on, width: 1.1 });
  });
}

function held(s: Scene) {
  const { colors, t } = s;
  const on = span(t, 9.4, 10.8);
  // the track it believes, matching the one it flew
  const trail: Point[] = Array.from({ length: 28 }, (_, i) => {
    const k = i / 27;
    return [CRAFT[0] + Math.sin(k * 4 - t * 0.9) * 26 * k, CRAFT[1] + 18 + k * 330];
  });
  path(s, trail, { color: colors.bone, alpha: 0.35, width: 1, dash: [3, 5], shift: t * 30 });
  if (on <= 0) return;
  path(
    s,
    trail.map(([x, y]) => [x + 3, y]),
    { color: colors.accent, alpha: on, width: 2.4, dash: [14, 6], shift: t * 30 },
  );
  brackets(s, CRAFT[0], CRAFT[1], mix(150, 62, on), { color: colors.accent, alpha: on, width: 2.2 });
  ring(
    s,
    CRAFT[0],
    CRAFT[1],
    mix(110, 52, on),
    { color: colors.accent, alpha: on * 0.7, width: 1.2, dash: [4, 5], shift: t * 12 },
    mix(60, 28, on),
  );
  text(s, "POSITION HELD", CRAFT[0], CRAFT[1] - 62, { color: colors.accent, size: 15, alpha: on, weight: 700 });
}

function paint(s: Scene) {
  const { colors, t } = s;
  landscape(s);
  sky(s);
  jammer(s);
  vision(s);
  held(s);
  drift(s);
  const bob = Math.sin(t * 1.7) * 3;
  aircraft(s, CRAFT[0], CRAFT[1] + bob, -Math.PI / 2 + Math.sin(t * 0.9) * 0.05, 66, { squash: 0.66 });
  core(s, CRAFT[0], CRAFT[1] + bob, 9, span(t, 6, 7));
  if (t > 6.6)
    text(s, "CAMERA + IMU", 330, 300, {
      color: colors.accent,
      size: 13,
      alpha: span(t, 6.6, 7.4) * (1 - span(t, 12.8, 13.6)),
    });
  panels(s);

  if (t < 3.5) status(s, "GPS FIX", colors.accent);
  else if (t < 6.5) status(s, "GPS JAMMED", colors.danger);
  else status(s, "VISUAL-INERTIAL ODOMETRY", colors.accent);
}

export const jamStory: Story = {
  duration: 14,
  phases: [
    { label: "GPS fix", at: 0 },
    { label: "Jammed", at: 3.5 },
    { label: "Vision takes over", at: 6.4 },
    { label: "Position held", at: 9.4 },
  ],
  stillAt: 11.4,
  alt: "Animation: GPS satellites guide an aircraft until a ground jammer cuts them off and the reported position drifts away. The aircraft then tracks ground features with its camera and inertial sensor and holds its true position.",
  paint,
};
