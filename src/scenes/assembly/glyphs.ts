/** Size of a pre-drawn glyph, in CSS pixels. */
export const GLYPH = 28;

/** Draws one glyph centred on a 2x-resolution offscreen canvas. */
function draw(color: string, paint: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = GLYPH * 2;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  c.translate(GLYPH / 2, GLYPH / 2);
  c.strokeStyle = c.fillStyle = color;
  c.lineWidth = 1.4;
  c.lineCap = "round";
  paint(c);
  return canvas;
}

const quadcopter = (c: CanvasRenderingContext2D) => {
  c.beginPath();
  c.moveTo(-8, -8);
  c.lineTo(8, 8);
  c.moveTo(8, -8);
  c.lineTo(-8, 8);
  c.stroke();
  for (const [x, y] of [
    [-8, -8],
    [8, -8],
    [-8, 8],
    [8, 8],
  ]) {
    c.beginPath();
    c.arc(x, y, 4, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillRect(-2.5, -2.5, 5, 5);
};

const deltaWing = (c: CanvasRenderingContext2D) => {
  c.beginPath();
  c.moveTo(11, 0);
  c.lineTo(-9, -10);
  c.lineTo(-5, 0);
  c.lineTo(-9, 10);
  c.closePath();
  c.fill();
};

const fixedWing = (c: CanvasRenderingContext2D) => {
  c.beginPath();
  c.moveTo(-11, 0);
  c.lineTo(11, 0);
  c.moveTo(2, -11);
  c.lineTo(-1, 0);
  c.lineTo(2, 11);
  c.moveTo(-9, -4);
  c.lineTo(-10, 0);
  c.lineTo(-9, 4);
  c.stroke();
};

const humanoid = (c: CanvasRenderingContext2D) => {
  c.beginPath();
  c.arc(0, -9, 2.6, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(0, -6);
  c.lineTo(0, 3);
  c.moveTo(-6, -1);
  c.lineTo(0, -4);
  c.lineTo(6, -1);
  c.moveTo(0, 3);
  c.lineTo(-4, 11);
  c.moveTo(0, 3);
  c.lineTo(4, 11);
  c.stroke();
};

/** Index of the humanoid in `drawGlyphs`: it stays upright while aircraft turn to their heading. */
export const UPRIGHT = 3;

/** Small silhouettes in one colour: quadcopter, delta wing, fixed wing, humanoid. */
export const drawGlyphs = (color: string) =>
  [quadcopter, deltaWing, fixedWing, humanoid].map((paint) => draw(color, paint));
