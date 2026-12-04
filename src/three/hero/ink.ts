/**
 * "Technical drawing" rendering: paper-coloured fills that hide what is behind them, a faint
 * pencil tone, and pen lines with real width. Colours come from the theme.
 */
import { BufferGeometry, Color, DoubleSide, EdgesGeometry, Group, Mesh, ShaderMaterial, type IUniform } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import type { Colors } from "./palette";

const VERTEX = `varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const FRAGMENT = `uniform vec3 uPaper; uniform vec3 uTone; uniform float uShade; uniform float uOpacity;
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    float lit = abs(dot(n, normalize(vec3(0.35, 0.6, 0.72))));
    gl_FragColor = vec4(mix(uPaper, uTone, (1.0 - lit) * uShade), uOpacity);
    #include <colorspace_fragment>
  }`;

const pen = (width: number) => new LineMaterial({ linewidth: width, transparent: true, depthWrite: false });

/** One independently fadeable set of drawing materials. */
export function createInk() {
  const opacity: IUniform<number> = { value: 1 };
  const paper = { value: new Color() };
  const tone = { value: new Color() };
  const shade = { value: 0.3 };

  const fill = new ShaderMaterial({
    uniforms: { uPaper: paper, uTone: tone, uShade: shade, uOpacity: opacity },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });
  const solid = new ShaderMaterial({
    uniforms: { uPaper: tone, uTone: tone, uShade: { value: 0 }, uOpacity: opacity },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    transparent: true,
    side: DoubleSide,
  });
  const outline = pen(1.5);
  const detail = pen(0.85);
  const hair = pen(0.55);
  let hairStrength = 0.5;
  const glow = pen(1.8);
  const lines = [outline, detail, hair, glow];

  return {
    fill,
    solid,
    outline,
    detail,
    hair,
    glow,
    setOpacity(value: number) {
      opacity.value = value;
      outline.opacity = value;
      detail.opacity = value * 0.72;
      hair.opacity = value * hairStrength;
      glow.opacity = value;
    },
    /** `pixels` is the canvas size in CSS pixels, so pen widths are in CSS pixels. */
    setSize(width: number, height: number, weight: number) {
      for (const material of lines) material.resolution.set(width, height);
      outline.linewidth = 1.45 * weight;
      detail.linewidth = 0.85 * weight;
      hair.linewidth = 0.62 * weight;
      glow.linewidth = 1.9 * weight;
    },
    paint(colors: Colors, dark: boolean) {
      paper.value.copy(colors.paper);
      tone.value.copy(colors.bone);
      // mixing happens in linear light, where a little white on black reads much brighter
      shade.value = dark ? 0.04 : 0.26;
      outline.color.copy(colors.bone);
      detail.color.copy(colors.bone);
      hair.color.copy(colors.bone);
      // white micro-lines glare on black sooner than black ones do on paper
      hairStrength = dark ? 0.34 : 0.5;
      hair.opacity = opacity.value * hairStrength;
      glow.color.copy(colors.accent);
    },
    materials: [fill, solid, ...lines],
  };
}

export type Ink = ReturnType<typeof createInk>;

/** Pen lines from a flat list of segment end points [x1,y1,z1, x2,y2,z2, …]. */
export function penLines(points: number[] | Float32Array, material: LineMaterial) {
  const geometry = new LineSegmentsGeometry();
  geometry.setPositions(points);
  const lines = new LineSegments2(geometry, material);
  lines.frustumCulled = false;
  return lines;
}

/**
 * A surface of "paper" or solid ink. All surfaces are drawn before any pen line: lines don't write
 * depth, so a surface drawn after one would paint straight over it.
 */
export function surface(geometry: BufferGeometry, material: ShaderMaterial) {
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = -1;
  return mesh;
}

/** A solid drawn as a technical drawing: hidden-line fill plus its hard edges. */
export function drawn(geometry: BufferGeometry, ink: Ink, threshold = 22) {
  const group = new Group();
  const edges = new EdgesGeometry(geometry, threshold);
  group.add(surface(geometry, ink.fill), penLines(edges.getAttribute("position").array as Float32Array, ink.outline));
  edges.dispose();
  return group;
}
