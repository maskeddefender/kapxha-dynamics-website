import { ShaderMaterial, type Color, type IUniform } from "three";

/** Uniform objects shared by every custom shader, so one write recolours or re-times them all. */
export type SharedUniforms = {
  bone: IUniform<Color>;
  accent: IUniform<Color>;
  time: IUniform<number>;
};

/** A transparent ShaderMaterial whose fragment colour is converted to the output colour space. */
export function createShader(
  uniforms: Record<string, IUniform>,
  vertexShader: string,
  fragment: string,
  extra: Partial<ShaderMaterial> = {},
) {
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: `${fragment.trimEnd().replace(/\}$/, "")}\n#include <colorspace_fragment>\n}`,
    transparent: true,
    depthWrite: false,
  });
  Object.assign(material, extra);
  return material;
}
