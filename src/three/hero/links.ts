/** Network links between objects, with light travelling along each one. */
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, LineSegments, Points, Vector3, type Object3D } from "three";
import { createShader, type SharedUniforms } from "./shader";

const LINE_VERTEX = `attribute float aT; attribute float aPhase; varying float vT; varying float vPhase;
  void main() { vT = aT; vPhase = aPhase; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LINE_FRAGMENT = `uniform vec3 uAccent; uniform float uTime; uniform float uOpacity; uniform float uPulse;
  varying float vT; varying float vPhase;
  void main() {
    float head = fract(uTime * 0.3 + vPhase);
    float pulse = exp(-pow((vT - head) * 9.0, 2.0));
    gl_FragColor = vec4(uAccent, uOpacity + uPulse * pulse * 0.8);
  }`;
const PULSE_VERTEX = `uniform float uSize; void main() { gl_PointSize = uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const PULSE_FRAGMENT = `uniform vec3 uAccent; uniform float uOpacity;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.16, 0.38, d) + 0.35 * pow(max(0.0, 1.0 - d), 2.0);
    gl_FragColor = vec4(uAccent, clamp(a, 0.0, 1.0) * uOpacity);
  }`;

/** Node 0 linked to each of the others: one core, many platforms. */
export const starPairs = (count: number) => Array.from({ length: count - 1 }, (_, i): [number, number] => [0, i + 1]);

const dynamicPositions = (length: number) =>
  new BufferAttribute(new Float32Array(length), 3).setUsage(DynamicDrawUsage);

/** @param packets lights travelling along each link at once */
export function createLinks(shared: SharedUniforms, pairs: [number, number][], packets = 1) {
  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute("position", dynamicPositions(pairs.length * 6));
  lineGeometry.setAttribute("aT", new BufferAttribute(new Float32Array(pairs.flatMap(() => [0, 1])), 1));
  lineGeometry.setAttribute(
    "aPhase",
    new BufferAttribute(new Float32Array(pairs.flatMap((_, n) => [n * 0.37, n * 0.37])), 1),
  );
  const lineOpacity = { value: 0 };
  const strengthUniform = { value: 0 };
  const lineMaterial = createShader(
    { uAccent: shared.accent, uTime: shared.time, uOpacity: lineOpacity, uPulse: strengthUniform },
    LINE_VERTEX,
    LINE_FRAGMENT,
  );
  const lines = new LineSegments(lineGeometry, lineMaterial);
  lines.frustumCulled = false;

  const pulseGeometry = new BufferGeometry();
  pulseGeometry.setAttribute("position", dynamicPositions(pairs.length * packets * 3));
  const pointSize = { value: 14 };
  const pulseMaterial = createShader(
    { uAccent: shared.accent, uSize: pointSize, uOpacity: strengthUniform },
    PULSE_VERTEX,
    PULSE_FRAGMENT,
  );
  const pulses = new Points(pulseGeometry, pulseMaterial);
  pulses.frustumCulled = false;

  const a = new Vector3();
  const b = new Vector3();
  const point = new Vector3();

  /**
   * @param targets objects indexed by the pair list
   * @param strength 0 hides the links · @param bright how visible the line itself is
   */
  function update(targets: Object3D[], time: number, strength: number, bright: number) {
    const ends = lineGeometry.getAttribute("position") as BufferAttribute;
    const dots = pulseGeometry.getAttribute("position") as BufferAttribute;
    pairs.forEach(([i, j], n) => {
      targets[i].getWorldPosition(a);
      targets[j].getWorldPosition(b);
      ends.setXYZ(n * 2, a.x, a.y, a.z);
      ends.setXYZ(n * 2 + 1, b.x, b.y, b.z);
      for (let k = 0; k < packets; k++) {
        point.lerpVectors(a, b, (time * 0.3 + n * 0.37 + k / packets) % 1);
        dots.setXYZ(n * packets + k, point.x, point.y, point.z);
      }
    });
    ends.needsUpdate = true;
    dots.needsUpdate = true;
    lineOpacity.value = bright * strength;
    strengthUniform.value = strength;
    lines.visible = pulses.visible = strength > 0.005;
  }

  return { objects: [lines, pulses], materials: [lineMaterial, pulseMaterial], pointSize, update };
}
