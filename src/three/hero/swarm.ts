/** A mixed swarm that pours out of the launch and forms up in flights of three or four. */
import {
  BufferGeometry,
  CircleGeometry,
  DoubleSide,
  EdgesGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Airframe } from "../models/airframes";
import { FLEET, TYPES } from "./flights";
import { penLines, surface, type Ink } from "./ink";
import { clamp, mix } from "./math";

type Template = {
  body: BufferGeometry;
  edges: Float32Array;
  /** creases of the round parts, drawn lightly so fuselages shade instead of turning solid */
  soft: Float32Array;
  lines?: number[];
  props: Airframe["props"];
};

const ROUND = new Set(["LatheGeometry", "CylinderGeometry", "SphereGeometry", "TorusGeometry"]);

/** Fuses an airframe's parts into one surface and one set of edges, so each aircraft is cheap to draw. */
function createTemplate(frame: Airframe): Template {
  const edges: number[] = [];
  const soft: number[] = [];
  const solids = frame.parts.map((part) => {
    const outline = new EdgesGeometry(part, 22);
    (ROUND.has(part.type) ? soft : edges).push(...(outline.getAttribute("position").array as Float32Array));
    outline.dispose();
    const flat = part.index ? part.toNonIndexed() : part.clone();
    flat.deleteAttribute("uv");
    flat.clearGroups();
    part.dispose();
    return flat;
  });
  const body = mergeGeometries(solids);
  solids.forEach((solid) => solid.dispose());
  return { body, edges: new Float32Array(edges), soft: new Float32Array(soft), lines: frame.lines, props: frame.props };
}

function assemble(template: Template, ink: Ink, blur: MeshBasicMaterial) {
  const group = new Group();
  group.add(surface(template.body, ink.fill));
  if (template.edges.length) group.add(penLines(template.edges, ink.outline));
  if (template.soft.length) group.add(penLines(template.soft, ink.detail));
  if (template.lines) group.add(penLines(template.lines, ink.hair));
  const props = template.props.map(({ at, radius, axis }) => {
    const prop = new Group();
    prop.position.set(...at);
    const disc = new CircleGeometry(radius, 32);
    if (axis === "y") disc.rotateX(-Math.PI / 2);
    const spinner = new Group();
    spinner.add(penLines([-radius, 0, 0, radius, 0, 0], ink.detail));
    prop.add(new Mesh(disc, blur), spinner);
    group.add(prop);
    return { spinner, axis };
  });
  const spin = (angle: number) => {
    for (const { spinner, axis } of props) spinner.rotation[axis] = angle;
  };
  return { group, spin };
}

/** An airframe drawn in ink, with its propellers. */
export const createAircraft = (frame: Airframe, ink: Ink, blur: MeshBasicMaterial) =>
  assemble(createTemplate(frame), ink, blur);

export const createBlurMaterial = () =>
  new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide, opacity: 0 });

export function createSwarm(ink: Ink, blur: MeshBasicMaterial) {
  const group = new Group();
  const templates = new Map(Object.entries(TYPES).map(([name, build]) => [name, createTemplate(build())]));
  const aircraft = FLEET.map((member) => {
    const craft = assemble(templates.get(member.type)!, ink, blur);
    group.add(craft.group);
    return craft;
  });

  type Frame = {
    time: number;
    /** 0 at the launch point, 1 in formation */
    form: number;
    /** 0 in formation, 1 converged on the core */
    gather: number;
    anchor: Vector3;
    scale: number;
    origin: Vector3;
    target: Vector3;
    /** the visitor's drag turn, radians around the formation's own vertical axis */
    turn?: number;
  };

  function update({ time, form, gather, anchor, scale, origin, target, turn = 0 }: Frame) {
    group.visible = form > 0.001 && gather < 0.999;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    aircraft.forEach((craft, i) => {
      const { spot, size, flight } = FLEET[i];
      const phase = i * 1.7;
      // aircraft arrive one after another, the lead flight first
      const delay = (i / FLEET.length) * 0.4;
      const arrived = clamp((form - delay) / (1 - delay));
      const node = craft.group;
      // a flight drifts together; each aircraft adds its own small correction
      const drift = flight * 2.1;
      const ox = spot[0] + Math.sin(time * 0.55 + drift) * 0.11 + Math.sin(time * 1.3 + phase) * 0.035;
      const oz = spot[2] + Math.cos(time * 0.4 + drift) * 0.12;
      node.position.set(
        anchor.x + (ox * cos + oz * sin) * scale,
        anchor.y +
          (spot[1] * 1.14 + Math.sin(time * 0.9 + drift) * 0.08 + Math.sin(time * 1.7 + phase) * 0.025) * scale,
        anchor.z + (oz * cos - ox * sin) * scale,
      );
      node.position.lerpVectors(origin, node.position, arrived);
      node.position.lerp(target, gather);
      node.scale.setScalar(scale * size * mix(0.12, 1, arrived) * mix(1, 0.1, gather));
      node.visible = arrived > 0.001;
      node.rotation.set(
        0.62 - arrived * 0.12 + Math.sin(time * 0.8 + drift) * 0.04,
        -0.62 + turn + Math.sin(time * 0.33 + drift) * 0.07,
        (1 - arrived) * 0.7 * (i % 2 ? 1 : -1) + Math.sin(time * 0.6 + drift) * 0.09,
        "YXZ",
      );
      craft.spin(time * 38 + phase);
    });
    group.updateMatrixWorld(true);
  }

  return {
    group,
    nodes: aircraft.map((craft) => craft.group),
    update,
    dispose() {
      templates.forEach((template) => template.body.dispose());
    },
  };
}
