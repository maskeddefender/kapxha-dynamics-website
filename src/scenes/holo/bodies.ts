/** One turntable per kind of platform ARISMONO is designed to drive. */
import { circle, delta, draw, humanoid, polarGround, rover, vessel, type Wire } from "./models";
import { TAU, type HoloScene, type Vec } from "./space";

function turntable(name: string, model: Wire, size: number, lift: number): HoloScene {
  return {
    alt: `${name}, drawn in wireframe on a turntable and linked to the ARISMONO core.`,
    extent: [1.25, 0.95],
    pitch: 0.4,
    stillAt: 1,
    paint(space, t) {
      polarGround(space, -0.55, 1.05, 0.13);
      const at: Vec = [0, lift + Math.sin(t * 1.4) * 0.015, 0];
      draw(space, model, { at, size, yaw: t * 0.45 + 0.6 }, "bone", 0.9, 1.1);
      // the core above it, feeding commands down
      const core: Vec = [0, 0.74, 0];
      for (const axis of ["x", "y", "z"] as const) space.path(circle(core, 0.075, axis, 18), "accent", 0.9);
      space.dot(core, 2.6, "accent", 1);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * TAU + t * 0.45;
        const foot: Vec = [Math.cos(a) * 0.42, lift, Math.sin(a) * 0.42];
        space.line(core, foot, "accent", 0.2);
        const k = (t * 0.8 + i / 4) % 1;
        space.dot([foot[0] * k, core[1] + (foot[1] - core[1]) * k, foot[2] * k], 2, "accent", 1 - k * 0.5);
      }
      const scan = ((t * 0.5) % 1) * 1.1 - 0.55;
      space.path(circle([0, scan, 0], 0.88, "y", 48), "accent", 0.4);
    },
  };
}

/** Keyed by the platform codes in the site content. */
export const bodyScenes: Record<string, HoloScene> = {
  UAV: turntable("An aerial vehicle", delta, 0.78, 0),
  UGV: turntable("A ground vehicle", rover, 0.78, -0.12),
  USV: turntable("A surface vessel", vessel, 0.82, -0.28),
  ROBOTICS: turntable("A humanoid robot", humanoid, 0.62, -0.03),
};
