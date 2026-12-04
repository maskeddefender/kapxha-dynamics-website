/**
 * Generic platforms drawn for the story: a delta-wing UAV, an X-wing VTOL, a ground rover and a
 * surface vessel. Illustrative shapes only, not drawings of any company or third-party product.
 * All face +Z, with Y up.
 */
import { BoxGeometry, CylinderGeometry, SphereGeometry, type BufferGeometry } from "three";
import { bodyRing, fin, planform, spindle, surfaceLines } from "./shapes";

export type Airframe = {
  parts: BufferGeometry[];
  /** where pusher or lift propellers spin: [x, y, z, radius, axis] */
  props: { at: [number, number, number]; radius: number; axis: "y" | "z" }[];
  /** fine surface linework as segment end points [x1,y1,z1, x2,y2,z2, …] */
  lines?: number[];
};

/** Delta wing with a long nose, wingtip fins and a rear pusher propeller. */
export function deltaDrone(): Airframe {
  const wing = planform(
    [
      [0, 0.72],
      [0.2, 0.34],
      [1.3, -0.62],
      [1.3, -0.84],
      [0.16, -0.72],
      [-0.16, -0.72],
      [-1.3, -0.84],
      [-1.3, -0.62],
      [-0.2, 0.34],
    ],
    0.07,
  );
  const body = spindle([
    [-0.86, 0.001],
    [-0.84, 0.11],
    [-0.5, 0.17],
    [0.5, 0.165],
    [0.98, 0.13],
    [1.2, 0.08],
    [1.3, 0.001],
  ]);
  const tips = [-1, 1].map((side) =>
    fin(
      [
        [-0.56, 0],
        [-0.72, 0.26],
        [-0.88, 0.26],
        [-0.86, -0.18],
        [-0.72, -0.18],
      ],
      0.035,
    ).translate(side * 1.31, 0, 0),
  );
  const seam = new BoxGeometry(0.1, 0.05, 0.5).translate(0, 0.17, 0.1);
  const hub = new CylinderGeometry(0.05, 0.05, 0.12, 10).rotateX(Math.PI / 2).translate(0, 0, -0.9);
  // elevons, spar, ribs, access hatches and fuselage joints
  const lines = surfaceLines(0.04, [
    [
      [0.2, -0.6],
      [1.27, -0.71],
    ],
    [
      [0.72, -0.655],
      [0.74, -0.8],
    ],
    [
      [0.18, 0.18],
      [1.22, -0.665],
    ],
    [
      [0.42, 0.06],
      [0.42, -0.62],
    ],
    [
      [0.72, -0.2],
      [0.72, -0.655],
    ],
    [
      [1.0, -0.44],
      [1.0, -0.68],
    ],
    [
      [0.24, -0.1],
      [0.38, -0.2],
      [0.38, -0.46],
      [0.24, -0.46],
      [0.24, -0.1],
    ],
  ]);
  bodyRing(0.66, 0.158, lines);
  bodyRing(0.28, 0.174, lines);
  bodyRing(-0.36, 0.174, lines);
  bodyRing(1.12, 0.1, lines);
  return {
    parts: [wing, body, ...tips, seam, hub],
    props: [{ at: [0, 0, -0.97], radius: 0.34, axis: "z" }],
    lines,
  };
}

/** Four swept wings in an X, each carrying a rotor: flies like a wing, takes off like a multirotor. */
export function xWing(): Airframe {
  const body = spindle([
    [-0.9, 0.001],
    [-0.86, 0.1],
    [-0.2, 0.15],
    [0.62, 0.14],
    [0.9, 0.1],
    [1.02, 0.001],
  ]);
  const wings = [45, 135, 225, 315].map((degrees) =>
    planform(
      [
        [0.1, 0.1],
        [1.15, -0.34],
        [1.15, -0.52],
        [0.1, -0.3],
      ],
      0.05,
    ).rotateZ((degrees * Math.PI) / 180),
  );
  const tips = [45, 135, 225, 315].map((degrees) => {
    const a = (degrees * Math.PI) / 180;
    return spindle(
      [
        [-0.24, 0.001],
        [-0.2, 0.055],
        [0.14, 0.055],
        [0.2, 0.001],
      ],
      10,
    ).translate(Math.cos(a) * 1.16, Math.sin(a) * 1.16, -0.42);
  });
  const nose = new SphereGeometry(0.09, 12, 8).translate(0, -0.12, 0.62);
  return {
    parts: [body, ...wings, ...tips, nose],
    props: [45, 135, 225, 315].map((degrees) => {
      const a = (degrees * Math.PI) / 180;
      return { at: [Math.cos(a) * 1.16, Math.sin(a) * 1.16, -0.18], radius: 0.28, axis: "z" as const };
    }),
  };
}

/** Six-wheeled tubular roll-cage ground vehicle with a sensor mast. */
export function groundRover(): Airframe {
  const parts: BufferGeometry[] = [];
  parts.push(
    fin(
      [
        [-1, -0.14],
        [1.02, -0.14],
        [1.14, 0.08],
        [0.78, 0.24],
        [-0.92, 0.24],
        [-1.04, 0.06],
      ],
      1.04,
    ),
  );
  for (const side of [-1, 1]) {
    for (const z of [-0.74, 0, 0.74]) {
      parts.push(new CylinderGeometry(0.3, 0.3, 0.22, 16).rotateZ(Math.PI / 2).translate(side * 0.66, -0.2, z));
      parts.push(new CylinderGeometry(0.1, 0.1, 0.26, 10).rotateZ(Math.PI / 2).translate(side * 0.66, -0.2, z));
    }
    // roll cage rails and posts
    parts.push(new BoxGeometry(0.05, 0.05, 1.2).translate(side * 0.44, 0.62, -0.12));
    for (const z of [-0.7, 0.46]) parts.push(new BoxGeometry(0.05, 0.4, 0.05).translate(side * 0.44, 0.43, z));
  }
  for (const z of [-0.72, 0.48]) parts.push(new BoxGeometry(0.93, 0.05, 0.05).translate(0, 0.62, z));
  parts.push(new CylinderGeometry(0.035, 0.035, 0.34, 8).translate(0, 0.8, -0.12));
  parts.push(new BoxGeometry(0.36, 0.16, 0.2).translate(0, 1.02, -0.12));
  parts.push(new CylinderGeometry(0.05, 0.05, 0.06, 12).rotateX(Math.PI / 2).translate(0.09, 1.02, 0.01));
  return { parts, props: [] };
}

/** Compact unmanned surface vessel. */
export function surfaceVessel(): Airframe {
  const hull = planform(
    [
      [0, 1.4],
      [0.36, 0.84],
      [0.46, 0],
      [0.44, -1.02],
      [-0.44, -1.02],
      [-0.46, 0],
      [-0.36, 0.84],
    ],
    0.3,
  );
  const deck = planform(
    [
      [0, 0.62],
      [0.24, 0.24],
      [0.24, -0.52],
      [-0.24, -0.52],
      [-0.24, 0.24],
    ],
    0.22,
  ).translate(0, 0.26, 0);
  const mast = new CylinderGeometry(0.025, 0.025, 0.5, 8).translate(0, 0.6, -0.28);
  const dome = new SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.37, 0.12);
  const radar = new BoxGeometry(0.34, 0.05, 0.08).translate(0, 0.84, -0.28);
  const keel = fin(
    [
      [-0.9, -0.15],
      [0.9, -0.15],
      [0.5, -0.3],
      [-0.8, -0.3],
    ],
    0.08,
  );
  return { parts: [hull, deck, mast, dome, radar, keel], props: [] };
}
