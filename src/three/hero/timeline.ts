/** How scroll progress turns into the stages of the story, and how the scene eases toward it. */
import { clamp, smooth } from "./math";

export function getPhases(progress: number) {
  return {
    /** the armour casing opens */
    casing: smooth(0.04, 0.33, progress),
    /** the shoulder pod lids lift */
    lids: smooth(0.14, 0.27, progress),
    /** nano drones stream out of the pods, 0–1 */
    launch: smooth(0.2, 0.52, progress),
    /** the figure recedes as the swarm takes over */
    handover: smooth(0.33, 0.47, progress),
    /** the delta-wing formation assembles */
    swarm: smooth(0.28, 0.48, progress),
    /** the swarm converges on the core */
    gather: smooth(0.6, 0.8, progress),
    /** one core, many platforms */
    platforms: smooth(0.63, 0.93, progress),
  };
}

/** Critically damped follower: the scene accelerates and settles instead of stepping with the scroll. */
export function createScrollFollower() {
  let goal = 0;
  let value = 0;
  let speed = 0;
  return {
    setGoal(next: number) {
      goal = clamp(next);
    },
    /** With `dt` of 0 (a static redraw) it jumps straight to the goal. */
    step(dt: number) {
      if (dt) {
        speed += ((goal - value) * 64 - speed * 16) * dt;
        value += speed * dt;
      } else {
        value = goal;
        speed = 0;
      }
      return clamp(value);
    },
  };
}

/** Pointer position (-0.5–0.5 on each axis), eased so the camera never jerks. */
export function createPointerFollower() {
  const current = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  return {
    current,
    set(x: number, y: number) {
      target.x = x;
      target.y = y;
    },
    step(dt: number) {
      const amount = Math.min(1, dt * 3);
      current.x += (target.x - current.x) * amount;
      current.y += (target.y - current.y) * amount;
    },
  };
}
