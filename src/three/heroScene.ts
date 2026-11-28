/**
 * Home hero 3D scene (loaded on demand, never in the main bundle).
 *
 * One scroll value drives three states:
 *   0.0  a swarm of four quadcopters flying in formation over a wave field
 *   0.4  the swarm opens into a linked mesh
 *   1.0  the aircraft dissolve into points that assemble a humanoid
 * Everything is generated in code — no model or texture files — and the colours
 * follow the active theme: ink line-art on paper, or green wireframe on black.
 */
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  EdgesGeometry,
  Euler,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NormalBlending,
  Object3D,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";

export type HeroScene = {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  refreshTheme(immediate: boolean): void;
  /** Pixel heights of the copy under the first and last chapters (used on portrait screens). */
  setCopyHeights(swarm: number, figure: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

const DRONES = 4;
const TAU = Math.PI * 2;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Small deterministic PRNG so the point cloud is identical on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/* ---------------------------------------------------------------- theme */

type Palette = { ink: Color; bone: Color; accent: Color; fill: Color; dark: boolean };

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const color = (name: string, fallback: string) => {
    const v = css.getPropertyValue(name).trim() || fallback;
    return new Color(`rgb(${v.split(/\s+/).join(",")})`);
  };
  return {
    ink: color("--rgb-ink", "244 243 238"),
    bone: color("--rgb-bone", "12 14 16"),
    accent: color("--rgb-accent", "11 107 50"),
    fill: color("--rgb-fill", "230 227 218"),
    dark: document.documentElement.dataset.theme === "dark",
  };
}

/* ---------------------------------------------------------------- drone */

type Part = { geo: BufferGeometry; matrix: Matrix4; edges: BufferGeometry };

const place = (x: number, y: number, z: number, ry = 0, rx = 0, sz = 1) =>
  new Matrix4().compose(
    new Vector3(x, y, z),
    new Quaternion().setFromEuler(new Euler(rx, ry, 0)),
    new Vector3(1, 1, sz),
  );

function droneParts(): { parts: Part[]; motors: [number, number][] } {
  const parts: Part[] = [];
  const add = (geo: BufferGeometry, matrix: Matrix4, angle = 20) =>
    parts.push({ geo, matrix, edges: new EdgesGeometry(geo, angle) });

  add(new CylinderGeometry(0.5, 0.42, 0.22, 8), place(0, 0, 0, Math.PI / 8, 0, 0.82));
  add(new CylinderGeometry(0.2, 0.36, 0.15, 8), place(0, 0.18, -0.02, Math.PI / 8, 0, 0.85));
  add(new BoxGeometry(0.48, 0.09, 0.34), place(0, -0.15, -0.04));
  add(new IcosahedronGeometry(0.15, 1), place(0, -0.28, 0.3), 1);
  add(new CylinderGeometry(0.065, 0.065, 0.09, 12), place(0, -0.28, 0.45, 0, Math.PI / 2), 30);

  const motors: [number, number][] = [];
  const arm = new BoxGeometry(1.02, 0.065, 0.1);
  const motor = new CylinderGeometry(0.12, 0.15, 0.22, 10);
  const hub = new CylinderGeometry(0.035, 0.035, 0.1, 6);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const x = Math.cos(a) * 1.28;
    const z = Math.sin(a) * 1.28;
    motors.push([x, z]);
    add(arm, place(x * 0.6, 0.01, z * 0.6, -a));
    add(motor, place(x, 0.02, z), 30);
    add(hub, place(x, 0.17, z), 30);
  }
  const skid = new BoxGeometry(0.05, 0.05, 0.95);
  const strut = new BoxGeometry(0.04, 0.34, 0.04);
  for (const s of [-1, 1]) {
    add(skid, place(s * 0.42, -0.5, 0));
    for (const z of [-0.2, 0.2]) add(strut, place(s * 0.38, -0.33, z));
  }
  return { parts, motors };
}

function circleSegments(r: number, n = 48) {
  const v: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const b = ((i + 1) / n) * TAU;
    v.push(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(b) * r, 0, Math.sin(b) * r);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
  return g;
}

/** Area-weighted random points over the surface of all drone parts. */
function sampleDrone(parts: Part[], count: number, random: () => number) {
  const tris: { a: Vector3; b: Vector3; c: Vector3; area: number }[] = [];
  let total = 0;
  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    g.applyMatrix4(p.matrix);
    const pos = g.getAttribute("position");
    for (let i = 0; i < pos.count; i += 3) {
      const a = new Vector3().fromBufferAttribute(pos, i);
      const b = new Vector3().fromBufferAttribute(pos, i + 1);
      const c = new Vector3().fromBufferAttribute(pos, i + 2);
      const area = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).length() / 2;
      tris.push({ a, b, c, area });
      total += area;
    }
    g.dispose();
  }
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    let r = random() * total;
    let k = 0;
    while (k < tris.length - 1 && r > tris[k].area) r -= tris[k++].area;
    const t = tris[k];
    let u = random();
    let v = random();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    out[i * 3] = t.a.x + (t.b.x - t.a.x) * u + (t.c.x - t.a.x) * v;
    out[i * 3 + 1] = t.a.y + (t.b.y - t.a.y) * u + (t.c.y - t.a.y) * v;
    out[i * 3 + 2] = t.a.z + (t.b.z - t.a.z) * u + (t.c.z - t.a.z) * v;
  }
  return out;
}

/* ---------------------------------------------------------------- humanoid */

/** A limb or body segment: elliptical cross-section swept from `a` to `b`. */
type Seg = { a: [number, number, number]; b: [number, number, number]; r0: [number, number]; r1: [number, number]; round?: boolean; joint?: boolean };

const ball = (x: number, y: number, z: number, rx: number, ry: number, rz: number, joint = false): Seg => ({
  a: [x, y - ry, z],
  b: [x, y + ry, z],
  r0: [rx, rz],
  r1: [rx, rz],
  round: true,
  joint,
});
const tube = (a: Seg["a"], b: Seg["b"], r0: [number, number], r1: [number, number]): Seg => ({ a, b, r0, r1 });

function figureSegments(): Seg[] {
  const s: Seg[] = [
    ball(0, 2.16, 0, 0.29, 0.37, 0.31),
    tube([0, 1.66, 0], [0, 1.82, 0], [0.12, 0.12], [0.11, 0.11]),
    tube([0, 0.86, 0], [0, 1.6, 0], [0.33, 0.22], [0.6, 0.27]),
    tube([0, 0.38, 0], [0, 0.82, 0], [0.27, 0.18], [0.31, 0.2]),
    tube([0, -0.02, 0], [0, 0.34, 0], [0.3, 0.2], [0.37, 0.23]),
  ];
  for (const k of [-1, 1]) {
    s.push(
      ball(0.71 * k, 1.43, 0, 0.18, 0.18, 0.18, true),
      tube([0.76 * k, 1.3, 0], [0.9 * k, 0.58, 0], [0.135, 0.135], [0.1, 0.1]),
      ball(0.91 * k, 0.48, 0, 0.11, 0.11, 0.11, true),
      tube([0.92 * k, 0.4, 0], [1.03 * k, -0.28, 0.06], [0.115, 0.115], [0.07, 0.07]),
      ball(1.05 * k, -0.47, 0.07, 0.09, 0.17, 0.065),
      ball(0.24 * k, -0.04, 0, 0.17, 0.17, 0.17, true),
      tube([0.27 * k, -0.16, 0], [0.33 * k, -1.14, 0], [0.19, 0.19], [0.12, 0.12]),
      ball(0.33 * k, -1.24, 0, 0.125, 0.125, 0.125, true),
      tube([0.33 * k, -1.34, 0], [0.37 * k, -2.28, 0], [0.135, 0.135], [0.075, 0.075]),
      ball(0.38 * k, -2.43, 0.12, 0.13, 0.085, 0.28),
    );
  }
  return s;
}

function segmentPoint(s: Seg, u: number, theta: number, out: Vector3) {
  const a = new Vector3(...s.a);
  const b = new Vector3(...s.b);
  const dir = b.clone().sub(a).normalize();
  const side = new Vector3(0, 0, 1).cross(dir).normalize();
  if (side.lengthSq() < 0.5) side.set(1, 0, 0);
  side.multiplyScalar(side.x < 0 ? -1 : 1);
  const front = dir.clone().cross(side).normalize();
  front.multiplyScalar(front.z < 0 ? -1 : 1);
  // ellipsoid profile for the rounded parts (never fully closed, so rings stay visible)
  const e = 2 * Math.min(0.97, Math.max(0.03, u)) - 1;
  const bulge = s.round ? Math.sqrt(1 - e * e) : 1;
  const rx = mix(s.r0[0], s.r1[0], u) * bulge;
  const rz = mix(s.r0[1], s.r1[1], u) * bulge;
  return out
    .copy(a)
    .lerp(b, u)
    .addScaledVector(side, Math.cos(theta) * rx)
    .addScaledVector(front, Math.sin(theta) * rz);
}

function sampleFigure(segs: Seg[], count: number, random: () => number) {
  const weights = segs.map(
    (s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]) * (s.r0[0] + s.r0[1] + s.r1[0] + s.r1[1]),
  );
  const total = weights.reduce((x, y) => x + y, 0);
  const pos = new Float32Array(count * 3);
  const tone = new Float32Array(count);
  const p = new Vector3();
  for (let i = 0; i < count; i++) {
    let r = random() * total;
    let k = 0;
    while (k < segs.length - 1 && r > weights[k]) r -= weights[k++];
    const s = segs[k];
    // bias points onto contour rings for a scanned, drafted look
    const u = random() < 0.55 ? Math.round(random() * 7) / 7 : random();
    segmentPoint(s, u, random() * TAU, p);
    pos.set([p.x, p.y, p.z], i * 3);
    tone[i] = (s.joint && random() < 0.7) || random() < 0.08 ? 1 : 0;
  }
  // visor and core light, in accent
  for (let i = 0; i < Math.floor(count * 0.035); i++) {
    const j = Math.floor(random() * count);
    if (i % 2) {
      const a = mix(0.18, 0.82, random()) * Math.PI;
      pos.set([Math.cos(a) * 0.28, 2.2 + random() * 0.04, Math.sin(a) * 0.32], j * 3);
    } else {
      const a = random() * TAU;
      const rr = 0.13 + random() * 0.02;
      pos.set([Math.cos(a) * rr, 1.24 + Math.sin(a) * rr, 0.28], j * 3);
    }
    tone[j] = 1;
  }
  return { pos, tone };
}

function figureLines(segs: Seg[]) {
  const v: number[] = [];
  const p = new Vector3();
  const push = () => v.push(p.x, p.y, p.z);
  for (const s of segs) {
    const rings = s.round ? 4 : 3;
    for (let r = 0; r <= rings; r++) {
      const u = s.round ? (r + 0.5) / (rings + 1) : r / rings;
      for (let i = 0; i < 28; i++) {
        segmentPoint(s, u, (i / 28) * TAU, p);
        push();
        segmentPoint(s, u, ((i + 1) / 28) * TAU, p);
        push();
      }
    }
    for (let q = 0; q < 4; q++) {
      const theta = (q / 4) * TAU;
      const steps = s.round ? 10 : 1;
      for (let i = 0; i < steps; i++) {
        segmentPoint(s, i / steps, theta, p);
        push();
        segmentPoint(s, (i + 1) / steps, theta, p);
        push();
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(v), 3));
  return g;
}

/* ---------------------------------------------------------------- scene */

export function createHeroScene(canvas: HTMLCanvasElement, opts: { force: boolean }): HeroScene | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
      // software-rendered WebGL is too slow to animate: fall back to the still image
      failIfMajorPerformanceCaveat: !opts.force,
    });
  } catch {
    return null;
  }

  const narrow = canvas.clientWidth < 700;
  const random = rng(20240501);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 120);
  const fog = new Fog(0xffffff, 12, 38);
  scene.fog = fog;

  const hemi = new HemisphereLight(0xffffff, 0x445048, 2.1);
  const key = new DirectionalLight(0xffffff, 1.4);
  key.position.set(4, 7, 6);
  const rim = new DirectionalLight(0xffffff, 1.6);
  rim.position.set(-6, 1, -4);
  scene.add(hemi, key, rim);

  /* ---- materials (recoloured per theme) */
  const fillMat = new MeshLambertMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const edgeMat = new LineBasicMaterial({ transparent: true });
  const ringMat = new LineBasicMaterial({ transparent: true });
  const discMat = new MeshBasicMaterial({ transparent: true, side: DoubleSide, depthWrite: false });
  const bladeMat = new MeshBasicMaterial({ transparent: true });
  const ledMat = new MeshBasicMaterial({ transparent: true });

  /* ---- swarm */
  const { parts, motors } = droneParts();
  const ringGeo = circleSegments(0.62);
  const discGeo = new CircleGeometry(0.62, 40).rotateX(-Math.PI / 2);
  const bladeGeo = new BoxGeometry(1.16, 0.012, 0.075);
  const ledGeo = new SphereGeometry(0.038, 10, 10);
  const swarm = new Group();
  scene.add(swarm);
  const blades: Object3D[] = [];
  const drones = Array.from({ length: DRONES }, () => {
    const d = new Group();
    for (const p of parts) {
      const mesh = new Mesh(p.geo, fillMat);
      const line = new LineSegments(p.edges, edgeMat);
      for (const o of [mesh, line]) {
        o.matrixAutoUpdate = false;
        o.matrix.copy(p.matrix);
        d.add(o);
      }
    }
    motors.forEach(([x, z], i) => {
      const ring = new LineSegments(ringGeo, ringMat);
      const disc = new Mesh(discGeo, discMat);
      ring.position.set(x, 0.2, z);
      disc.position.set(x, 0.2, z);
      const rotor = new Group();
      rotor.position.set(x, 0.215, z);
      const blade = new Mesh(bladeGeo, bladeMat);
      rotor.add(blade);
      rotor.userData.dir = i % 2 ? 1 : -1;
      blades.push(rotor);
      d.add(ring, disc, rotor);
    });
    for (const x of [-0.17, 0.17]) {
      const led = new Mesh(ledGeo, ledMat);
      led.position.set(x, 0.0, 0.43);
      d.add(led);
    }
    swarm.add(d);
    return d;
  });

  // formations: A = flying wedge, B = open mesh
  const A = [
    [0.05, -0.55, 1.5],
    [-2.55, 0.35, -0.5],
    [2.45, 0.2, -1.0],
    [0.2, 1.4, -2.8],
  ];
  const B = [
    [-0.1, -1.45, 0.6],
    [-2.5, 0.1, -0.3],
    [2.5, 0.2, -0.3],
    [0.1, 1.55, -0.6],
  ];
  let spreadX = 1;
  let spreadY = 1;

  /* ---- mesh links between aircraft, with travelling pulses */
  const pairs: [number, number][] = [];
  for (let i = 0; i < DRONES; i++) for (let j = i + 1; j < DRONES; j++) pairs.push([i, j]);
  const linkGeo = new BufferGeometry();
  linkGeo.setAttribute("position", new BufferAttribute(new Float32Array(pairs.length * 6), 3).setUsage(DynamicDrawUsage));
  const linkMat = new LineBasicMaterial({ transparent: true, depthWrite: false });
  const links = new LineSegments(linkGeo, linkMat);
  links.frustumCulled = false;
  const pulseGeo = new BufferGeometry();
  pulseGeo.setAttribute("position", new BufferAttribute(new Float32Array(pairs.length * 3), 3).setUsage(DynamicDrawUsage));
  const pulseMat = new PointsMaterial({ size: 5, sizeAttenuation: false, transparent: true, depthWrite: false });
  const pulses = new Points(pulseGeo, pulseMat);
  pulses.frustumCulled = false;
  scene.add(links, pulses);

  /* ---- terrain wave field */
  const COLS = narrow ? 56 : 84;
  const ROWS = narrow ? 28 : 36;
  const segIdx: number[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS - 1; c++) segIdx.push(r * COLS + c, r * COLS + c + 1);
  for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS; c += 2) segIdx.push(r * COLS + c, (r + 1) * COLS + c);
  const grid = new Float32Array(COLS * ROWS * 3);
  const heat = new Float32Array(COLS * ROWS);
  const terrainGeo = new BufferGeometry();
  const tPos = new BufferAttribute(new Float32Array(segIdx.length * 3), 3).setUsage(DynamicDrawUsage);
  const tCol = new BufferAttribute(new Float32Array(segIdx.length * 3), 3).setUsage(DynamicDrawUsage);
  terrainGeo.setAttribute("position", tPos);
  terrainGeo.setAttribute("color", tCol);
  const terrainMat = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const terrain = new LineSegments(terrainGeo, terrainMat);
  terrain.frustumCulled = false;
  scene.add(terrain);

  /* ---- particles + humanoid */
  const perDrone = narrow ? 1100 : 2000;
  const count = perDrone * DRONES;
  const local = new Float32Array(count * 3);
  const owner = new Float32Array(count);
  const seed = new Float32Array(count);
  const droneCloud = sampleDrone(parts, perDrone, random);
  const segs = figureSegments();
  const fig = sampleFigure(segs, count, random);
  const order = Array.from({ length: count }, (_, i) => i).sort(() => random() - 0.5);
  const target = new Float32Array(count * 3);
  const tone = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const d = Math.floor(i / perDrone);
    local.set(droneCloud.subarray((i % perDrone) * 3, (i % perDrone) * 3 + 3), i * 3);
    owner[i] = d;
    seed[i] = random();
    const j = order[i];
    target.set(fig.pos.subarray(j * 3, j * 3 + 3), i * 3);
    tone[i] = fig.tone[j];
  }
  const cloudGeo = new BufferGeometry();
  cloudGeo.setAttribute("position", new BufferAttribute(local, 3));
  cloudGeo.setAttribute("aDrone", new BufferAttribute(owner, 1));
  cloudGeo.setAttribute("aSeed", new BufferAttribute(seed, 1));
  cloudGeo.setAttribute("aTarget", new BufferAttribute(target, 3));
  cloudGeo.setAttribute("aTone", new BufferAttribute(tone, 1));
  const uniforms = {
    uDrone: { value: Array.from({ length: DRONES }, () => new Matrix4()) },
    uFigure: { value: new Matrix4() },
    uMorph: { value: 0 },
    uTime: { value: 0 },
    uAlpha: { value: 0 },
    uSize: { value: 2 },
    uBone: { value: new Color() },
    uAccent: { value: new Color() },
  };
  const cloudMat = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aDrone; attribute float aSeed; attribute vec3 aTarget; attribute float aTone;
      uniform mat4 uDrone[${DRONES}]; uniform mat4 uFigure;
      uniform float uMorph; uniform float uTime; uniform float uSize;
      varying float vTone;
      void main() {
        vec3 from = (uDrone[int(aDrone + 0.5)] * vec4(position, 1.0)).xyz;
        vec3 to = (uFigure * vec4(aTarget, 1.0)).xyz;
        float m = clamp((uMorph - aSeed * 0.35) / 0.65, 0.0, 1.0);
        m = m * m * (3.0 - 2.0 * m);
        vec3 p = mix(from, to, m);
        float swirl = sin(m * 3.14159265);
        p += swirl * 0.42 * vec3(
          sin(aSeed * 37.0 + uTime * 0.9 + p.y * 1.7),
          cos(aSeed * 53.0 + uTime * 0.7 + p.x * 1.3),
          sin(aSeed * 71.0 + uTime * 0.8));
        vec4 mv = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uSize * (0.65 + 0.7 * fract(aSeed * 13.0)) * (12.0 / -mv.z) * (1.0 + aTone * 0.35);
        vTone = aTone;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBone; uniform vec3 uAccent; uniform float uAlpha;
      varying float vTone;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        gl_FragColor = vec4(mix(uBone, uAccent, vTone), uAlpha * smoothstep(0.5, 0.25, d));
        #include <colorspace_fragment>
      }`,
  });
  const cloud = new Points(cloudGeo, cloudMat);
  cloud.frustumCulled = false;
  scene.add(cloud);

  const figure = new Group();
  const wireGeo = figureLines(segs);
  const wireMat = new LineBasicMaterial({ transparent: true, depthWrite: false });
  figure.add(new LineSegments(wireGeo, wireMat));
  scene.add(figure);

  /* ---- theme */
  let pal = readPalette(canvas);
  const live = { ink: pal.ink.clone(), bone: pal.bone.clone(), accent: pal.accent.clone(), fill: pal.fill.clone() };
  const applyColors = () => {
    fog.color.copy(live.ink);
    fillMat.color.copy(live.fill);
    edgeMat.color.copy(live.bone);
    ringMat.color.copy(live.accent);
    discMat.color.copy(live.accent);
    bladeMat.color.copy(live.bone);
    ledMat.color.copy(live.accent);
    linkMat.color.copy(live.accent);
    pulseMat.color.copy(live.accent);
    wireMat.color.copy(live.bone).lerp(live.accent, pal.dark ? 0.55 : 0.1);
    rim.color.copy(live.accent);
    uniforms.uBone.value.copy(live.bone);
    uniforms.uAccent.value.copy(live.accent);
  };
  const applyMode = () => {
    cloudMat.blending = pal.dark ? AdditiveBlending : NormalBlending;
    cloudMat.needsUpdate = true;
    hemi.intensity = pal.dark ? 2.4 : 2.8;
  };
  applyColors();
  applyMode();

  /* ---- layout */
  const LOOK_Y = 0.6;
  const DIST = 12;
  let width = 1;
  let height = 1;
  const copy = { swarm: 0, figure: 0 };
  const anchor = { swarm: new Vector3(), figure: new Vector3(), swarmScale: 1, figureScale: 1 };
  const resize = () => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    const ratio = Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * DIST;
    const halfW = halfH * camera.aspect;
    uniforms.uSize.value = (narrow ? 1.7 : 2.0) * ratio * Math.min(1.25, height / 850);
    if (camera.aspect > 1.05) {
      // landscape: graphic to the right of the copy
      spreadX = 1;
      spreadY = 1;
      anchor.swarmScale = Math.min(0.92, (halfW * 0.56) / 3.7);
      anchor.swarm.set(halfW * 0.4, LOOK_Y + halfH * 0.16, 0);
      anchor.figureScale = Math.min((halfH * 1.4) / 5.1, (halfW * 0.8) / 2.5);
      anchor.figure.set(halfW * 0.44, LOOK_Y - halfH * 0.07, 0);
    } else {
      // portrait: fit each graphic into the band between the header and its copy
      spreadX = 0.66;
      spreadY = 1.2;
      const unit = (2 * halfH) / height; // world units per pixel
      const band = (copyPx: number) => {
        const top = 84;
        const bottom = Math.max(top + 110, height - (copyPx || height * 0.45) - 8);
        return { size: (bottom - top) * unit, y: LOOK_Y + (height / 2 - (top + bottom) / 2) * unit };
      };
      const s = band(copy.swarm);
      anchor.swarmScale = Math.min(0.85, (halfW * 0.94) / (3.7 * spreadX), s.size / (4.1 * spreadY));
      anchor.swarm.set(0, s.y, 0);
      const f = band(copy.figure);
      anchor.figureScale = Math.min(f.size / 5.35, (halfW * 1.7) / 2.5);
      anchor.figure.set(0, f.y, 0);
    }
    render(0);
  };

  /* ---- animation */
  let goal = 0;
  let progress = 0;
  let time = 6;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const a = new Vector3();
  const b = new Vector3();

  function render(dt: number) {
    time += dt;
    const k = dt ? Math.min(1, dt * 5) : 1;
    progress += (goal - progress) * k;
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);

    // colour cross-fade toward the active theme
    const c = Math.min(1, dt * 7);
    if (!live.bone.equals(pal.bone) || !live.ink.equals(pal.ink)) {
      live.ink.lerp(pal.ink, c);
      live.bone.lerp(pal.bone, c);
      live.accent.lerp(pal.accent, c);
      live.fill.lerp(pal.fill, c);
      applyColors();
    }

    const open = smooth(0.14, 0.42, progress);
    const morph = smooth(0.52, 0.86, progress);
    const solid = 1 - smooth(0.02, 0.2, morph);

    camera.position.set(pointer.x * 0.7 + Math.sin(open * Math.PI) * 0.5, LOOK_Y + 1.1 - pointer.y * 0.4, DIST);
    camera.lookAt(0, LOOK_Y, 0);

    swarm.position.copy(anchor.swarm);
    swarm.scale.setScalar(anchor.swarmScale);
    swarm.rotation.y = -0.18 + open * 0.18 + Math.sin(time * 0.18) * 0.06;
    drones.forEach((d, i) => {
      const ph = i * 1.9;
      d.position.set(
        mix(A[i][0], B[i][0], open) * spreadX + Math.sin(time * 0.7 + ph) * 0.12,
        mix(A[i][1], B[i][1], open) * spreadY + Math.sin(time * 1.25 + ph) * 0.1,
        mix(A[i][2], B[i][2], open) + Math.cos(time * 0.55 + ph) * 0.1,
      );
      d.rotation.set(0.2 + Math.sin(time * 0.9 + ph) * 0.045, -0.42 * (1 - open) + Math.sin(time * 0.4 + ph) * 0.08, Math.sin(time * 0.7 + ph + 1.2) * 0.075);
      d.scale.setScalar(i === 0 ? mix(0.92, 0.72, open) : 0.74);
    });
    for (const r of blades) r.rotation.y += dt * 27 * (r.userData.dir as number);

    swarm.updateMatrixWorld(true);
    drones.forEach((d, i) => uniforms.uDrone.value[i].copy(d.matrixWorld));
    figure.position.copy(anchor.figure);
    figure.scale.setScalar(anchor.figureScale);
    figure.rotation.y = Math.sin(time * 0.32) * 0.45 + pointer.x * 0.35;
    figure.updateMatrixWorld(true);
    uniforms.uFigure.value.copy(figure.matrixWorld);
    uniforms.uMorph.value = morph;
    uniforms.uTime.value = time;
    uniforms.uAlpha.value = smooth(0, 0.14, morph) * (pal.dark ? 0.85 : 0.9);

    const edge = pal.dark ? 0.72 : 0.88;
    swarm.visible = solid > 0.01;
    cloud.visible = morph > 0.001;
    fillMat.opacity = solid;
    edgeMat.opacity = edge * solid;
    ringMat.opacity = (pal.dark ? 0.75 : 0.8) * solid;
    discMat.opacity = (pal.dark ? 0.09 : 0.08) * solid;
    bladeMat.opacity = 0.55 * solid;
    ledMat.opacity = solid;
    wireMat.opacity = smooth(0.72, 1, morph) * (pal.dark ? 0.42 : 0.38);
    figure.visible = wireMat.opacity > 0.005;

    const lp = linkGeo.getAttribute("position") as BufferAttribute;
    const pp = pulseGeo.getAttribute("position") as BufferAttribute;
    pairs.forEach(([i, j], n) => {
      drones[i].getWorldPosition(a);
      drones[j].getWorldPosition(b);
      lp.setXYZ(n * 2, a.x, a.y, a.z);
      lp.setXYZ(n * 2 + 1, b.x, b.y, b.z);
      const u = (time * 0.32 + n * 0.37) % 1;
      a.lerp(b, u);
      pp.setXYZ(n, a.x, a.y, a.z);
    });
    lp.needsUpdate = true;
    pp.needsUpdate = true;
    linkMat.opacity = mix(0.28, 0.75, open) * solid;
    pulseMat.opacity = solid;
    links.visible = pulses.visible = solid > 0.01;

    // terrain flows toward the viewer
    const flow = time * 1.35;
    for (let r = 0; r < ROWS; r++) {
      const z = -30 + (r / (ROWS - 1)) * 39;
      for (let col = 0; col < COLS; col++) {
        const x = -30 + (col / (COLS - 1)) * 60;
        const zz = z - flow;
        const h =
          Math.sin(x * 0.27 + zz * 0.11) * 0.62 + Math.sin(zz * 0.36 + x * 0.12) * 0.5 + Math.sin(x * 0.68 - zz * 0.5) * 0.2;
        const n = r * COLS + col;
        grid[n * 3] = x;
        grid[n * 3 + 1] = -3.7 + h;
        grid[n * 3 + 2] = z;
        heat[n] = smooth(0.15, 1.05, h);
      }
    }
    const tp = tPos.array as Float32Array;
    const tc = tCol.array as Float32Array;
    for (let s = 0; s < segIdx.length; s++) {
      const n = segIdx[s];
      tp[s * 3] = grid[n * 3];
      tp[s * 3 + 1] = grid[n * 3 + 1];
      tp[s * 3 + 2] = grid[n * 3 + 2];
      const t = heat[n];
      tc[s * 3] = mix(live.bone.r, live.accent.r, t);
      tc[s * 3 + 1] = mix(live.bone.g, live.accent.g, t);
      tc[s * 3 + 2] = mix(live.bone.b, live.accent.b, t);
    }
    tPos.needsUpdate = true;
    tCol.needsUpdate = true;
    terrainMat.opacity = (pal.dark ? 0.36 : 0.7) * (1 - morph * 0.4);

    renderer.render(scene, camera);
  }

  let raf = 0;
  let last = 0;
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    render(dt);
    raf = requestAnimationFrame(loop);
  };

  resize();

  return {
    setProgress(p) {
      goal = Math.min(1, Math.max(0, p));
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    refreshTheme(immediate) {
      pal = readPalette(canvas);
      if (immediate) {
        live.ink.copy(pal.ink);
        live.bone.copy(pal.bone);
        live.accent.copy(pal.accent);
        live.fill.copy(pal.fill);
        applyColors();
      }
      applyMode();
      render(0.0001);
    },
    setCopyHeights(swarm, figure) {
      copy.swarm = swarm;
      copy.figure = figure;
      resize();
    },
    resize,
    start() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
      });
      parts.forEach((p) => p.geo.dispose());
      [fillMat, edgeMat, ringMat, discMat, bladeMat, ledMat, linkMat, pulseMat, terrainMat, cloudMat, wireMat].forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
