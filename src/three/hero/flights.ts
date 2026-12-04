/** Who flies where: five flights of different airframes, and how they are linked. */
import { deltaDrone, type Airframe } from "../models/airframes";
import { canardDelta, compactDelta, crossLoiterer, flyingWing, jetDelta } from "../models/loiterers";

export const TYPES = {
  delta: deltaDrone,
  compact: compactDelta,
  jet: jetDelta,
  canard: canardDelta,
  cross: crossLoiterer,
  wing: flyingWing,
} satisfies Record<string, () => Airframe>;

type Spot = readonly [number, number, number];
type Craft = readonly [keyof typeof TYPES, Spot, number];

/** Each flight lists its leader first. Positions are relative to the swarm's anchor. */
const FLIGHTS: readonly (readonly Craft[])[] = [
  // lead flight, closest to the camera
  [
    ["delta", [-0.15, -0.9, 1.5], 0.8],
    ["delta", [-1.5, -0.45, 0.8], 0.46],
    ["compact", [1.35, -0.62, 0.8], 0.46],
    ["compact", [0.02, 0.08, 0.2], 0.4],
  ],
  // upper left: jets
  [
    ["jet", [-2.35, 0.82, -0.2], 0.52],
    ["jet", [-3.25, 0.42, -0.7], 0.32],
    ["compact", [-1.5, 1.42, -0.9], 0.3],
    ["jet", [-2.9, 1.65, -1.4], 0.28],
  ],
  // upper right: foreplane deltas
  [
    ["canard", [2.3, 0.75, -0.4], 0.52],
    ["canard", [3.25, 0.3, -0.8], 0.32],
    ["delta", [1.55, 1.36, -1.1], 0.3],
    ["canard", [3.0, 1.6, -1.5], 0.28],
  ],
  // high and far: tailless wings
  [
    ["wing", [0.15, 1.9, -2.2], 0.42],
    ["wing", [-0.72, 2.34, -2.8], 0.28],
    ["wing", [1.02, 2.4, -2.8], 0.28],
  ],
  // low: loitering scouts either side
  [
    ["cross", [2.3, -1.5, 0.2], 0.46],
    ["cross", [3.35, -0.78, -0.7], 0.3],
    ["cross", [-2.45, -1.15, -0.2], 0.4],
    ["compact", [-3.3, -0.55, -0.9], 0.26],
  ],
];

export const FLEET = FLIGHTS.flatMap((members, flight) =>
  members.map(([type, spot, size], place) => ({ type, spot, size, flight, lead: place === 0 })),
);

export const LEADERS = FLEET.flatMap((member, i) => (member.lead ? [i] : []));

/** Within a flight: every aircraft to its leader, and the followers in a chain. */
export const FLIGHT_LINKS: [number, number][] = FLEET.flatMap((member, i): [number, number][] => {
  if (member.lead) return [];
  const lead = LEADERS[member.flight];
  const previous = i - 1;
  return previous > lead
    ? [
        [lead, i],
        [previous, i],
      ]
    : [[lead, i]];
});

/** Between flights: the leaders form a ring, and each also reaches the lead flight. */
export const BACKBONE: [number, number][] = [
  [LEADERS[0], LEADERS[1]],
  [LEADERS[0], LEADERS[2]],
  [LEADERS[0], LEADERS[3]],
  [LEADERS[0], LEADERS[4]],
  [LEADERS[1], LEADERS[3]],
  [LEADERS[3], LEADERS[2]],
  [LEADERS[2], LEADERS[4]],
];
