/** The drafting sheet around the figure: dials, text blocks, rulers and callouts. */
import { arc, dashed, notes, rect, closed, rings, ticks, type Point, type Stroke } from "./draw";

type Note = { text: string; at: Point; accent?: boolean };

export const NOTES: { hair: Stroke[]; leaders: Stroke[]; labels: Note[] } = {
  hair: [
    // dial between the left arm and the waist
    ...rings(268, 790, 30, 22, 6),
    ...ticks(268, 790, 24, 30, 28),
    arc(268, 790, 38, -0.4, 1.9),
    // text blocks beside the legs and over the right shoulder
    ...notes(236, 846, 118, 9),
    ...notes(238, 944, 96, 4),
    ...notes(742, 902, 92, 5),
    ...notes(900, 200, 110, 3),
    // framed detail box on the right
    closed(rect(736, 752, 108, 92)),
    ...rings(790, 798, 26, 14),
    ...ticks(790, 798, 28, 36, 12),
    // rulers along the dimension lines
    ...ticks(528, 516, 150, 160, 72),
    ...Array.from({ length: 27 }, (_, i): Stroke => [
      [10, 680 + i * 10],
      [i % 5 === 0 ? 26 : 18, 680 + i * 10],
    ]),
    ...Array.from({ length: 38 }, (_, i): Stroke => [
      [1072, 710 + i * 10],
      [i % 5 === 0 ? 1056 : 1064, 710 + i * 10],
    ]),
    // overall width
    ...dashed([140, 120], [300, 120]),
    ...dashed([860, 120], [920, 120]),
    // construction circles behind the shoulders
    arc(238, 470, 92, 2.4, 4.9),
    arc(818, 470, 92, -1.75, 0.75),
  ],
  leaders: [
    [
      [598, 160],
      [650, 96],
      [846, 96],
    ],
    [
      [1022, 872],
      [996, 648],
      [996, 622],
    ],
  ],
  labels: [
    { text: "PERCEPTION", at: [948, 96] },
    { text: "ACTION", at: [996, 596] },
    { text: "// V.4.6", at: [88, 368] },
  ],
};
