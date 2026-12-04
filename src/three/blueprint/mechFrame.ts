/**
 * What the armour covers: spine, ribs, rams, gears and wiring. It shows through the gaps, and
 * stays behind as the plates travel outwards, so the opened figure reads as a real machine.
 */
import { bezier, cable, circle, closed, gear, parallel, piston, rect, rings, rungs, type Stroke } from "./draw";
import { CENTRE_X } from "./mechPlates";

export type Member = {
  strokes: Stroke[];
  /** travel when the casing opens, in drawing pixels, for the viewer's right half */
  open: readonly [number, number, number];
  mirror?: boolean;
};

const spine = (): Stroke[] => {
  const out: Stroke[] = [];
  for (let y = 384; y < 812; y += 27) {
    out.push(
      closed(rect(CENTRE_X - 17, y, 34, 17)),
      closed(rect(CENTRE_X - 26, y + 5, 52, 7)),
      circle(CENTRE_X, y + 8, 4),
    );
  }
  out.push(
    [
      [CENTRE_X - 5, 370],
      [CENTRE_X - 5, 826],
    ],
    [
      [CENTRE_X + 5, 370],
      [CENTRE_X + 5, 826],
    ],
  );
  return out;
};

const ribs = (): Stroke[] =>
  Array.from({ length: 6 }, (_, i) => {
    const y = 420 + i * 37;
    const rib = bezier([548, y], [600, y - 22], [672, y - 6], [692 - i * 13, y + 46]);
    return [rib, parallel(rib, 7), ...rungs(rib[3], rib[15], parallel(rib, 7)[3], parallel(rib, 7)[15], 5)];
  }).flat();

export const FRAME: readonly Member[] = [
  { open: [0, 20, -20], strokes: spine() },
  { open: [56, 0, -30], mirror: true, strokes: ribs() },
  // shoulder
  {
    open: [116, -34, 0],
    mirror: true,
    strokes: [
      ...piston([590, 418], [776, 462], 11),
      ...cable([566, 520], [640, 470], [710, 560], [784, 492], 8),
      ...gear(790, 470, 30, 18),
    ],
  },
  // upper arm and elbow
  {
    open: [190, -8, 0],
    mirror: true,
    strokes: [...piston([792, 492], [878, 700], 13), ...piston([830, 500], [906, 680], 5), ...gear(884, 710, 24, 14)],
  },
  // forearm
  {
    open: [262, 30, 0],
    mirror: true,
    strokes: [
      ...piston([882, 718], [976, 992], 10),
      ...piston([918, 710], [1020, 978], 7),
      ...cable([892, 730], [880, 830], [980, 900], [996, 1004], 7),
      ...rings(1000, 1006, 15, 7),
    ],
  },
  // hand
  {
    open: [318, 62, 0],
    mirror: true,
    strokes: [
      ...[
        [938, 1100],
        [972, 1160],
        [996, 1172],
        [1030, 1142],
      ].flatMap(([x, y]): Stroke[] => [
        [
          [1004, 1020],
          [(1004 + x) / 2 + 6, (1020 + y) / 2],
          [x, y],
        ],
        circle((1004 + x) / 2 + 6, (1020 + y) / 2, 4),
        circle(x, y, 3),
      ]),
      ...rings(1004, 1020, 11, 5),
    ],
  },
  // hips and legs
  {
    open: [62, 128, 0],
    mirror: true,
    strokes: [
      ...gear(612, 884, 28, 18),
      ...piston([616, 900], [644, 1268], 15),
      ...piston([590, 920], [602, 1180], 6),
      ...cable([548, 800], [590, 840], [690, 990], [668, 1200], 8),
    ],
  },
];
