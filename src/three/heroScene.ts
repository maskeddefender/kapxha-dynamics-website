/**
 * Home hero 3D scene (loaded on demand, never in the main bundle).
 *
 * One scroll value drives a continuous sequence:
 *   0.00  a swarm of four quadcopters flies in and holds formation over a wave field
 *   0.46  the swarm opens into a linked mesh
 *   0.65  the aircraft dematerialise into points that travel and gather
 *   0.95  a scan sweeps upward and reveals a humanoid robot
 * Everything is generated in code, and materials and colours follow the theme.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  HemisphereLight,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  NormalBlending,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
  type IUniform,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { droneModel, robotModel, ROTOR_RADIUS, sampleSurface, type MaterialKey } from "./models";

export type HeroScene = {
  /** Resolves once shaders are compiled and the first frame can be shown without a hitch. */
  ready: Promise<void>;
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
const SURFACES = ["shell", "gloss", "carbon", "metal"] as const;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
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

type Look = {
  dark: boolean;
  bone: Color;
  accent: Color;
  surfaces: Record<(typeof SURFACES)[number], Color>;
};

function readLook(el: Element): Look {
  const css = getComputedStyle(el);
  const color = (name: string, fallback: string) => {
    const v = css.getPropertyValue(name).trim() || fallback;
    return new Color(`rgb(${v.split(/\s+/).join(",")})`);
  };
  const dark = document.documentElement.dataset.theme === "dark";
  return {
    dark,
    bone: color("--rgb-bone", "11 13 12"),
    accent: color("--rgb-accent", "10 107 49"),
    surfaces: dark
      ? { shell: new Color("#7d8781"), gloss: new Color("#1d2421"), carbon: new Color("#2b322e"), metal: new Color("#c3cac4") }
      : { shell: new Color("#4a514c"), gloss: new Color("#101412"), carbon: new Color("#1d2220"), metal: new Color("#b4bab4") },
  };
}

/* ---------------------------------------------------------------- shaders */

/** A transparent ShaderMaterial whose fragment colour is converted to the output colour space. */
function shader(
  uniforms: Record<string, IUniform>,
  vertexShader: string,
  fragment: string,
  extra: Partial<ShaderMaterial> = {},
) {
  const m = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: `${fragment.trimEnd().replace(/\}$/, "")}\n#include <colorspace_fragment>\n}`,
    transparent: true,
    depthWrite: false,
  });
  Object.assign(m, extra);
  return m;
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
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.localClippingEnabled = true;

  const narrow = canvas.clientWidth < 700;
  const random = rng(20240501);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 120);

  // soft studio reflections, generated on the device
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();

  const hemi = new HemisphereLight(0xffffff, 0x334038, 0.7);
  const key = new DirectionalLight(0xffffff, 2);
  key.position.set(4, 7, 6);
  const rim = new DirectionalLight(0xffffff, 1);
  rim.position.set(-6, 2.5, -4);
  const fill = new DirectionalLight(0xffffff, 0.5);
  fill.position.set(-5, -1, 5);
  scene.add(hemi, key, rim, fill);

  const uBone = { value: new Color() };
  const uAccent = { value: new Color() };
  const uTime = { value: 0 };

  /* ---- surface materials: one set per model, each with its own scan plane */
  const dronePlane = new Plane(new Vector3(0, 1, 0), 100); // keeps what is above the sweep
  const botPlane = new Plane(new Vector3(0, -1, 0), -100); // keeps what is below the sweep
  const surfaceSet = (plane: Plane) => {
    const make = (metalness: number, roughness: number) =>
      new MeshStandardMaterial({ metalness, roughness, clippingPlanes: [plane] });
    return {
      shell: make(0.55, 0.36),
      gloss: make(0.9, 0.12),
      carbon: make(0.35, 0.55),
      metal: make(1, 0.24),
      accent: make(0.2, 0.4),
    } satisfies Record<MaterialKey, MeshStandardMaterial>;
  };
  const droneMats = surfaceSet(dronePlane);
  const botMats = surfaceSet(botPlane);

  /* ---- swarm */
  const drone = droneModel();
  const swarm = new Group();
  scene.add(swarm);
  const discGeo = new PlaneGeometry(ROTOR_RADIUS * 2, ROTOR_RADIUS * 2).rotateX(-Math.PI / 2);
  const uSpin = { value: 0 };
  const uDiscOpacity = { value: 1 };
  // a spinning rotor, drawn the way a camera sees it: two soft blades smeared into a disc
  const discs = [-1, 1].map((dir) =>
    shader(
      { uBone, uAccent, uSpin, uOpacity: uDiscOpacity, uDir: { value: dir } },
      `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      `uniform vec3 uBone; uniform vec3 uAccent; uniform float uSpin; uniform float uOpacity; uniform float uDir;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float a = atan(p.y, p.x) + uSpin * uDir + r * 0.45 * uDir;
        float blade = pow(abs(cos(a)), 18.0);
        float smear = pow(abs(cos(a + 0.5 * uDir)), 5.0);
        float body = smoothstep(0.08, 0.22, r) * (1.0 - smoothstep(0.9, 1.0, r));
        float tip = 1.0 - smoothstep(0.0, 0.035, abs(r - 0.955));
        float alpha = body * (0.035 + blade * 0.3 + smear * 0.1) + tip * 0.38;
        gl_FragColor = vec4(mix(uBone, uAccent, 0.35 + tip * 0.65), alpha * uOpacity);
      }`,
      { side: DoubleSide },
    ),
  );
  const drones = Array.from({ length: DRONES }, () => {
    const d = new Group();
    for (const p of drone.parts) d.add(new Mesh(p.geo, droneMats[p.mat]));
    drone.motors.forEach(([x, z], i) => {
      const disc = new Mesh(discGeo, discs[i % 2]);
      disc.position.set(x, 0.218, z);
      d.add(disc);
    });
    swarm.add(d);
    return d;
  });

  // formations: A = flying wedge, B = open mesh
  const A = [
    [0.05, -0.55, 1.5],
    [-2.6, 0.38, -0.5],
    [2.5, 0.22, -1.0],
    [0.2, 1.45, -2.8],
  ];
  const B = [
    [-0.1, -1.5, 0.6],
    [-2.6, 0.1, -0.3],
    [2.6, 0.22, -0.3],
    [0.1, 1.6, -0.6],
  ];
  // offsets the aircraft arrive from when the page opens
  const flyIn = [
    [-1, 4.5, 3],
    [-8, 3, -2],
    [8, 4, -3],
    [2, 7, -8],
  ];
  const motion = drones.map(() => ({ last: new Vector3(), roll: 0, pitch: 0, seen: false }));
  let spreadX = 1;
  let spreadY = 1;

  /* ---- mesh links between aircraft, with light travelling along them */
  const pairs: [number, number][] = [];
  for (let i = 0; i < DRONES; i++) for (let j = i + 1; j < DRONES; j++) pairs.push([i, j]);
  const linkGeo = new BufferGeometry();
  linkGeo.setAttribute("position", new BufferAttribute(new Float32Array(pairs.length * 6), 3).setUsage(DynamicDrawUsage));
  linkGeo.setAttribute("aT", new BufferAttribute(new Float32Array(pairs.flatMap(() => [0, 1])), 1));
  linkGeo.setAttribute("aPhase", new BufferAttribute(new Float32Array(pairs.flatMap((_, n) => [n * 0.37, n * 0.37])), 1));
  const uLink = { value: 0.3 };
  const linkMat = shader(
    { uAccent, uTime, uOpacity: uLink },
    `attribute float aT; attribute float aPhase; varying float vT; varying float vPhase;
     void main() { vT = aT; vPhase = aPhase; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    `uniform vec3 uAccent; uniform float uTime; uniform float uOpacity; varying float vT; varying float vPhase;
     void main() {
       float head = fract(uTime * 0.3 + vPhase);
       float pulse = exp(-pow((vT - head) * 9.0, 2.0));
       gl_FragColor = vec4(uAccent, uOpacity * (0.45 + pulse * 1.6));
     }`,
  );
  const links = new LineSegments(linkGeo, linkMat);
  links.frustumCulled = false;
  const pulseGeo = new BufferGeometry();
  pulseGeo.setAttribute("position", new BufferAttribute(new Float32Array(pairs.length * 3), 3).setUsage(DynamicDrawUsage));
  const uPulseSize = { value: 14 };
  const uPulseOpacity = { value: 1 };
  const pulseMat = shader(
    { uAccent, uSize: uPulseSize, uOpacity: uPulseOpacity },
    `uniform float uSize; void main() { gl_PointSize = uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    `uniform vec3 uAccent; uniform float uOpacity;
     void main() {
       float d = length(gl_PointCoord - 0.5) * 2.0;
       float a = 1.0 - smoothstep(0.16, 0.38, d) + 0.35 * pow(max(0.0, 1.0 - d), 2.0);
       gl_FragColor = vec4(uAccent, clamp(a, 0.0, 1.0) * uOpacity);
     }`,
  );
  const pulses = new Points(pulseGeo, pulseMat);
  pulses.frustumCulled = false;
  scene.add(links, pulses);

  /* ---- wave field, animated entirely on the GPU */
  const COLS = narrow ? 96 : 150;
  const ROWS = narrow ? 30 : 40;
  const field: number[] = [];
  const vertex = (c: number, r: number) => field.push(-30 + (c / (COLS - 1)) * 60, 0, -30 + (r / (ROWS - 1)) * 39);
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS - 1; c++) {
      vertex(c, r);
      vertex(c + 1, r);
    }
  for (let r = 0; r < ROWS - 1; r++)
    for (let c = 0; c < COLS; c += 4) {
      vertex(c, r);
      vertex(c, r + 1);
    }
  const terrainGeo = new BufferGeometry();
  terrainGeo.setAttribute("position", new BufferAttribute(new Float32Array(field), 3));
  const uFlow = { value: 0 };
  const uTerrain = { value: 0.5 };
  const terrainMat = shader(
    { uBone, uAccent, uFlow, uOpacity: uTerrain },
    `uniform float uFlow; varying float vHeat; varying float vFade;
     void main() {
       vec3 p = position;
       float z = p.z - uFlow;
       float h = sin(p.x * 0.27 + z * 0.11) * 0.62 + sin(z * 0.36 + p.x * 0.12) * 0.5 + sin(p.x * 0.68 - z * 0.5) * 0.2;
       p.y = -3.7 + h;
       vec4 mv = modelViewMatrix * vec4(p, 1.0);
       vHeat = smoothstep(0.15, 1.05, h);
       vFade = (1.0 - smoothstep(14.0, 40.0, -mv.z)) * (1.0 - smoothstep(18.0, 30.0, abs(p.x)));
       gl_Position = projectionMatrix * mv;
     }`,
    `uniform vec3 uBone; uniform vec3 uAccent; uniform float uOpacity; varying float vHeat; varying float vFade;
     void main() {
       gl_FragColor = vec4(mix(uBone, uAccent, vHeat), uOpacity * vFade);
     }`,
  );
  const terrain = new LineSegments(terrainGeo, terrainMat);
  terrain.frustumCulled = false;
  scene.add(terrain);

  /* ---- humanoid */
  const robot = robotModel();
  const figure = new Group();
  for (const p of robot) figure.add(new Mesh(p.geo, botMats[p.mat]));
  scene.add(figure);

  const scanGeo = new BufferGeometry();
  scanGeo.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array(Array.from({ length: 96 }, (_, i) => [Math.cos((i / 96) * TAU), 0, Math.sin((i / 96) * TAU) * 0.62]).flat()),
      3,
    ),
  );
  const scanMat = new LineBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const scans = [1.35, 1.52].map((radius) => {
    const s = new LineLoop(scanGeo, scanMat);
    s.userData.radius = radius;
    scene.add(s);
    return s;
  });

  /* ---- particles that carry the swarm into the figure */
  const perDrone = narrow ? 1500 : 3000;
  const count = perDrone * DRONES;
  const source = sampleSurface(drone.parts, perDrone, random);
  const dest = sampleSurface(robot, count, random);
  const order = Array.from({ length: count }, (_, i) => i).sort(() => random() - 0.5);
  const local = new Float32Array(count * 3);
  const owner = new Float32Array(count);
  const seed = new Float32Array(count);
  const target = new Float32Array(count * 3);
  const tone = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    local.set(source.pos.subarray((i % perDrone) * 3, (i % perDrone) * 3 + 3), i * 3);
    owner[i] = Math.floor(i / perDrone);
    seed[i] = random();
    const j = order[i];
    target.set(dest.pos.subarray(j * 3, j * 3 + 3), i * 3);
    tone[i] = dest.tone[j];
  }
  const cloudGeo = new BufferGeometry();
  cloudGeo.setAttribute("position", new BufferAttribute(local, 3));
  cloudGeo.setAttribute("aDrone", new BufferAttribute(owner, 1));
  cloudGeo.setAttribute("aSeed", new BufferAttribute(seed, 1));
  cloudGeo.setAttribute("aTarget", new BufferAttribute(target, 3));
  cloudGeo.setAttribute("aTone", new BufferAttribute(tone, 1));
  const cloudUniforms = {
    uDrone: { value: Array.from({ length: DRONES }, () => new Matrix4()) },
    uFigure: { value: new Matrix4() },
    uMorph: { value: 0 },
    uSweep: { value: -100 },
    uReveal: { value: -100 },
    uAlpha: { value: 0 },
    uSize: { value: 2 },
    uTime,
    uBone,
    uAccent,
  };
  const cloudMat = shader(
    cloudUniforms,
    `attribute float aDrone; attribute float aSeed; attribute vec3 aTarget; attribute float aTone;
     uniform mat4 uDrone[${DRONES}]; uniform mat4 uFigure;
     uniform float uMorph; uniform float uTime; uniform float uSize; uniform float uSweep; uniform float uReveal;
     varying float vTone; varying float vLive;
     void main() {
       vec3 a = (uDrone[int(aDrone + 0.5)] * vec4(position, 1.0)).xyz;
       vec3 b = (uFigure * vec4(aTarget, 1.0)).xyz;
       float m = clamp((uMorph - aSeed * 0.38) / 0.62, 0.0, 1.0);
       m = m * m * m * (m * (m * 6.0 - 15.0) + 10.0);
       vec3 p = mix(a, b, m);
       // an arcing, coherent stream rather than random scatter
       float arc = sin(m * 3.14159265);
       float twist = uTime * 0.55 + aSeed * 6.2831 + p.y * 0.9;
       p += arc * vec3(sin(twist) * (0.35 + 0.4 * fract(aSeed * 7.0)), sin(twist * 0.7) * 0.22, cos(twist) * 0.7);
       vec4 mv = viewMatrix * vec4(p, 1.0);
       gl_Position = projectionMatrix * mv;
       gl_PointSize = uSize * (0.6 + 0.75 * fract(aSeed * 13.0)) * (12.0 / -mv.z) * (1.0 + aTone * 0.4);
       // born as the aircraft is swept away, retired as the solid figure appears
       float born = 1.0 - smoothstep(uSweep - 0.12, uSweep + 0.12, a.y);
       float retired = 1.0 - smoothstep(uReveal - 0.1, uReveal + 0.25, p.y);
       vLive = max(born, m) * (1.0 - retired * step(aSeed, 0.965));
       vTone = aTone;
     }`,
    `uniform vec3 uBone; uniform vec3 uAccent; uniform float uAlpha; varying float vTone; varying float vLive;
     void main() {
       float d = length(gl_PointCoord - 0.5);
       if (d > 0.5 || vLive < 0.01) discard;
       gl_FragColor = vec4(mix(uBone, uAccent, vTone), uAlpha * vLive * (1.0 - smoothstep(0.18, 0.5, d)));
     }`,
  );
  const cloud = new Points(cloudGeo, cloudMat);
  cloud.frustumCulled = false;
  scene.add(cloud);

  /* ---- theme */
  let look = readLook(canvas);
  const live = {
    bone: look.bone.clone(),
    accent: look.accent.clone(),
    surfaces: {
      shell: look.surfaces.shell.clone(),
      gloss: look.surfaces.gloss.clone(),
      carbon: look.surfaces.carbon.clone(),
      metal: look.surfaces.metal.clone(),
    },
  };
  let settling = 0;
  const white = new Color(0xffffff);
  const paint = () => {
    uBone.value.copy(live.bone);
    uAccent.value.copy(live.accent);
    for (const set of [droneMats, botMats]) {
      for (const k of SURFACES) set[k].color.copy(live.surfaces[k]);
      set.accent.color.copy(live.accent);
      set.accent.emissive.copy(live.accent);
    }
    scanMat.color.copy(live.accent);
    rim.color.copy(live.accent).lerp(white, 0.25);
  };
  const applyMode = () => {
    const d = look.dark;
    renderer.toneMappingExposure = d ? 1.05 : 1;
    scene.environmentIntensity = d ? 0.5 : 0.85;
    key.intensity = d ? 2.1 : 2.3;
    rim.intensity = d ? 3.4 : 1.4;
    fill.intensity = d ? 0.45 : 0.7;
    hemi.intensity = d ? 0.6 : 0.9;
    for (const set of [droneMats, botMats]) set.accent.emissiveIntensity = d ? 1.5 : 0.35;
    cloudMat.blending = d ? AdditiveBlending : NormalBlending;
    cloudMat.needsUpdate = true;
  };
  paint();
  applyMode();

  /* ---- layout */
  const LOOK_Y = 0.6;
  const DIST = 12;
  let width = 1;
  let height = 1;
  let ratio = 1;
  const copy = { swarm: 0, figure: 0 };
  let compiled = false;
  const anchor = { swarm: new Vector3(), figure: new Vector3(), swarmScale: 1, figureScale: 1 };
  const sizeBuffers = () => {
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    cloudUniforms.uSize.value = (narrow ? 1.55 : 1.75) * ratio * Math.min(1.25, height / 850);
    uPulseSize.value = 15 * ratio;
  };
  const resize = () => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    ratio = Math.min(window.devicePixelRatio || 1, narrow ? 1.75 : 2);
    sizeBuffers();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const halfH = Math.tan((camera.fov * Math.PI) / 360) * DIST;
    const halfW = halfH * camera.aspect;
    if (camera.aspect > 1.05) {
      // landscape: graphic to the right of the copy
      spreadX = 1;
      spreadY = 1;
      anchor.swarmScale = Math.min(0.94, (halfW * 0.56) / 3.75);
      anchor.swarm.set(halfW * 0.4, LOOK_Y + halfH * 0.15, 0);
      anchor.figureScale = Math.min((halfH * 1.46) / 5.1, (halfW * 0.8) / 2.5);
      anchor.figure.set(halfW * 0.43, LOOK_Y - halfH * 0.07, 0);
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
      anchor.swarmScale = Math.min(0.85, (halfW * 0.94) / (3.75 * spreadX), s.size / (4.1 * spreadY));
      anchor.swarm.set(0, s.y, 0);
      const f = band(copy.figure);
      anchor.figureScale = Math.min(f.size / 5.4, (halfW * 1.7) / 2.5);
      anchor.figure.set(0, f.y, 0);
    }
    if (compiled) render(0);
  };

  /* ---- animation */
  let goal = 0;
  let progress = 0;
  let speed = 0;
  let time = 0;
  let intro = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const a = new Vector3();
  const b = new Vector3();

  function render(dt: number) {
    time += dt;
    intro = Math.min(1, intro + dt / 2.6);
    const arrive = 1 - Math.pow(1 - intro, 3);

    // critically damped follow: the scene accelerates and settles instead of stepping
    if (dt) {
      speed += ((goal - progress) * 64 - speed * 16) * dt;
      progress += speed * dt;
    } else {
      progress = goal;
      speed = 0;
    }
    const ease = Math.min(1, dt * 3);
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;

    if (settling > 0) {
      const c = Math.min(1, dt * 6);
      live.bone.lerp(look.bone, c);
      live.accent.lerp(look.accent, c);
      for (const k of SURFACES) live.surfaces[k].lerp(look.surfaces[k], c);
      settling -= dt;
      paint();
    }

    const p = clamp(progress);
    const open = smooth(0.06, 0.46, p);
    const morph = smooth(0.46, 0.8, p);
    const reveal = smooth(0.74, 0.97, p);
    const solid = 1 - smooth(0.02, 0.26, morph);

    // the camera keeps moving for the whole scroll
    const yaw = mix(-0.14, 0.12, p) + pointer.x * 0.09;
    const dist = DIST + 0.7 - p * 0.9;
    camera.position.set(Math.sin(yaw) * dist, LOOK_Y + mix(1.35, 0.8, p) - pointer.y * 0.5, Math.cos(yaw) * dist);
    camera.lookAt(0, LOOK_Y, 0);

    swarm.position.copy(anchor.swarm);
    swarm.scale.setScalar(anchor.swarmScale);
    swarm.rotation.y = mix(-0.24, 0.2, smooth(0, 0.7, p)) + Math.sin(time * 0.17) * 0.05;
    drones.forEach((d, i) => {
      const ph = i * 1.9;
      const late = 1 - clamp(arrive * 1.18 - i * 0.06);
      d.position.set(
        mix(A[i][0], B[i][0], open) * spreadX + Math.sin(time * 0.63 + ph) * 0.14 + flyIn[i][0] * late,
        mix(A[i][1], B[i][1], open) * spreadY +
          Math.sin(time * 1.1 + ph) * 0.1 +
          Math.sin(time * 2.3 + ph) * 0.018 +
          flyIn[i][1] * late,
        mix(A[i][2], B[i][2], open) + Math.cos(time * 0.47 + ph) * 0.14 + flyIn[i][2] * late,
      );
      // bank into the direction of travel, like a real multirotor
      const m = motion[i];
      if (dt && m.seen) {
        const k = Math.min(1, dt * 3.5);
        m.roll += (clamp((-(d.position.x - m.last.x) / dt) * 0.16, -0.32, 0.32) - m.roll) * k;
        m.pitch += (clamp(((d.position.z - m.last.z) / dt) * 0.12, -0.28, 0.28) - m.pitch) * k;
      }
      m.last.copy(d.position);
      m.seen = true;
      d.rotation.set(
        0.17 + m.pitch,
        mix(-0.46, 0.04 * (i - 1.5), open) + Math.sin(time * 0.35 + ph) * 0.07,
        m.roll + Math.sin(time * 0.63 + ph + 1.4) * 0.035,
      );
      d.scale.setScalar(i === 0 ? mix(0.95, 0.74, open) : 0.75);
    });
    uSpin.value += dt * 8.5;
    uTime.value = time;

    swarm.updateMatrixWorld(true);
    drones.forEach((d, i) => cloudUniforms.uDrone.value[i].copy(d.matrixWorld));

    // scan upward through the swarm to dematerialise it
    const swarmHalf = 2.4 * spreadY * anchor.swarmScale;
    const sweep = morph <= 0 ? -100 : mix(anchor.swarm.y - swarmHalf, anchor.swarm.y + swarmHalf, smooth(0, 0.28, morph));
    dronePlane.constant = morph <= 0 ? 100 : -sweep;
    swarm.visible = morph < 0.3;
    uDiscOpacity.value = solid * arrive;
    cloudUniforms.uSweep.value = sweep;

    figure.position.copy(anchor.figure);
    figure.scale.setScalar(anchor.figureScale);
    figure.rotation.y = mix(-0.85, 0.12, smooth(0.5, 1, p)) + Math.sin(time * 0.3) * 0.16 + pointer.x * 0.4;
    figure.updateMatrixWorld(true);
    cloudUniforms.uFigure.value.copy(figure.matrixWorld);

    const bottom = anchor.figure.y - 2.62 * anchor.figureScale;
    const top = anchor.figure.y + 2.62 * anchor.figureScale;
    const scanY = reveal <= 0 ? -100 : mix(bottom, top, reveal);
    botPlane.constant = scanY;
    figure.visible = reveal > 0;
    cloudUniforms.uReveal.value = scanY;
    scanMat.opacity = Math.pow(Math.max(0, Math.sin(Math.PI * reveal)), 0.6) * 0.85;
    scans.forEach((s, i) => {
      s.visible = reveal > 0 && reveal < 1;
      s.position.set(anchor.figure.x, scanY - i * 0.09, anchor.figure.z);
      s.scale.setScalar(anchor.figureScale * (s.userData.radius as number));
    });

    cloudUniforms.uMorph.value = morph;
    cloudUniforms.uAlpha.value = look.dark ? 0.8 : 0.9;
    cloud.visible = morph > 0.001;

    const lp = linkGeo.getAttribute("position") as BufferAttribute;
    const pp = pulseGeo.getAttribute("position") as BufferAttribute;
    pairs.forEach(([i, j], n) => {
      drones[i].getWorldPosition(a);
      drones[j].getWorldPosition(b);
      lp.setXYZ(n * 2, a.x, a.y, a.z);
      lp.setXYZ(n * 2 + 1, b.x, b.y, b.z);
      a.lerp(b, (time * 0.3 + n * 0.37) % 1);
      pp.setXYZ(n, a.x, a.y, a.z);
    });
    lp.needsUpdate = true;
    pp.needsUpdate = true;
    const joined = smooth(0.55, 1, intro) * (1 - smooth(0, 0.16, morph));
    uLink.value = mix(0.16, 0.5, open) * joined;
    uPulseOpacity.value = mix(0.55, 1, open) * joined;
    links.visible = pulses.visible = joined > 0.005;

    uFlow.value = time * 1.35;
    uTerrain.value = (look.dark ? 0.34 : 0.62) * (1 - morph * 0.4);

    renderer.render(scene, camera);
  }

  let raf = 0;
  let last = 0;
  let slow = 0;
  let frames = 0;
  const loop = (now: number) => {
    const raw = (now - last) / 1000 || 0.016;
    last = now;
    render(Math.min(0.05, raw));
    // keep it fluid: drop resolution a step if frames are consistently slow
    slow += Math.min(raw, 0.1);
    if (++frames === 90) {
      if (slow / frames > 1 / 45 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.35);
        sizeBuffers();
      }
      frames = 0;
      slow = 0;
    }
    raf = requestAnimationFrame(loop);
  };

  resize();
  // compile every material up front so no chapter stutters the first time it appears
  const ready = renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      compiled = true;
    });

  return {
    ready,
    setProgress(p) {
      goal = clamp(p);
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    refreshTheme(immediate) {
      look = readLook(canvas);
      applyMode();
      if (immediate) {
        live.bone.copy(look.bone);
        live.accent.copy(look.accent);
        for (const k of SURFACES) live.surfaces[k].copy(look.surfaces[k]);
        settling = 0;
        paint();
      } else settling = 1;
      if (compiled) render(0.0001);
    },
    setCopyHeights(swarmPx, figurePx) {
      copy.swarm = swarmPx;
      copy.figure = figurePx;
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
      scene.traverse((o) => (o as Mesh).geometry?.dispose());
      drone.parts.forEach((part) => part.geo.dispose());
      [
        ...Object.values(droneMats),
        ...Object.values(botMats),
        ...discs,
        linkMat,
        pulseMat,
        terrainMat,
        cloudMat,
        scanMat,
      ].forEach((m) => m.dispose());
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
