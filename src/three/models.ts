/**
 * Procedural models for the hero: a quadcopter and a humanoid robot, built from
 * smooth lofted surfaces so they shade like real hardware. No model files.
 * These are generic forms, not drawings of any company product.
 */
import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** shell: painted body · gloss: glass-like panels · carbon: arms and joints · metal · accent: lights */
export type MaterialKey = "shell" | "gloss" | "carbon" | "metal" | "accent";
export type Part = { geo: BufferGeometry; mat: MaterialKey };

const TAU = Math.PI * 2;

/** One cross-section: position along the axis, half-widths, and centre offsets. */
type Ring = [at: number, rx: number, rz: number, cx?: number, cz?: number];

/**
 * Skins a series of superellipse cross-sections (stacked along +Y).
 * `n` shapes the section: 2 is an ellipse, higher is squarer.
 * Pass an `arc` to build only part of the circumference (plates, visors).
 * Angle π/2 faces +Z.
 */
function loft(rings: Ring[], { n = 2.4, seg = 40, arc }: { n?: number; seg?: number; arc?: [number, number] } = {}) {
  // ease between the given sections so silhouettes are curves, not facets
  const fine: Ring[] = [];
  const STEPS = 5;
  for (let i = 0; i < rings.length - 1; i++) {
    const p = [rings[Math.max(0, i - 1)], rings[i], rings[i + 1], rings[Math.min(rings.length - 1, i + 2)]];
    for (let s = 0; s < STEPS; s++) {
      const t = s / STEPS;
      const spline = (k: number) => {
        const [a, b, c, d] = p.map((r) => r[k] ?? 0);
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      };
      fine.push([p[1][0] + (p[2][0] - p[1][0]) * t, Math.max(0, spline(1)), Math.max(0, spline(2)), spline(3), spline(4)]);
    }
  }
  fine.push(rings[rings.length - 1]);

  const closed = !arc;
  const [from, to] = arc ?? [0, TAU];
  const cols = closed ? seg : seg + 1;
  const pos: number[] = [];
  const idx: number[] = [];
  const pow = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
  const point = ([at, rx, rz, cx = 0, cz = 0]: Ring, j: number) => {
    const a = from + ((to - from) * j) / seg;
    return [cx + pow(Math.cos(a)) * rx, at, cz + pow(Math.sin(a)) * rz];
  };
  for (const r of fine) for (let j = 0; j < cols; j++) pos.push(...point(r, j));
  for (let i = 0; i < fine.length - 1; i++) {
    for (let j = 0; j < seg; j++) {
      const a = i * cols + j;
      const b = a + cols;
      const c = i * cols + ((j + 1) % cols);
      const d = c + cols;
      idx.push(a, b, c, b, d, c);
    }
  }
  if (closed) {
    for (const [r, flip] of [[fine[0], false], [fine[fine.length - 1], true]] as const) {
      const base = pos.length / 3;
      pos.push(r[3] ?? 0, r[0], r[4] ?? 0);
      for (let j = 0; j < seg; j++) pos.push(...point(r, j));
      for (let j = 0; j < seg; j++) {
        const u = base + 1 + j;
        const v = base + 1 + ((j + 1) % seg);
        idx.push(base, flip ? v : u, flip ? u : v);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const tube = (points: [number, number, number][], radius: number, segments = 28) =>
  new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), segments, radius, 10);

const sphere = (r: number, x: number, y: number, z: number) => new SphereGeometry(r, 24, 18).translate(x, y, z);

/** Cylinder lying along X (for joints). */
const axle = (r: number, len: number, x: number, y: number, z = 0) =>
  new CylinderGeometry(r, r, len, 28).rotateZ(Math.PI / 2).translate(x, y, z);

const ringY = (r: number, t: number, x: number, y: number, z: number) =>
  new TorusGeometry(r, t, 10, 48).rotateX(Math.PI / 2).translate(x, y, z);

/** Merge parts that share a material, so each model costs only a few draw calls. */
export function mergeByMaterial(parts: Part[]): Part[] {
  const groups = new Map<MaterialKey, BufferGeometry[]>();
  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    g.deleteAttribute("uv");
    (groups.get(p.mat) ?? groups.set(p.mat, []).get(p.mat)!).push(g);
    p.geo.dispose();
  }
  return [...groups].map(([mat, list]) => {
    const geo = mergeGeometries(list);
    list.forEach((g) => g.dispose());
    return { mat, geo };
  });
}

/* ---------------------------------------------------------------- quadcopter */

export const ROTOR_RADIUS = 0.66;

export function droneModel() {
  const parts: Part[] = [];
  const add = (mat: MaterialKey, geo: BufferGeometry) => parts.push({ mat, geo });
  // sections along Y, then laid along Z (the nose points to +Z)
  const along = (rings: Ring[], n: number) => loft(rings, { n }).rotateX(Math.PI / 2);

  add(
    "shell",
    along(
      [
        [-0.66, 0.03, 0.02],
        [-0.57, 0.2, 0.085],
        [-0.34, 0.31, 0.14],
        [0, 0.345, 0.158],
        [0.28, 0.31, 0.14],
        [0.5, 0.21, 0.1],
        [0.63, 0.1, 0.055],
        [0.665, 0.012, 0.01],
      ],
      3,
    ),
  );
  // canopy (cz is negative because the loft is rotated: -z becomes up)
  add(
    "gloss",
    along(
      [
        [-0.44, 0.02, 0.01, 0, -0.1],
        [-0.3, 0.18, 0.065, 0, -0.12],
        [0, 0.235, 0.095, 0, -0.125],
        [0.26, 0.18, 0.075, 0, -0.115],
        [0.44, 0.015, 0.01, 0, -0.085],
      ],
      2.4,
    ),
  );
  add("carbon", along([[-0.4, 0.06, 0.02, 0, 0.14], [0, 0.22, 0.07, 0, 0.13], [0.34, 0.08, 0.025, 0, 0.12]], 3));
  for (const s of [-1, 1]) add("accent", tube([[s * 0.322, 0.012, -0.3], [s * 0.352, 0.012, 0], [s * 0.318, 0.012, 0.3]], 0.011, 20));

  const motors: [number, number][] = [];
  const bell = new LatheGeometry(
    [
      [0, -0.12], [0.09, -0.12], [0.135, -0.1], [0.15, -0.06], [0.152, 0.045], [0.14, 0.085], [0.11, 0.11], [0.05, 0.125], [0, 0.128],
    ].map(([r, y]) => new Vector2(r, y)),
    32,
  );
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const x = Math.cos(a) * 1.28;
    const z = Math.sin(a) * 1.28;
    motors.push([x, z]);
    add(
      "carbon",
      loft([[0.16, 0.075, 0.095], [0.45, 0.042, 0.072], [0.85, 0.036, 0.056], [1.18, 0.045, 0.062]], { n: 2.6, seg: 20 })
        .rotateZ(-Math.PI / 2)
        .rotateY(-a)
        .translate(0, 0.015, 0),
    );
    add("metal", bell.clone().translate(x, 0.025, z));
    add("accent", ringY(0.154, 0.007, x, -0.035, z));
    add("metal", new CylinderGeometry(0.02, 0.028, 0.09, 12).translate(x, 0.19, z));
    add("gloss", sphere(0.032, x, 0.238, z));
    // blade roots (the sweeping blades themselves are drawn as a motion-blur disc)
    add("carbon", loft([[-0.19, 0.006, 0.012], [-0.08, 0.008, 0.03], [0, 0.01, 0.026], [0.08, 0.008, 0.03], [0.19, 0.006, 0.012]], { seg: 12 }).rotateZ(Math.PI / 2).rotateY(i).translate(x, 0.215, z));
    if (z > 0) add("accent", sphere(0.028, x, -0.115, z));
  }
  bell.dispose();

  for (const s of [-1, 1]) {
    add("carbon", tube([[s * 0.44, -0.44, -0.6], [s * 0.45, -0.52, -0.46], [s * 0.45, -0.535, 0], [s * 0.45, -0.52, 0.46], [s * 0.44, -0.44, 0.6]], 0.024, 40));
    for (const z of [-0.22, 0.24]) add("carbon", tube([[s * 0.2, -0.1, z * 0.8], [s * 0.36, -0.3, z], [s * 0.45, -0.52, z * 1.1]], 0.02, 16));
    add("carbon", tube([[s * 0.13, 0.08, -0.52], [s * 0.18, 0.22, -0.63], [s * 0.23, 0.36, -0.7]], 0.011, 14));
    add("accent", sphere(0.019, s * 0.232, 0.365, -0.703));
  }

  // gimbal camera under the nose
  add("carbon", new CylinderGeometry(0.035, 0.05, 0.1, 14).translate(0, -0.16, 0.34));
  add("shell", sphere(0.135, 0, -0.27, 0.36));
  add("metal", new TorusGeometry(0.142, 0.011, 10, 44).rotateY(Math.PI / 2).translate(0, -0.27, 0.36));
  add("metal", new CylinderGeometry(0.083, 0.083, 0.06, 32).rotateX(Math.PI / 2).translate(0, -0.27, 0.48));
  add("gloss", new SphereGeometry(0.064, 24, 12, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.55).translate(0, -0.27, 0.505));
  add("accent", new TorusGeometry(0.067, 0.005, 8, 36).translate(0, -0.27, 0.514));

  return { parts: mergeByMaterial(parts), motors };
}

/* ---------------------------------------------------------------- humanoid */

const FRONT: [number, number] = [Math.PI * 0.14, Math.PI * 0.86];

/** About 5.1 units tall, centred on the origin, facing +Z. */
export function robotModel(): Part[] {
  const parts: Part[] = [];
  const add = (mat: MaterialKey, geo: BufferGeometry) => parts.push({ mat, geo });

  /* head */
  const head: Ring[] = [
    [1.93, 0.07, 0.09, 0, 0.05],
    [1.99, 0.17, 0.2, 0, 0.035],
    [2.13, 0.225, 0.255, 0, 0.015],
    [2.31, 0.24, 0.27, 0, 0],
    [2.45, 0.2, 0.23, 0, -0.015],
    [2.535, 0.11, 0.13, 0, -0.025],
    [2.56, 0.01, 0.012, 0, -0.025],
  ];
  add("shell", loft(head));
  add("gloss", loft(
    [[2.07, 0.226, 0.257, 0, 0.022], [2.13, 0.236, 0.272, 0, 0.018], [2.24, 0.248, 0.284, 0, 0.008], [2.31, 0.25, 0.283, 0, 0.002]],
    { arc: [Math.PI * 0.1, Math.PI * 0.9] },
  ));
  add("accent", loft([[2.19, 0.249, 0.285, 0, 0.012], [2.212, 0.251, 0.287, 0, 0.01]], { arc: [Math.PI * 0.2, Math.PI * 0.8] }));
  for (const k of [-1, 1]) {
    add("metal", axle(0.075, 0.05, k * 0.245, 2.19));
    add("accent", new TorusGeometry(0.047, 0.006, 8, 30).rotateY(Math.PI / 2).translate(k * 0.273, 2.19, 0));
  }
  /* neck */
  add("carbon", new CylinderGeometry(0.085, 0.11, 0.28, 24).translate(0, 1.83, -0.01));
  for (const y of [1.77, 1.84, 1.91]) add("metal", ringY(0.103, 0.009, 0, y, -0.01));
  for (const k of [-1, 1]) add("metal", tube([[k * 0.06, 1.95, -0.07], [k * 0.12, 1.82, -0.04], [k * 0.19, 1.7, -0.06]], 0.019, 14));

  /* chest */
  add("shell", loft(
    [
      [0.99, 0.25, 0.17],
      [1.08, 0.31, 0.215, 0, 0.005],
      [1.26, 0.43, 0.262, 0, 0.015],
      [1.46, 0.54, 0.27, 0, 0.005],
      [1.6, 0.53, 0.225, 0, -0.02],
      [1.69, 0.34, 0.165, 0, -0.03],
      [1.725, 0.1, 0.09, 0, -0.03],
    ],
    { n: 3.1, seg: 56 },
  ));
  add("gloss", loft(
    [[1.2, 0.36, 0.262, 0, 0.02], [1.3, 0.455, 0.285, 0, 0.02], [1.47, 0.52, 0.288, 0, 0.012], [1.57, 0.46, 0.255, 0, -0.005]],
    { n: 3.1, arc: FRONT },
  ));
  add("metal", new TorusGeometry(0.105, 0.018, 12, 48).translate(0, 1.37, 0.306));
  add("accent", new TorusGeometry(0.066, 0.012, 10, 40).translate(0, 1.37, 0.312));
  add("accent", sphere(0.026, 0, 1.37, 0.307));
  for (const k of [-1, 1]) add("accent", tube([[k * 0.14, 1.15, 0.252], [k * 0.22, 1.19, 0.262], [k * 0.31, 1.28, 0.258]], 0.0065, 14));

  /* abdomen and pelvis */
  add("carbon", new CylinderGeometry(0.17, 0.15, 0.5, 28).scale(1.15, 1, 0.85).translate(0, 0.78, -0.01));
  for (const [y, w] of [[0.65, 0.215], [0.78, 0.23], [0.91, 0.25]]) {
    add("shell", loft([[y - 0.045, w - 0.025, 0.14], [y - 0.02, w, 0.17], [y + 0.025, w, 0.175], [y + 0.048, w - 0.03, 0.145]], { n: 3.2 }));
  }
  add("shell", loft(
    [[0.12, 0.12, 0.11], [0.19, 0.25, 0.17], [0.34, 0.34, 0.2], [0.47, 0.31, 0.19], [0.55, 0.22, 0.15], [0.575, 0.1, 0.08]],
    { n: 3 },
  ));
  add("gloss", loft([[0.17, 0.2, 0.18], [0.27, 0.19, 0.21], [0.44, 0.24, 0.212]], { n: 3, arc: [Math.PI * 0.25, Math.PI * 0.75] }));
  add("accent", tube([[-0.19, 0.49, 0.17], [0, 0.465, 0.198], [0.19, 0.49, 0.17]], 0.0065, 20));

  for (const k of [-1, 1]) {
    /* shoulder, arm, hand */
    add("carbon", sphere(0.15, k * 0.62, 1.47, -0.01));
    add("shell", loft(
      [
        [1.24, 0.07, 0.09, k * 0.8],
        [1.32, 0.15, 0.18, k * 0.775],
        [1.47, 0.19, 0.215, k * 0.735],
        [1.6, 0.14, 0.175, k * 0.69],
        [1.655, 0.03, 0.05, k * 0.66],
      ],
      { n: 2.7 },
    ));
    add("accent", tube([[k * 0.908, 1.38, 0.09], [k * 0.93, 1.47, 0.07], [k * 0.89, 1.545, 0.075]], 0.007, 12));
    add("shell", loft(
      [[0.64, 0.07, 0.075, k * 0.915], [0.72, 0.092, 0.1, k * 0.9], [0.98, 0.122, 0.13, k * 0.85], [1.18, 0.11, 0.118, k * 0.81], [1.27, 0.065, 0.072, k * 0.79]],
      { n: 2.7 },
    ));
    add("carbon", axle(0.082, 0.19, k * 0.93, 0.555));
    for (const s of [-1, 1]) add("metal", axle(0.05, 0.025, k * 0.93 + s * 0.105, 0.555));
    add("shell", loft(
      [[-0.2, 0.055, 0.052, k * 1.045, 0.05], [-0.1, 0.078, 0.07, k * 1.03, 0.04], [0.16, 0.125, 0.118, k * 0.99, 0.02], [0.37, 0.112, 0.11, k * 0.955], [0.48, 0.06, 0.065, k * 0.935]],
      { n: 3 },
    ));
    add("accent", tube([[k * 1.045, 0.3, 0.125], [k * 1.065, 0.1, 0.13], [k * 1.075, -0.06, 0.108]], 0.0065, 16));
    add("metal", new CylinderGeometry(0.048, 0.048, 0.08, 20).translate(k * 1.05, -0.245, 0.053));
    add("carbon", loft([[-0.47, 0.062, 0.03, k * 1.065, 0.065], [-0.38, 0.078, 0.042, k * 1.062, 0.062], [-0.28, 0.058, 0.036, k * 1.052, 0.055]], { n: 3.4, seg: 24 }));
    for (let f = 0; f < 4; f++) {
      const x = k * 1.065 + (f - 1.5) * 0.034;
      const long = f === 0 || f === 3 ? 0.13 : 0.165;
      add("carbon", tube([[x, -0.46, 0.066], [x, -0.46 - long * 0.55, 0.078], [x, -0.46 - long, 0.11]], 0.0145, 10));
      add("metal", sphere(0.017, x, -0.465, 0.066));
    }
    add("carbon", tube([[k * 1.01, -0.33, 0.075], [k * 0.958, -0.42, 0.11], [k * 0.952, -0.5, 0.135]], 0.019, 10));

    /* hip, leg, foot */
    add("carbon", sphere(0.155, k * 0.255, 0.1, 0));
    add("metal", axle(0.07, 0.06, k * 0.4, 0.1));
    add("shell", loft(
      [
        [-1.07, 0.1, 0.11, k * 0.325, 0.005],
        [-0.96, 0.13, 0.145, k * 0.322, 0.012],
        [-0.55, 0.188, 0.205, k * 0.3, 0.012],
        [-0.2, 0.19, 0.2, k * 0.282],
        [-0.03, 0.13, 0.14, k * 0.268],
      ],
      { n: 2.8 },
    ));
    add("gloss", loft(
      [[-0.9, 0.145, 0.165, k * 0.321, 0.014], [-0.55, 0.196, 0.222, k * 0.3, 0.014], [-0.24, 0.19, 0.212, k * 0.284, 0.006]],
      { n: 2.8, arc: [Math.PI * 0.26, Math.PI * 0.74] },
    ));
    add("carbon", axle(0.105, 0.24, k * 0.332, -1.19));
    for (const s of [-1, 1]) add("metal", axle(0.062, 0.028, k * 0.332 + s * 0.132, -1.19));
    add("shell", loft([[-1.31, 0.055, 0.03, k * 0.332, 0.13], [-1.2, 0.085, 0.06, k * 0.332, 0.14], [-1.08, 0.05, 0.028, k * 0.332, 0.12]], { n: 2.6, seg: 28 }));
    add("shell", loft(
      [
        [-2.27, 0.07, 0.078, k * 0.372, 0],
        [-2.15, 0.086, 0.095, k * 0.368, -0.008],
        [-1.68, 0.143, 0.168, k * 0.35, -0.025],
        [-1.45, 0.14, 0.155, k * 0.34, -0.008],
        [-1.31, 0.082, 0.09, k * 0.334, 0],
      ],
      { n: 2.8 },
    ));
    add("accent", tube([[k * 0.345, -1.42, 0.15], [k * 0.355, -1.72, 0.146], [k * 0.37, -2.05, 0.098]], 0.0065, 18));
    add("carbon", axle(0.062, 0.17, k * 0.375, -2.31));
    add("shell", loft(
      [
        [-2.545, 0.135, 0.285, k * 0.385, 0.11],
        [-2.49, 0.15, 0.295, k * 0.385, 0.108],
        [-2.41, 0.12, 0.23, k * 0.382, 0.08],
        [-2.34, 0.075, 0.11, k * 0.377, 0.015],
      ],
      { n: 3.2 },
    ));
    add("gloss", loft([[-2.55, 0.142, 0.295, k * 0.385, 0.11], [-2.52, 0.152, 0.303, k * 0.385, 0.11]], { n: 3.2 }));
  }
  return mergeByMaterial(parts);
}

/* ---------------------------------------------------------------- sampling */

/** Area-weighted random points over a set of parts. Lights are sampled more densely and flagged. */
export function sampleSurface(parts: Part[], count: number, random: () => number) {
  type Tri = { a: Vector3; b: Vector3; c: Vector3; sum: number; accent: boolean };
  const tris: Tri[] = [];
  let sum = 0;
  for (const { geo, mat } of parts) {
    const p = geo.getAttribute("position");
    for (let i = 0; i < p.count; i += 3) {
      const a = new Vector3().fromBufferAttribute(p, i);
      const b = new Vector3().fromBufferAttribute(p, i + 1);
      const c = new Vector3().fromBufferAttribute(p, i + 2);
      const area = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).length() / 2;
      sum += area * (mat === "accent" ? 5 : 1);
      tris.push({ a, b, c, sum, accent: mat === "accent" });
    }
  }
  const pos = new Float32Array(count * 3);
  const tone = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = random() * sum;
    let lo = 0;
    let hi = tris.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tris[mid].sum < r) lo = mid + 1;
      else hi = mid;
    }
    const t = tris[lo];
    let u = random();
    let v = random();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    pos[i * 3] = t.a.x + (t.b.x - t.a.x) * u + (t.c.x - t.a.x) * v;
    pos[i * 3 + 1] = t.a.y + (t.b.y - t.a.y) * u + (t.c.y - t.a.y) * v;
    pos[i * 3 + 2] = t.a.z + (t.b.z - t.a.z) * u + (t.c.z - t.a.z) * v;
    tone[i] = t.accent || random() < 0.06 ? 1 : 0;
  }
  return { pos, tone };
}
