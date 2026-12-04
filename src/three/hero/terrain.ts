/** The rolling wire-mesh ground. Its motion is computed entirely in the vertex shader. */
import { BufferAttribute, BufferGeometry, LineSegments } from "three";
import { createShader, type SharedUniforms } from "./shader";

const VERTEX = `uniform float uFlow; varying float vHeat; varying float vFade;
  void main() {
    vec3 p = position;
    float z = p.z - uFlow;
    float h = sin(p.x * 0.27 + z * 0.11) * 0.62 + sin(z * 0.36 + p.x * 0.12) * 0.5 + sin(p.x * 0.68 - z * 0.5) * 0.2;
    p.y = -3.7 + h;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vHeat = smoothstep(0.15, 1.05, h);
    vFade = (1.0 - smoothstep(14.0, 40.0, -mv.z)) * (1.0 - smoothstep(18.0, 30.0, abs(p.x)));
    gl_Position = projectionMatrix * mv;
  }`;
const FRAGMENT = `uniform vec3 uBone; uniform vec3 uAccent; uniform float uOpacity; varying float vHeat; varying float vFade;
  void main() {
    gl_FragColor = vec4(mix(uBone, uAccent, vHeat), uOpacity * vFade);
  }`;

/** Line-segment pairs for a flat grid; columns are drawn sparsely to read as contour lines. */
function gridSegments(columns: number, rows: number) {
  const points: number[] = [];
  const vertex = (c: number, r: number) => points.push(-30 + (c / (columns - 1)) * 60, 0, -30 + (r / (rows - 1)) * 39);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns - 1; c++) {
      vertex(c, r);
      vertex(c + 1, r);
    }
  for (let r = 0; r < rows - 1; r++)
    for (let c = 0; c < columns; c += 4) {
      vertex(c, r);
      vertex(c, r + 1);
    }
  return new Float32Array(points);
}

export function createTerrain(shared: SharedUniforms, narrow: boolean) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(gridSegments(narrow ? 96 : 150, narrow ? 30 : 40), 3));

  const flow = { value: 0 };
  const opacity = { value: 0.5 };
  const material = createShader(
    { uBone: shared.bone, uAccent: shared.accent, uFlow: flow, uOpacity: opacity },
    VERTEX,
    FRAGMENT,
  );
  const object = new LineSegments(geometry, material);
  object.frustumCulled = false;

  function update(time: number, morph: number, dark: boolean) {
    flow.value = time * 1.35;
    opacity.value = (dark ? 0.34 : 0.62) * (1 - morph * 0.4);
  }

  return { object, material, update };
}
