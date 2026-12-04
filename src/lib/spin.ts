/**
 * The visitor's drag turn: follows the drag, coasts on release, and once left alone eases back to
 * the nearest whole turn so the designed composition returns.
 */
export function createSpin() {
  const FULL = Math.PI * 2;
  let angle = 0;
  let velocity = 0;
  let pending = 0;
  let held = false;
  let idle = 0;
  return {
    get angle() {
      return angle;
    },
    grab() {
      held = true;
      velocity = 0;
      pending = 0;
    },
    /** adds a turn in radians */
    drag(turn: number) {
      pending += turn;
    },
    release() {
      held = false;
      idle = 0;
    },
    step(dt: number) {
      if (!dt) return angle;
      if (held) {
        angle += pending;
        // a smoothed reading of the drag speed, for the throw on release
        velocity += (pending / dt - velocity) * Math.min(1, dt * 12);
        pending = 0;
        return angle;
      }
      angle += velocity * dt;
      velocity *= Math.exp(-dt * 2.2);
      idle += dt;
      if (idle > 2.5 && Math.abs(velocity) < 0.25) {
        const home = Math.round(angle / FULL) * FULL;
        angle += (home - angle) * Math.min(1, dt * 1.6);
        if (Math.abs(home - angle) < 0.0005) angle = home;
      }
      return angle;
    },
  };
}
