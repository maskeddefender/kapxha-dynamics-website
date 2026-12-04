/**
 * The many small drones: they stream out of the shoulder pods, spread into a deep cloud around
 * the formation and stay loosely linked to their neighbours.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  Vector3,
} from "three";
import { clamp, mix, TAU } from "./math";
import type { Colors } from "./palette";

/** Plan silhouettes, nose along +Z, as triangles of [x, z]. */
const SILHOUETTES: readonly (readonly (readonly [number, number])[])[] = [
  // delta
  [
    [0, 1],
    [-1, -0.7],
    [0, -0.35],
    [0, 1],
    [0, -0.35],
    [1, -0.7],
  ],
  // jet: slimmer, notched tail
  [
    [0, 1.25],
    [-0.72, -0.75],
    [-0.12, -0.5],
    [0, 1.25],
    [0.12, -0.5],
    [0.72, -0.75],
    [0, 1.25],
    [-0.12, -0.5],
    [0.12, -0.5],
  ],
  // foreplanes and wing
  [
    [0, 1.2],
    [-0.4, 0.55],
    [0.4, 0.55],
    [0, 0.3],
    [-1, -0.8],
    [0, -0.55],
    [0, 0.3],
    [0, -0.55],
    [1, -0.8],
  ],
  // crossed wings
  [
    [0, 1.1],
    [-0.08, -1],
    [0.08, -1],
    [0, 0.35],
    [-0.85, -0.05],
    [0, 0.05],
    [0, 0.35],
    [0, 0.05],
    [0.85, -0.05],
    [0, -0.3],
    [-1, -0.85],
    [0, -0.65],
    [0, -0.3],
    [0, -0.65],
    [1, -0.85],
  ],
];

function silhouette(points: readonly (readonly [number, number])[]) {
  const geometry = new BufferGeometry();
  // a slight dihedral keeps them from vanishing when seen edge-on
  geometry.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(points.flatMap(([x, z]) => [x, Math.abs(x) * 0.22, z])), 3),
  );
  return geometry;
}

export function createFlock(random: () => number, count: number) {
  const group = new Group();
  const material = new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false });

  const slots = Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399; // golden angle: even, with no visible rows
    const radius = Math.sqrt((i + 0.5) / count);
    const depth = random();
    return {
      offset: new Vector3(
        Math.cos(angle) * radius * 3.9 + 0.15 + (random() - 0.5) * 0.5,
        Math.sin(angle) * radius * 2.8 + 0.15 + (random() - 0.5) * 0.4,
        mix(-3.6, 0.5, depth),
      ),
      depth,
      delay: (i / count) * 0.55,
      phase: random() * TAU,
      size: mix(0.072, 0.14, random() * 0.5 + depth * 0.5),
      kind: i % SILHOUETTES.length,
      index: 0,
    };
  });

  const meshes = SILHOUETTES.map((points, kind) => {
    const members = slots.filter((slot) => slot.kind === kind);
    members.forEach((slot, index) => (slot.index = index));
    const mesh = new InstancedMesh(silhouette(points), material, members.length);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  });

  /** each drone's two nearest neighbours, once */
  const pairs: [number, number][] = [];
  slots.forEach((slot, i) => {
    slots
      .map((other, j) => ({ j, d: slot.offset.distanceTo(other.offset) }))
      .filter((other) => other.j !== i && other.d < 1.5)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .forEach(({ j }) => {
        if (!pairs.some(([a, b]) => (a === j && b === i) || (a === i && b === j))) pairs.push([i, j]);
      });
  });

  const positions = slots.map(() => new Vector3());
  /** how far each drone has settled into the cloud, 0–1 */
  const settled = new Float32Array(count);
  const dummy = new Object3D();
  const start = new Vector3();
  const bend = new Vector3();
  const end = new Vector3();
  const ahead = new Vector3();
  const curve = (t: number, out: Vector3) => {
    const u = 1 - t;
    return out.set(
      u * u * start.x + 2 * u * t * bend.x + t * t * end.x,
      u * u * start.y + 2 * u * t * bend.y + t * t * end.y,
      u * u * start.z + 2 * u * t * bend.z + t * t * end.z,
    );
  };

  type Frame = {
    time: number;
    launch: number;
    gather: number;
    anchor: Vector3;
    scale: number;
    target: Vector3;
    cell: (index: number, out: Vector3) => Vector3;
    /** the visitor's drag turn, radians around the cloud's own vertical axis */
    turn?: number;
  };

  function update({ time, launch, gather, anchor, scale, target, cell, turn = 0 }: Frame) {
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    group.visible = launch > 0.001 && gather < 0.999;
    if (!group.visible) {
      settled.fill(0);
      return;
    }
    slots.forEach((slot, i) => {
      const t = clamp((launch - slot.delay) / (1 - slot.delay));
      const eased = 1 - Math.pow(1 - t, 2.2);
      cell(i % 30, start);
      end.copy(slot.offset);
      end.x += Math.sin(time * 0.7 + slot.phase) * 0.12;
      end.y += Math.cos(time * 0.9 + slot.phase) * 0.1;
      end.set(end.x * cos + end.z * sin, end.y, end.z * cos - end.x * sin);
      end.multiplyScalar(scale).add(anchor);
      bend.copy(start).add(ahead.set((i % 2 ? -1 : 1) * 1.1, 2.1, 2.2).multiplyScalar(scale));
      curve(eased, dummy.position).lerp(target, gather);
      positions[i].copy(dummy.position);
      settled[i] = clamp((eased - 0.75) * 4);
      if (eased > 0.9)
        ahead.copy(dummy.position).add(bend.set(-0.62 * cos + 0.75 * sin, -0.22, 0.75 * cos + 0.62 * sin));
      else curve(Math.min(1, eased + 0.02), ahead).lerp(target, gather);
      dummy.lookAt(ahead);
      dummy.rotateZ(Math.sin(time * 1.6 + slot.phase) * 0.3);
      dummy.scale.setScalar(t <= 0 ? 0 : slot.size * scale * mix(0.45, 1, eased) * (1 - gather * 0.85));
      dummy.updateMatrix();
      meshes[slot.kind].setMatrixAt(slot.index, dummy.matrix);
    });
    for (const mesh of meshes) mesh.instanceMatrix.needsUpdate = true;
  }

  const shade = new Color();

  return {
    group,
    material,
    positions,
    settled,
    pairs,
    update,
    /** far drones are washed toward the page colour, which gives the cloud its depth */
    paint(colors: Colors) {
      for (const slot of slots) {
        shade.copy(colors.paper).lerp(colors.bone, mix(0.42, 1, slot.depth));
        meshes[slot.kind].setColorAt(slot.index, shade);
      }
      for (const mesh of meshes) if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    dispose: () => meshes.forEach((mesh) => mesh.dispose()),
  };
}

export type Flock = ReturnType<typeof createFlock>;
