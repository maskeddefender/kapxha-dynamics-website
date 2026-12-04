/** Where each act of the story sits, so it never collides with the copy on any screen shape. */
import { Vector3, type PerspectiveCamera } from "three";

/** Camera aim height and nominal distance, in world units. */
export const LOOK_Y = 0.6;
export const CAMERA_DISTANCE = 12;

/** Pixels kept clear at the top for the site header. */
const HEADER_CLEARANCE = 80;

/** Sizes of each act at scale 1, in world units. */
const MECH = { width: 5.5, height: 6.6 };
const SWARM = { width: 7.9, height: 5.4 };
const RING = { width: 7.6, height: 6.2 };

/** Pixel heights of the copy under the first, middle and last chapters (used on portrait screens). */
export type CopyHeights = { first: number; middle: number; last: number };

export type Placement = { anchor: Vector3; scale: number };
export type Layout = { mech: Placement; swarm: Placement; ring: Placement; portrait: boolean };

const placement = (): Placement => ({ anchor: new Vector3(), scale: 1 });

export function createLayout(): Layout {
  return { mech: placement(), swarm: placement(), ring: placement(), portrait: false };
}

export function updateLayout(layout: Layout, camera: PerspectiveCamera, height: number, copy: CopyHeights) {
  const halfHeight = Math.tan((camera.fov * Math.PI) / 360) * CAMERA_DISTANCE;
  const halfWidth = halfHeight * camera.aspect;
  const { mech, swarm, ring } = layout;
  layout.portrait = camera.aspect <= 1.05;

  if (!layout.portrait) {
    // landscape: graphic to the right of the copy
    const place = (target: Placement, size: { width: number; height: number }, centre: number, lift: number) => {
      target.scale = Math.min((halfHeight * 1.72) / size.height, (halfWidth * 1.02) / size.width);
      target.anchor.set(halfWidth * centre, LOOK_Y + halfHeight * lift, 0);
    };
    place(mech, MECH, 0.47, -0.06);
    place(swarm, SWARM, 0.45, 0.06);
    place(ring, RING, 0.42, -0.03);
    return;
  }

  // portrait: fit each act into the band between the header and its copy
  const unitsPerPixel = (2 * halfHeight) / height;
  const place = (target: Placement, size: { width: number; height: number }, copyPixels: number, spill: number) => {
    const top = HEADER_CLEARANCE;
    const bottom = Math.max(top + 120, height - (copyPixels || height * 0.45) - 6);
    target.scale = Math.min(((bottom - top) * unitsPerPixel) / size.height, (halfWidth * spill) / size.width);
    target.anchor.set(0, LOOK_Y + (height / 2 - (top + bottom) / 2) * unitsPerPixel, 0);
  };
  place(mech, MECH, copy.first, 2.05);
  place(swarm, SWARM, copy.middle, 2.0);
  place(ring, RING, copy.last, 1.9);
}
