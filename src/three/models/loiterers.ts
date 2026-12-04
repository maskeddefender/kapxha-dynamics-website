/**
 * Variations on the one-way delta and loitering airframes, so a swarm reads as a mixed force.
 * Generic illustrative shapes, not drawings of any particular product.
 */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import type { Airframe } from "./airframes";
import { bodyRing, fin, mirrored, planform, spindle, surfaceLines } from "./shapes";

const pusher = (z: number, radius: number): Airframe["props"] => [{ at: [0, 0, z], radius, axis: "z" }];

/** A short, small delta with upright tip fins. */
export function compactDelta(): Airframe {
  const wing = planform(
    mirrored([
      [0, 0.56],
      [0.16, 0.3],
      [1.02, -0.48],
      [1.02, -0.68],
      [0.13, -0.58],
    ]),
    0.06,
  );
  const body = spindle([
    [-0.7, 0.001],
    [-0.68, 0.09],
    [-0.3, 0.125],
    [0.55, 0.12],
    [0.86, 0.075],
    [0.96, 0.001],
  ]);
  const tips = [-1, 1].map((side) =>
    fin(
      [
        [-0.42, 0],
        [-0.56, 0.28],
        [-0.72, 0.28],
        [-0.68, 0],
      ],
      0.03,
    ).translate(side * 1.03, 0, 0),
  );
  const lines = surfaceLines(0.035, [
    [
      [0.16, -0.47],
      [0.98, -0.57],
    ],
    [
      [0.14, 0.16],
      [0.94, -0.52],
    ],
    [
      [0.5, -0.12],
      [0.5, -0.5],
    ],
  ]);
  bodyRing(0.5, 0.126, lines);
  bodyRing(-0.2, 0.129, lines);
  return { parts: [wing, body, ...tips], props: pusher(-0.76, 0.26), lines };
}

/** A delta with a dorsal jet intake and a tail nozzle instead of a propeller. */
export function jetDelta(): Airframe {
  const wing = planform(
    mirrored([
      [0, 0.86],
      [0.18, 0.46],
      [1.14, -0.58],
      [1.14, -0.82],
      [0.16, -0.74],
    ]),
    0.065,
  );
  const body = spindle([
    [-0.9, 0.001],
    [-0.88, 0.12],
    [-0.4, 0.16],
    [0.6, 0.15],
    [1.1, 0.09],
    [1.34, 0.001],
  ]);
  const intake = new CylinderGeometry(0.1, 0.125, 0.62, 14).rotateX(Math.PI / 2).translate(0, 0.25, -0.36);
  const lip = new TorusGeometry(0.1, 0.018, 6, 18).translate(0, 0.25, -0.04);
  const pylon = new BoxGeometry(0.07, 0.1, 0.4).translate(0, 0.16, -0.36);
  const nozzle = new CylinderGeometry(0.075, 0.095, 0.2, 14, 1, true).rotateX(Math.PI / 2).translate(0, 0, -0.98);
  const tips = [-1, 1].map((side) =>
    fin(
      [
        [-0.54, -0.2],
        [-0.76, 0.22],
        [-0.9, 0.22],
        [-0.84, -0.2],
      ],
      0.03,
    ).translate(side * 1.15, 0, 0),
  );
  const lines = surfaceLines(0.037, [
    [
      [0.2, -0.62],
      [1.1, -0.72],
    ],
    [
      [0.18, 0.28],
      [1.08, -0.63],
    ],
    [
      [0.55, -0.14],
      [0.55, -0.66],
    ],
    [
      [0.85, -0.38],
      [0.85, -0.69],
    ],
  ]);
  for (const z of [0.82, 0.4, -0.2]) bodyRing(z, z > 0.7 ? 0.13 : 0.162, lines);
  return { parts: [wing, body, intake, lip, pylon, nozzle, ...tips], props: [], lines };
}

/** A tail-heavy delta with small foreplanes and a central fin. */
export function canardDelta(): Airframe {
  const wing = planform(
    mirrored([
      [0, 0.22],
      [0.14, 0.06],
      [1.08, -0.7],
      [1.08, -0.86],
      [0.12, -0.76],
    ]),
    0.055,
  );
  const canard = planform(
    mirrored([
      [0, 0.86],
      [0.12, 0.8],
      [0.5, 0.56],
      [0.5, 0.46],
      [0.1, 0.56],
    ]),
    0.04,
  );
  const body = spindle([
    [-0.9, 0.001],
    [-0.86, 0.09],
    [-0.4, 0.12],
    [0.7, 0.11],
    [1.1, 0.065],
    [1.2, 0.001],
  ]);
  const dorsal = fin(
    [
      [-0.34, 0.1],
      [-0.72, 0.46],
      [-0.88, 0.46],
      [-0.82, 0.1],
    ],
    0.03,
  );
  const eye = new SphereGeometry(0.075, 12, 8).translate(0, -0.1, 0.78);
  const lines = surfaceLines(0.032, [
    [
      [0.14, -0.64],
      [1.04, -0.78],
    ],
    [
      [0.12, -0.12],
      [0.98, -0.74],
    ],
    [
      [0.12, 0.68],
      [0.46, 0.5],
    ],
  ]);
  bodyRing(0.86, 0.092, lines);
  bodyRing(0.05, 0.117, lines);
  return { parts: [wing, canard, body, dorsal, eye], props: pusher(-0.96, 0.27), lines };
}

/** Four short blades set in an X around the fuselage at station `z`. */
const crossBlades = (z: number, span: number, chord: number) =>
  [35, 145, 215, 325].map((degrees) =>
    planform(
      [
        [0.06, z + chord / 2],
        [span, z],
        [span, z - chord * 0.55],
        [0.06, z - chord / 2],
      ],
      0.028,
    ).rotateZ((degrees * Math.PI) / 180),
  );

/** A slim loitering airframe with two sets of crossed wings. */
export function crossLoiterer(): Airframe {
  const body = spindle([
    [-0.96, 0.001],
    [-0.92, 0.075],
    [-0.3, 0.095],
    [0.78, 0.095],
    [1.04, 0.075],
    [1.14, 0.001],
  ]);
  const nose = new SphereGeometry(0.085, 12, 8).translate(0, 0, 1.04);
  const lines: number[] = [];
  for (const z of [0.82, 0.2, -0.2, -0.72]) bodyRing(z, 0.099, lines);
  return {
    parts: [body, nose, ...crossBlades(0.34, 0.74, 0.26), ...crossBlades(-0.58, 0.94, 0.34)],
    props: pusher(-1.02, 0.24),
    lines,
  };
}

/** A tailless swept wing with upturned tips. */
export function flyingWing(): Airframe {
  const wing = planform(
    mirrored([
      [0, 0.64],
      [1.36, -0.42],
      [1.36, -0.66],
      [0.72, -0.4],
      [0.36, -0.62],
      [0, -0.46],
    ]),
    0.06,
  );
  const pod = spindle([
    [-0.56, 0.001],
    [-0.52, 0.09],
    [0, 0.14],
    [0.46, 0.09],
    [0.66, 0.001],
  ]);
  const tips = [-1, 1].map((side) =>
    fin(
      [
        [-0.42, 0],
        [-0.62, 0.22],
        [-0.72, 0.22],
        [-0.66, 0],
      ],
      0.028,
    ).translate(side * 1.37, 0, 0),
  );
  const lines = surfaceLines(0.034, [
    [
      [0.12, 0.34],
      [1.3, -0.52],
    ],
    [
      [0.76, -0.34],
      [1.32, -0.56],
    ],
    [
      [0.34, 0.2],
      [0.38, -0.5],
    ],
    [
      [0.72, -0.1],
      [0.74, -0.38],
    ],
  ]);
  bodyRing(0.2, 0.134, lines);
  return { parts: [wing, pod, ...tips], props: pusher(-0.62, 0.22), lines };
}
