/** Builds the armoured humanoid from its plates, and opens its casing. */
import { ExtrudeGeometry, Group, Path, Shape, ShapeGeometry, Vector2, Vector3, type BufferGeometry } from "three";
import {
  boltCircle,
  circle as disc,
  closed,
  dashed,
  hatch,
  inset,
  rect,
  rings,
  rungs,
  screw,
  ticks,
} from "../blueprint/draw";
import { detailFor } from "../blueprint/mechDetail";
import { FRAME } from "../blueprint/mechFrame";
import { CENTRE_X, CENTRE_Y, CORE, GUIDES, MAST, PLATES, POD, type Plate, type Point } from "../blueprint/mechPlates";
import { NOTES } from "../blueprint/mechNotes";
import { drawn, penLines, surface, type Ink } from "./ink";
import { createLabel, type Label } from "./label";
import { clamp, smooth, TAU } from "./math";

/** Drawing pixels per world unit. */
const UNIT = 200;
const x = (px: number, side = 1) => (side * (px - CENTRE_X)) / UNIT;
const y = (py: number) => (CENTRE_Y - py) / UNIT;

const shapeOf = (points: readonly Point[], side: number) =>
  new Shape(points.map(([px, py]) => new Vector2(x(px, side), y(py))));

/** Segment pairs along an open polyline on a plane at depth `z`. */
function polyline(points: readonly Point[], side: number, z: number, out: number[]) {
  for (let i = 0; i < points.length - 1; i++) {
    out.push(x(points[i][0], side), y(points[i][1]), z, x(points[i + 1][0], side), y(points[i + 1][1]), z);
  }
}

const strokes = (list: readonly (readonly Point[])[], side: number, z: number, out: number[]) => {
  for (const line of list) polyline(line, side, z, out);
};

function circle(cx: number, cy: number, radius: number, side: number, z: number, out: number[], sides = 28) {
  const ring: Point[] = Array.from({ length: sides + 1 }, (_, i) => [
    cx + Math.cos((i / sides) * TAU) * radius,
    cy + Math.sin((i / sides) * TAU) * radius,
  ]);
  polyline(ring, side, z, out);
}

/** Corners of the hexagonal core at a given radius, in drawing pixels. */
const hex = (radius: number) =>
  Array.from({ length: 6 }, (_, i): Point => [
    CORE.x + Math.cos((i / 6) * TAU + TAU / 12) * radius,
    CORE.y + Math.sin((i / 6) * TAU + TAU / 12) * radius,
  ]);

/** sideways travel of the opening casing, as a share of the drawn offset: keeps the hands in frame */
const SPREAD = 0.84;

type Moving = { group: Group; open: Vector3; delay: number };

/**
 * @param annotated include the drafting guides and labels around the figure
 * @param detailed include the minute linework and inner frame; off where the figure is drawn small
 */
export function createMech(ink: Ink, { annotated = true, detailed = true } = {}) {
  const group = new Group();
  const moving: Moving[] = [];
  const disposables: BufferGeometry[] = [];

  function addPlate(plate: Plate, side: number, delay: number) {
    const part = new Group();
    const depth = plate.depth / UNIT;
    const front = plate.z / UNIT + depth / 2;
    const body = new ExtrudeGeometry(shapeOf(plate.outline, side), { depth, bevelEnabled: false });
    body.translate(0, 0, plate.z / UNIT - depth / 2);
    part.add(drawn(body, ink));

    const fine: number[] = [];
    for (const line of plate.lines ?? []) polyline(line, side, front + 0.004, fine);
    for (const [cx, cy, r] of plate.circles ?? []) circle(cx, cy, r, side, front + 0.005, fine);
    const micro: number[] = [];
    const accents: number[] = [];
    if (detailed) {
      const extra = detailFor(plate);
      strokes(extra.fine, side, front + 0.003, fine);
      strokes(extra.hair, side, front + 0.002, micro);
      strokes(extra.glow, side, front + 0.008, accents);
    }
    if (fine.length) part.add(penLines(fine, ink.detail));
    if (micro.length) part.add(penLines(micro, ink.hair));
    for (const area of plate.ink ?? []) {
      const patch = new ShapeGeometry(shapeOf(area, side)).translate(0, 0, front + 0.006);
      disposables.push(patch);
      part.add(surface(patch, ink.solid));
    }
    const lit = accents;
    for (const line of plate.glow ?? []) polyline(line, side, front + 0.009, lit);
    if (lit.length) part.add(penLines(lit, ink.glow));

    group.add(part);
    moving.push({
      group: part,
      open: new Vector3((side * plate.open[0] * SPREAD) / UNIT, -plate.open[1] / UNIT, plate.open[2] / UNIT),
      delay,
    });
    return part;
  }

  /* ---- the inner frame, just behind the armour's front faces */
  if (detailed) {
    FRAME.forEach((member, i) => {
      for (const side of member.mirror ? [1, -1] : [1]) {
        const part = new Group();
        const lines: number[] = [];
        strokes(member.strokes, side, -0.1, lines);
        part.add(penLines(lines, ink.detail));
        group.add(part);
        moving.push({
          group: part,
          open: new Vector3((side * member.open[0] * SPREAD) / UNIT, -member.open[1] / UNIT, member.open[2] / UNIT),
          delay: (i % 4) * 0.03,
        });
      }
    });
  }

  PLATES.forEach((plate, i) => {
    const delay = (i % 7) * 0.025;
    addPlate(plate, 1, delay);
    if (plate.mirror) addPlate(plate, -1, delay);
  });
  addPlate(MAST, 1, 0.1);

  /* ---- shoulder pods: box, open cells, and a hinged lid */
  const pods = [1, -1].map((side) => {
    const part = addPlate({ outline: POD.outline, depth: POD.depth, z: POD.z, open: POD.open }, side, 0.05);
    const front = (POD.z + POD.depth / 2) / UNIT;
    const cells: number[] = [];
    for (const [cx, cy] of POD.cells) {
      circle(cx, cy, POD.cellRadius, side, front + 0.006, cells, 18);
      circle(cx, cy, 5, side, front + 0.007, cells, 8);
    }
    part.add(penLines(cells, ink.detail));
    if (detailed) {
      const micro: number[] = [];
      for (const [cx, cy] of POD.cells) {
        strokes([...rings(cx, cy, 10), ...ticks(cx, cy, 5, 10, 6)], side, front + 0.005, micro);
      }
      // bolted frame, a vented cap and a shaded side bracket
      strokes([inset(POD.outline, 7)], side, front + 0.004, micro);
      strokes(rungs([668, 164], [792, 177], [667, 173], [791, 186], 17), side, front + 0.004, micro);
      strokes(
        [...screw(668, 176, 3.5), ...screw(786, 189, 3.5), ...screw(657, 356, 3.5), ...screw(776, 369, 3.5)],
        side,
        front + 0.005,
        micro,
      );
      strokes(
        hatch(
          [
            [786, 186],
            [796, 188],
            [784, 374],
            [776, 372],
          ],
          4,
          40,
        ),
        side,
        front + 0.004,
        micro,
      );
      part.add(penLines(micro, ink.hair));
    }
    // lid hinged along the pod's top edge
    const hinge = new Group();
    const [topLeft, topRight] = POD.outline;
    hinge.position.set(0, y((topLeft[1] + topRight[1]) / 2), front + 0.03);
    const outline = shapeOf(POD.outline, side);
    const hole = new Path(
      POD.outline.map(([px, py]) => new Vector2(x(px + (px < 724 ? 12 : -12), side), y(py + (py < 270 ? 12 : -12)))),
    );
    outline.holes.push(hole);
    const frame = new ExtrudeGeometry(outline, { depth: 0.04, bevelEnabled: false }).translate(0, -hinge.position.y, 0);
    hinge.add(drawn(frame, ink));
    part.add(hinge);
    return { part, hinge, side, front };
  });

  /* ---- hexagonal core */
  const core = new Group();
  const coreDepth = CORE.depth / UNIT;
  const coreFront = CORE.z / UNIT + coreDepth / 2;
  const coreBody = new ExtrudeGeometry(shapeOf(hex(CORE.radius), 1), { depth: coreDepth, bevelEnabled: false });
  coreBody.translate(0, 0, CORE.z / UNIT - coreDepth / 2);
  core.add(drawn(coreBody, ink));
  const eye = new ShapeGeometry(shapeOf(hex(26), 1)).translate(0, 0, coreFront + 0.008);
  disposables.push(eye);
  core.add(surface(eye, ink.solid));
  const ring: number[] = [];
  polyline([...hex(48), hex(48)[0]], 1, coreFront + 0.01, ring);
  polyline([...hex(34), hex(34)[0]], 1, coreFront + 0.011, ring);
  core.add(penLines(ring, ink.glow));
  if (detailed) {
    const marks: number[] = [];
    strokes(
      [closed(hex(57)), disc(CORE.x, CORE.y, 17), ...ticks(CORE.x, CORE.y, 49, 56, 36)],
      1,
      coreFront + 0.006,
      marks,
    );
    strokes(
      hex(55).flatMap(([cx, cy]) => screw(cx, cy, 3)),
      1,
      coreFront + 0.007,
      marks,
    );
    core.add(penLines(marks, ink.detail));
  }
  group.add(core);
  moving.push({ group: core, open: new Vector3(0, -CORE.open[1] / UNIT, CORE.open[2] / UNIT), delay: 0.12 });

  /* ---- the board revealed behind the casing */
  const board = new Group();
  const traces: number[] = [];
  for (let i = -3; i <= 3; i++) {
    polyline(
      [
        [528 + i * 18, 430],
        [528 + i * 18, 470],
        [528 + i * 34, 500],
        [528 + i * 34, 560],
        [528 + i * 22, 600],
        [528 + i * 22, 632],
      ],
      1,
      0.02,
      traces,
    );
    circle(528 + i * 18, 430, 4, 1, 0.02, traces, 8);
  }
  board.add(penLines(traces, ink.detail));
  if (detailed) {
    const micro: number[] = [];
    strokes(
      [
        closed(rect(454, 424, 148, 216)),
        closed(rect(462, 432, 132, 200)),
        ...rungs([480, 486], [480, 560], [486, 486], [486, 560], 11),
        ...rungs([570, 486], [570, 560], [576, 486], [576, 560], 11),
        ...[0, 1, 2, 3].flatMap((i) => [
          closed(rect(468 + i * 32, 572, 20, 12)),
          closed(rect(468 + i * 32, 450, 20, 9)),
        ]),
        ...boltCircle(528, 612, 12, 6, 2),
        ...rings(528, 612, 7),
      ],
      1,
      0.03,
      micro,
    );
    board.add(penLines(micro, ink.hair));
  }
  const chip = new ExtrudeGeometry(
    shapeOf(
      [
        [486, 486],
        [570, 486],
        [570, 560],
        [486, 560],
      ],
      1,
    ),
    { depth: 0.06, bevelEnabled: false },
  );
  board.add(drawn(chip, ink));
  const chipGlow: number[] = [];
  polyline(
    [
      [498, 498],
      [558, 498],
      [558, 548],
      [498, 548],
      [498, 498],
    ],
    1,
    0.075,
    chipGlow,
  );
  board.add(penLines(chipGlow, ink.glow));
  group.add(board);

  /* ---- drafting guides and labels; they stay put while the figure opens */
  const callouts = new Group();
  group.add(callouts);
  const guides: number[] = [];
  if (annotated) {
    for (const line of GUIDES) polyline(line, 1, 0, guides);
    group.add(penLines(guides, ink.detail));
    const field: number[] = [];
    strokes(NOTES.hair, 1, -0.2, field);
    strokes(
      [...dashed([CENTRE_X, 70], [CENTRE_X, 1320], 26, 9), ...dashed([300, 516], [756, 516], 5, 9)],
      1,
      -0.2,
      field,
    );
    group.add(penLines(field, ink.hair));
    const leaders: number[] = [];
    strokes(NOTES.leaders, 1, 0.55, leaders);
    callouts.add(penLines(leaders, ink.detail));
  }
  const labels: Label[] = [];
  const label = (text: string, px: number, py: number, height: number, accent = false) => {
    const created = createLabel(text, height, accent);
    created.sprite.position.set(x(px), y(py), 0.9);
    if (annotated) {
      group.add(created.sprite);
      labels.push(created);
    }
    return created;
  };
  label("SYSTEM STATUS: ONLINE", -46, 334, 0.17, true);
  label("COGNITIVE CORE", 948, 318, 0.2);
  for (const note of NOTES.labels) label(note.text, note.at[0], note.at[1], 0.15, note.accent);
  const coreName = label("ARISMONO", 528, 640, 0.24, true);

  const open = new Vector3();
  const cell = new Vector3();

  return {
    group,
    labels,
    /** @param casing 0 closed to 1 fully open · @param lids 0 to 1 · @param labelAlpha annotation strength */
    update(casing: number, lids: number, labelAlpha: number) {
      for (const item of moving) {
        const amount = smooth(item.delay, item.delay + 0.8, casing);
        item.group.position.copy(open.copy(item.open).multiplyScalar(amount));
      }
      core.rotation.z = casing * (TAU / 6);
      board.visible = casing > 0.02;
      for (const pod of pods) pod.hinge.rotation.x = -1.9 * lids;
      for (const item of labels) item.setOpacity(labelAlpha);
      // a leader line without its label would point at nothing
      callouts.visible = labelAlpha > 0.35;
      if (annotated) coreName.setOpacity(labelAlpha * smooth(0.5, 0.9, casing));
    },
    /** World position of launch cell `index`, spread across both pods. */
    cellPosition(index: number, out: Vector3) {
      const pod = pods[index % 2];
      const [cx, cy] = POD.cells[clamp(Math.floor(index / 2), 0, POD.cells.length - 1)];
      cell.set(x(cx, pod.side), y(cy), pod.front + 0.05);
      return out.copy(cell).add(pod.part.position).applyMatrix4(group.matrixWorld);
    },
    dispose() {
      disposables.forEach((geometry) => geometry.dispose());
      labels.forEach((item) => item.dispose());
    },
  };
}
