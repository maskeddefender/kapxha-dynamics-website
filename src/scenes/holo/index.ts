import type { SystemMedia } from "../../content/site";
import { interceptorScene } from "./interceptor";
import { roverScene } from "./rover";
import type { HoloScene } from "./space";
import { swarmScene } from "./swarm";

export { bodyScenes } from "./bodies";
export { coreScene } from "./core";
export type { HoloScene } from "./space";

/** The header scene of each system page. */
export const systemScenes: Record<SystemMedia, HoloScene> = {
  interceptor: interceptorScene,
  rover: roverScene,
  swarm: swarmScene,
};
