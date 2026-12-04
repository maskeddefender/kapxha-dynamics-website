/**
 * The network drawn around the swarm: wingtip trails, node brackets, radio pings, drop lines to
 * the ground, scouts' sensor footprints and the faint web between the small drones. Everything is
 * rewritten each frame into one line buffer.
 */
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, LineSegments, Vector3, type Object3D } from "three";
import { FLEET, LEADERS } from "./flights";
import type { Flock } from "./flock";
import { createLabel } from "./label";
import { TAU } from "./math";
import { createShader, type SharedUniforms } from "./shader";

const VERTEX = `attribute float aAlpha; attribute float aDash; attribute float aTone;
  varying float vAlpha; varying float vDash; varying float vTone;
  void main() { vAlpha = aAlpha; vDash = aDash; vTone = aTone;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAGMENT = `uniform vec3 uAccent; uniform vec3 uBone; uniform float uOpacity;
  varying float vAlpha; varying float vDash; varying float vTone;
  void main() {
    if (fract(vDash) > 0.58) discard;
    gl_FragColor = vec4(mix(uBone, uAccent, vTone), vAlpha * uOpacity);
  }`;

const CAPACITY = 2600;
/** one tag per flight: its role, and where it sits relative to the leader, in leader sizes */
const ROLES = [
  { text: "LEAD", at: [-1.5, -1.05] },
  { text: "RELAY", at: [-1.9, -1.5] },
  { text: "RELAY", at: [-0.75, 2.05] },
  { text: "OVERWATCH", at: [2.6, 0.8] },
  { text: "SCOUT", at: [-0.2, -1.7] },
] as const;

type Stroke = { alpha: number; endAlpha?: number; accent?: boolean; dashes?: number };

const lineAttribute = (size: number) =>
  new BufferAttribute(new Float32Array(CAPACITY * 2 * size), size).setUsage(DynamicDrawUsage);

export function createTelemetry(shared: SharedUniforms, labelled: boolean) {
  const geometry = new BufferGeometry();
  const position = lineAttribute(3);
  const alpha = lineAttribute(1);
  const dash = lineAttribute(1);
  const tone = lineAttribute(1);
  geometry
    .setAttribute("position", position)
    .setAttribute("aAlpha", alpha)
    .setAttribute("aDash", dash)
    .setAttribute("aTone", tone);
  const opacity = { value: 0 };
  const material = createShader({ uAccent: shared.accent, uBone: shared.bone, uOpacity: opacity }, VERTEX, FRAGMENT);
  const lines = new LineSegments(geometry, material);
  lines.frustumCulled = false;

  const labels = labelled ? ROLES.map((role) => createLabel(role.text, 0.16, true)) : [];

  let count = 0;
  function segment(a: Vector3, b: Vector3, { alpha: from, endAlpha = from, accent = false, dashes = 0 }: Stroke) {
    if (count >= CAPACITY) return;
    const v = count * 2;
    position.setXYZ(v, a.x, a.y, a.z);
    position.setXYZ(v + 1, b.x, b.y, b.z);
    alpha.setX(v, from);
    alpha.setX(v + 1, endAlpha);
    dash.setX(v, 0);
    dash.setX(v + 1, dashes);
    tone.setX(v, accent ? 1 : 0);
    tone.setX(v + 1, accent ? 1 : 0);
    count++;
  }

  const p = new Vector3();
  const q = new Vector3();
  const centre = new Vector3();

  /** A horizontal ring around `centre`. */
  function ring(radius: number, stroke: Stroke, sides = 36) {
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * TAU;
      const b = ((i + 1) / sides) * TAU;
      p.set(centre.x + Math.cos(a) * radius, centre.y, centre.z + Math.sin(a) * radius);
      q.set(centre.x + Math.cos(b) * radius, centre.y, centre.z + Math.sin(b) * radius);
      segment(p, q, stroke);
    }
  }

  /** Corner brackets facing the viewer, as a tracker would draw them. */
  function brackets(half: number, stroke: Stroke) {
    for (const x of [-1, 1]) {
      for (const y of [-1, 1]) {
        p.set(centre.x + x * half, centre.y + y * half * 0.72, centre.z);
        segment(p, q.copy(p).setX(p.x - x * half * 0.34), stroke);
        segment(p, q.copy(p).setY(p.y - y * half * 0.34), stroke);
      }
    }
  }

  type Frame = {
    time: number;
    strength: number;
    nodes: Object3D[];
    flock: Flock;
    floor: number;
    scale: number;
  };

  function update({ time, strength, nodes, flock, floor, scale }: Frame) {
    lines.visible = strength > 0.005;
    opacity.value = strength;
    labels.forEach((label) => label.setOpacity(strength));
    if (!lines.visible) return;
    count = 0;

    // trails off both wingtips
    nodes.forEach((node, i) => {
      if (!node.visible) return;
      for (const side of [-1, 1]) {
        p.set(side * 1.05, 0, -0.82).applyMatrix4(node.matrixWorld);
        q.set(side * 1.05, 0, FLEET[i].lead ? -4.6 : -3.4).applyMatrix4(node.matrixWorld);
        segment(p, q, { alpha: 0.42, endAlpha: 0, dashes: 9 });
      }
    });

    LEADERS.forEach((index, flight) => {
      const node = nodes[index];
      const size = FLEET[index].size * scale;
      centre.setFromMatrixPosition(node.matrixWorld);
      brackets(size * 1.55, { alpha: 0.75, accent: true });
      // a radio ping spreading from each leader
      for (const offset of [0, 0.5]) {
        const t = (time * 0.42 + flight * 0.23 + offset) % 1;
        ring(size * (0.5 + t * 2.3), { alpha: 0.7 * (1 - t), accent: true });
      }
      const [dx, dy] = ROLES[flight].at;
      labels[flight]?.sprite.position.set(centre.x + size * dx, centre.y + size * dy, centre.z + 0.2);
      // where it is over the ground
      p.copy(centre);
      centre.y = floor;
      segment(p, centre, { alpha: 0.34, endAlpha: 0.1, accent: true, dashes: 22 });
      ring(size * 0.75, { alpha: 0.4, accent: true }, 28);
      ring(size * 0.3, { alpha: 0.3, accent: true }, 16);
    });

    // the two scouts sweep the ground beneath them
    FLEET.forEach((member, i) => {
      if (member.type !== "cross" || member.size < 0.35) return;
      p.setFromMatrixPosition(nodes[i].matrixWorld);
      centre.set(p.x + Math.sin(time * 0.8 + i) * 0.45 * scale, floor, p.z);
      const radius = 0.62 * scale;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + time * 0.5;
        q.set(centre.x + Math.cos(a) * radius, floor, centre.z + Math.sin(a) * radius);
        segment(p, q, { alpha: 0.32, endAlpha: 0.12, accent: true });
      }
      ring(radius, { alpha: 0.55, accent: true, dashes: 1 });
    });

    // the web between the small drones, each also dropping a link to the nearest leader now and then
    for (const [i, j] of flock.pairs) {
      const a = Math.min(flock.settled[i], flock.settled[j]);
      if (a > 0) segment(flock.positions[i], flock.positions[j], { alpha: 0.24 * a, accent: true });
    }
    for (let i = 0; i < flock.positions.length; i += 9) {
      if (!flock.settled[i]) continue;
      centre.setFromMatrixPosition(nodes[LEADERS[(i / 9) % LEADERS.length]].matrixWorld);
      segment(flock.positions[i], centre, { alpha: 0.2 * flock.settled[i], accent: true, dashes: 26 });
    }

    geometry.setDrawRange(0, count * 2);
    for (const buffer of [position, alpha, dash, tone]) buffer.needsUpdate = true;
  }

  return { objects: [lines, ...labels.map((label) => label.sprite)], labels, material, update };
}
