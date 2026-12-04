/** Primitive builders shared by the procedural platforms. Models face +Z, with Y up. */
import { ExtrudeGeometry, LatheGeometry, Shape, Vector2 } from "three";

type Outline = readonly (readonly [number, number])[];

/** A flat outline in (x, y) extruded to `thickness`, centred on its own plane. */
export function slab(points: Outline, thickness: number) {
  const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
  const geometry = new ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  return geometry.translate(0, 0, -thickness / 2);
}

/** Lay a plan-view outline (x across, y forward) flat in the XZ plane. */
export const planform = (points: Outline, thickness: number) => slab(points, thickness).rotateX(Math.PI / 2);

/** A side-view outline (x forward, y up) standing in the ZY plane. */
export const fin = (points: Outline, thickness: number) => slab(points, thickness).rotateY(-Math.PI / 2);

/** A body of revolution along Z from [z, radius] stations. */
export const spindle = (stations: Outline, segments = 14) =>
  new LatheGeometry(
    stations.map(([z, r]) => new Vector2(r, z)),
    segments,
  ).rotateX(Math.PI / 2);

/** The right half of a symmetric plan outline, completed with its reflection. */
export function mirrored(half: Outline): [number, number][] {
  const left: [number, number][] = [];
  for (const [x, y] of half) if (x !== 0) left.unshift([-x, y]);
  return [...half.map(([x, y]): [number, number] => [x, y]), ...left];
}

/** Surface linework in plan view at height `y`: polylines of (x across, z forward), drawn on both sides. */
export function surfaceLines(y: number, lines: readonly Outline[], out: number[] = []) {
  for (const line of lines) {
    for (const side of [1, -1]) {
      for (let i = 0; i < line.length - 1; i++) {
        out.push(side * line[i][0], y, line[i][1], side * line[i + 1][0], y, line[i + 1][1]);
      }
    }
  }
  return out;
}

/** A ring around the fuselage at station `z`. */
export function bodyRing(z: number, radius: number, out: number[], sides = 16) {
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const b = ((i + 1) / sides) * Math.PI * 2;
    out.push(Math.cos(a) * radius, Math.sin(a) * radius, z, Math.cos(b) * radius, Math.sin(b) * radius, z);
  }
  return out;
}
