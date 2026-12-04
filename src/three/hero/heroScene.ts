/**
 * Home hero 3D scene (loaded on demand, never in the main bundle).
 *
 * Drawn like the company's own technical artwork, and driven by one scroll value:
 *   0.00  an armoured humanoid assembles over a wave field
 *   0.20  its casing opens and nano drones launch from the shoulder pods
 *   0.48  they form up with a delta-wing swarm, linked as one mesh
 *   0.75  the swarm converges into the core
 *   1.00  one core, linked to many bodies: air, sea, ground and humanoid
 *
 * This file only wires the parts together; each part lives in its own module.
 * Everything is generated in code, and colours follow the theme.
 */
import { Color, Vector3, type Mesh } from "three";
import { createFrameLoop } from "./frameLoop";
import { createInk } from "./ink";
import { createFlock } from "./flock";
import { BACKBONE, FLIGHT_LINKS } from "./flights";
import { createTelemetry } from "./telemetry";
import { CAMERA_DISTANCE, createLayout, LOOK_Y, updateLayout, type CopyHeights } from "./layout";
import { createLinks, starPairs } from "./links";
import { createMech } from "./mech";
import { createRandom, mix, smooth } from "./math";
import { createPalette } from "./palette";
import { createPlatforms } from "./platforms";
import type { SharedUniforms } from "./shader";
import { createStage } from "./stage";
import { createBlurMaterial, createSwarm } from "./swarm";
import { createTerrain } from "./terrain";
import { createSpin } from "../../lib/spin";
import { createPointerFollower, createScrollFollower, getPhases } from "./timeline";

export type HeroScene = {
  /** Resolves once shaders are compiled and the first frame can be shown without a hitch. */
  ready: Promise<void>;
  setProgress(progress: number): void;
  setPointer(x: number, y: number): void;
  /** Drag to turn the models: grab, then drag by radians, then release (it keeps spinning, then settles). */
  spin: { grab(): void; drag(turn: number): void; release(): void };
  /** `immediate` snaps to the new theme; otherwise the colours blend over a second. */
  refreshTheme(immediate: boolean): void;
  /** Pixel heights of the copy under the three chapters. */
  setCopyHeights(first: number, middle: number, last: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

/** Seconds the figure takes to assemble when the page opens. */
const INTRO_SECONDS = 2.4;
const RANDOM_SEED = 20240501;

/** @returns null when WebGL cannot animate this scene, so the caller can show a still image */
export function createHeroScene(canvas: HTMLCanvasElement, { force }: { force: boolean }): HeroScene | null {
  const stage = createStage(canvas, force);
  if (!stage) return null;
  const { renderer, scene, camera } = stage;

  const narrow = canvas.clientWidth < 700;
  const random = createRandom(RANDOM_SEED);
  const shared: SharedUniforms = {
    bone: { value: new Color() },
    accent: { value: new Color() },
    time: { value: 0 },
  };

  /* ---- scene contents */
  const terrain = createTerrain(shared, narrow);
  scene.add(terrain.object);

  const mechInk = createInk();
  const mech = createMech(mechInk);
  scene.add(mech.group);

  const swarmInk = createInk();
  const swarmBlur = createBlurMaterial();
  const swarm = createSwarm(swarmInk, swarmBlur);
  const flightLinks = createLinks(shared, FLIGHT_LINKS);
  const backbone = createLinks(shared, BACKBONE, 4);
  const flock = createFlock(random, narrow ? 90 : 190);
  // role tags would be unreadable on a phone
  const telemetry = createTelemetry(shared, !narrow);
  scene.add(swarm.group, ...flightLinks.objects, ...backbone.objects, flock.group, ...telemetry.objects);

  const platformInk = createInk();
  const platformBlur = createBlurMaterial();
  const platforms = createPlatforms(platformInk, platformBlur, narrow ? 0.42 : 0.28);
  const spokes = createLinks(shared, starPairs(platforms.nodes.length));
  scene.add(platforms.group, ...spokes.objects);

  const inks = [mechInk, swarmInk, platformInk];

  /* ---- theme */
  const palette = createPalette(canvas, (colors, dark) => {
    shared.bone.value.copy(colors.bone);
    shared.accent.value.copy(colors.accent);
    for (const ink of inks) ink.paint(colors, dark);
    for (const blur of [swarmBlur, platformBlur]) blur.color.copy(colors.accent);
    flock.paint(colors);
    for (const label of [...mech.labels, ...platforms.labels, ...telemetry.labels]) label.paint(colors);
  });
  palette.paint();

  /* ---- sizing */
  let width = 1;
  let height = 1;
  let pixelRatio = 1;
  let compiled = false;
  const copy: CopyHeights = { first: 0, middle: 0, last: 0 };
  const layout = createLayout();

  const sizeBuffers = () => {
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    // the densely drawn figure needs a finer nib on a small screen, or the detail clots
    for (const ink of inks)
      ink.setSize(
        width,
        height,
        ink === swarmInk ? (narrow ? 0.64 : 0.8) : !narrow ? 1 : ink === mechInk ? 0.64 : 0.82,
      );
    spokes.pointSize.value = 15 * pixelRatio;
    flightLinks.pointSize.value = 9 * pixelRatio;
    backbone.pointSize.value = 13 * pixelRatio;
  };
  const resize = () => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    // render as sharp as the screen shows it, including browser zoom and pinch zoom, up to 3x
    const pinch = window.visualViewport?.scale ?? 1;
    pixelRatio = Math.min((window.devicePixelRatio || 1) * Math.max(1, pinch), 3);
    sizeBuffers();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    updateLayout(layout, camera, height, copy);
    if (compiled) render(0);
  };

  /* ---- animation */
  let time = 0;
  let intro = 0;
  const scroll = createScrollFollower();
  const pointer = createPointerFollower();
  const spin = createSpin();
  const launchPoint = new Vector3();
  const corePoint = new Vector3();
  const cell = (index: number, out: Vector3) => mech.cellPosition(index, out);

  function render(dt: number) {
    time += dt;
    intro = Math.min(1, intro + dt / INTRO_SECONDS);
    const arrive = 1 - Math.pow(1 - intro, 3);
    const progress = scroll.step(dt);
    pointer.step(dt);
    const turn = spin.step(dt);
    palette.tick(dt);
    const phase = getPhases(progress);
    shared.time.value = time;

    // the camera keeps moving for the whole scroll, and swings aside to look into the open casing
    const yaw = mix(-0.08, 0.08, progress) + pointer.current.x * 0.08;
    const distance = CAMERA_DISTANCE + 0.5 - progress * 0.6;
    camera.position.set(
      Math.sin(yaw) * distance,
      LOOK_Y + mix(1.1, 0.8, progress) - pointer.current.y * 0.45,
      Math.cos(yaw) * distance,
    );
    camera.lookAt(0, LOOK_Y, 0);

    /* the figure: assembles on arrival, opens with the scroll, then recedes */
    const casing = Math.max(phase.casing, (1 - arrive) * 0.55);
    const { mech: place } = layout;
    mech.group.visible = phase.handover < 0.999;
    mech.group.position.copy(place.anchor);
    mech.group.position.z -= phase.handover * 3.5;
    mech.group.position.y -= phase.handover * 0.9;
    mech.group.scale.setScalar(place.scale * (1 - phase.casing * 0.5));
    // opened up it is wider, so it also steps away from the copy
    if (layout.portrait) mech.group.position.y += phase.casing * place.scale * 0.35;
    else mech.group.position.x += phase.casing * place.scale * 0.55;
    mech.group.rotation.y =
      Math.sin(time * 0.27) * 0.1 +
      pointer.current.x * 0.32 -
      Math.sin(Math.PI * smooth(0.03, 0.5, progress)) * 0.5 +
      turn;
    mechInk.setOpacity(smooth(0, 0.45, intro + (dt ? 0 : 1)) * (1 - phase.handover));
    // annotations are unreadable on a phone, so only wide screens show them
    const notes =
      (1 - smooth(0.08, 0.2, progress)) * smooth(0.6, 1, intro) + smooth(0.2, 0.3, progress) * (1 - phase.handover);
    mech.update(casing, phase.lids, narrow ? 0 : notes);
    mech.group.updateMatrixWorld(true);

    /* the swarm */
    mech.cellPosition(0, launchPoint).lerp(place.anchor, 0.5);
    corePoint.copy(layout.ring.anchor);
    const frame = {
      time,
      gather: phase.gather,
      anchor: layout.swarm.anchor,
      scale: layout.swarm.scale,
      target: corePoint,
      turn,
    };
    swarm.update({ ...frame, form: phase.swarm, origin: launchPoint });
    swarmInk.setOpacity(smooth(0, 0.5, phase.swarm) * (1 - smooth(0.55, 1, phase.gather)));
    swarmBlur.opacity = 0.14 * swarmInk.fill.uniforms.uOpacity.value;
    flock.update({ ...frame, launch: phase.launch, cell });
    flock.material.opacity = 0.9 * (1 - smooth(0.6, 1, phase.gather));
    const network = smooth(0.7, 1, phase.swarm) * (1 - smooth(0, 0.25, phase.gather));
    flightLinks.update(swarm.nodes, time, network, 0.38);
    backbone.update(swarm.nodes, time, network, 0.72);
    telemetry.update({
      time,
      strength: network,
      nodes: swarm.nodes,
      flock,
      floor: layout.swarm.anchor.y - 2.75 * layout.swarm.scale,
      scale: layout.swarm.scale,
    });

    /* one core, many bodies */
    platforms.update(time, phase.platforms, layout.ring.anchor, layout.ring.scale, pointer.current.x, turn);
    platformInk.setOpacity(smooth(0, 0.3, phase.platforms));
    platformBlur.opacity = 0.14 * smooth(0.4, 1, phase.platforms);
    spokes.update(platforms.nodes, time, smooth(0.55, 1, phase.platforms), 0.55);

    terrain.update(time, phase.gather * 0.7, palette.dark);
    renderer.render(scene, camera);
  }

  // keep it fluid: drop resolution a step if frames are consistently slow
  const loop = createFrameLoop(render, () => {
    if (pixelRatio <= 1) return;
    pixelRatio = Math.max(1, pixelRatio - 0.35);
    sizeBuffers();
  });

  resize();
  // load the label font and compile every material up front so nothing pops in or stutters
  const ready = Promise.all([
    document.fonts.load('500 14px "Geist Mono Variable"'),
    renderer.compileAsync(scene, camera),
  ])
    .catch(() => undefined)
    .then(() => {
      palette.paint();
      compiled = true;
    });

  return {
    ready,
    setProgress: scroll.setGoal,
    setPointer: pointer.set,
    spin: { grab: spin.grab, drag: spin.drag, release: spin.release },
    refreshTheme(immediate) {
      palette.refresh(immediate);
      if (compiled) render(0.0001);
    },
    setCopyHeights(first, middle, last) {
      Object.assign(copy, { first, middle, last });
      resize();
    },
    resize,
    start: loop.start,
    stop: loop.stop,
    dispose() {
      loop.stop();
      scene.traverse((object) => (object as Mesh).geometry?.dispose());
      mech.dispose();
      platforms.dispose();
      swarm.dispose();
      flock.dispose();
      telemetry.labels.forEach((label) => label.dispose());
      [
        ...inks.flatMap((ink) => ink.materials),
        ...flightLinks.materials,
        ...backbone.materials,
        telemetry.material,
        ...spokes.materials,
        swarmBlur,
        platformBlur,
        flock.material,
        terrain.material,
      ].forEach((material) => material.dispose());
      stage.dispose();
    },
  };
}
