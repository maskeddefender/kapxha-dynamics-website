/** The final act: one core linked to many bodies. */
import { ExtrudeGeometry, Group, Object3D, Shape, Vector2, Vector3, type MeshBasicMaterial } from "three";
import { deltaDrone, groundRover, surfaceVessel, xWing } from "../models/airframes";
import { drawn, penLines, type Ink } from "./ink";
import { createLabel } from "./label";
import { createMech } from "./mech";
import { mix, smooth, TAU } from "./math";
import { createAircraft } from "./swarm";

type Body = {
  name: string;
  at: readonly [number, number];
  scale: number;
  tilt: readonly [number, number];
};

const BODIES: readonly Body[] = [
  { name: "UAV", at: [0, 2.35], scale: 0.62, tilt: [0.75, -0.55] },
  { name: "VTOL UAV", at: [2.75, 0.75], scale: 0.64, tilt: [0.25, -0.6] },
  { name: "USV", at: [1.85, -1.95], scale: 0.66, tilt: [0.42, -0.85] },
  { name: "UGV", at: [-1.85, -1.95], scale: 0.68, tilt: [0.36, 0.7] },
  { name: "HUMANOID", at: [-2.75, 0.75], scale: 0.27, tilt: [0.05, 0.3] },
];

/** @param labelSize label height in world units; larger on small screens */
export function createPlatforms(ink: Ink, blur: MeshBasicMaterial, labelSize = 0.28) {
  const group = new Group();

  /* core */
  const hex = new Shape(
    Array.from({ length: 6 }, (_, i) => new Vector2(Math.cos((i / 6) * TAU) * 0.55, Math.sin((i / 6) * TAU) * 0.55)),
  );
  const coreBody = new ExtrudeGeometry(hex, { depth: 0.34, bevelEnabled: false }).translate(0, 0, -0.17);
  const core = new Group();
  core.add(drawn(coreBody, ink));
  const ring = (radius: number, z: number) => {
    const points: number[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const b = ((i + 1) / 6) * TAU;
      points.push(Math.cos(a) * radius, Math.sin(a) * radius, z, Math.cos(b) * radius, Math.sin(b) * radius, z);
    }
    return penLines(points, ink.glow);
  };
  core.add(ring(0.38, 0.19), ring(0.2, 0.2), ring(0.84, 0));
  group.add(core);
  const coreName = createLabel("ARISMONO", 0.34, true);
  coreName.sprite.position.set(0, -1.02, 0.4);
  group.add(coreName.sprite);

  /* bodies */
  const humanoid = createMech(ink, { annotated: false, detailed: false });
  const frames = [deltaDrone, xWing, surfaceVessel, groundRover];
  const bodies = BODIES.map((body, i) => {
    const holder = new Group();
    const craft = i < frames.length ? createAircraft(frames[i](), ink, blur) : null;
    const model: Object3D = craft ? craft.group : humanoid.group;
    model.rotation.set(body.tilt[0], body.tilt[1], 0);
    holder.add(model);
    group.add(holder);
    const label = createLabel(body.name, labelSize);
    group.add(label.sprite);
    return { body, holder, model, craft, label };
  });

  const nodes: Object3D[] = [core, ...bodies.map((item) => item.holder)];
  const home = new Vector3();

  function update(time: number, amount: number, anchor: Vector3, scale: number, pointerX: number, turn = 0) {
    group.visible = amount > 0.001;
    group.position.copy(anchor);
    group.scale.setScalar(scale);
    group.rotation.y = Math.sin(time * 0.22) * 0.1 + pointerX * 0.25 + turn;
    core.rotation.z = time * 0.18;
    core.scale.setScalar(mix(0.3, 1, smooth(0, 0.35, amount)));
    coreName.setOpacity(smooth(0.2, 0.55, amount));
    bodies.forEach(({ body, holder, model, craft, label }, i) => {
      const t = smooth(0.1 + i * 0.07, 0.62 + i * 0.07, amount);
      home.set(body.at[0], body.at[1], 0);
      holder.position.copy(home).multiplyScalar(t);
      holder.position.y += Math.sin(time * 0.9 + i * 1.3) * 0.07 * t;
      holder.visible = t > 0.001;
      model.scale.setScalar(body.scale * mix(0.15, 1, t));
      model.rotation.y = body.tilt[1] + Math.sin(time * 0.4 + i) * 0.16;
      craft?.spin(time * 30 + i);
      // the standing figure reaches lower than the vehicles
      const drop = body.name === "HUMANOID" ? 1.24 : 1.02;
      label.sprite.position.set(body.at[0] * t, body.at[1] * t - drop, 0.4);
      label.setOpacity(smooth(0.6, 1, t));
    });
    // the figure is closed and unannotated here
    humanoid.update(0, 0, 0);
    group.updateMatrixWorld(true);
  }

  return {
    group,
    nodes,
    labels: [coreName, ...bodies.map((item) => item.label)],
    update,
    dispose() {
      humanoid.dispose();
      coreName.dispose();
      bodies.forEach((item) => item.label.dispose());
    },
  };
}
