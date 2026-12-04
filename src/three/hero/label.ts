/** Monospace drafting labels, drawn to a canvas texture so they live inside the 3D scene. */
import { CanvasTexture, LinearFilter, Sprite, SpriteMaterial, SRGBColorSpace } from "three";
import type { Colors } from "./palette";

const SCALE = 4;
const FONT = '500 14px "Geist Mono Variable", ui-monospace, monospace';

export function createLabel(text: string, worldHeight: number, accent = false) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  context.font = FONT;
  const width = Math.ceil(context.measureText(text).width + text.length * 2.4 + 8);
  canvas.width = width * SCALE;
  canvas.height = 22 * SCALE;

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  const material = new SpriteMaterial({ map: texture, transparent: true, depthWrite: false, depthTest: false });
  const sprite = new Sprite(material);
  sprite.scale.set((worldHeight * width) / 22, worldHeight, 1);

  function paint(colors: Colors) {
    context.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    context.clearRect(0, 0, width, 22);
    context.font = FONT;
    context.textBaseline = "middle";
    context.fillStyle = `#${(accent ? colors.accent : colors.bone).getHexString()}`;
    let x = 4;
    for (const char of text) {
      context.fillText(char, x, 12);
      x += context.measureText(char).width + 2.4;
    }
    texture.needsUpdate = true;
  }

  return {
    sprite,
    paint,
    setOpacity: (value: number) => {
      material.opacity = value;
      sprite.visible = value > 0.01;
    },
    dispose: () => {
      texture.dispose();
      material.dispose();
    },
  };
}

export type Label = ReturnType<typeof createLabel>;
