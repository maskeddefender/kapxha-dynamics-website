/**
 * Each system's "How it works" player: its technical drawing (public/systems/) with one point of
 * focus per capability, as fractions of the drawing: [centre x, centre y, half-width].
 */
import type { System, SystemMedia } from "../../content/site";
import { drawingStory, type Focus } from "./drawing";
import type { Story } from "./kit";

const FOCUS: Record<SystemMedia, readonly Focus[]> = {
  mind: [
    [0.29, 0.27, 0.1],
    [0.18, 0.2, 0.07],
    [0.48, 0.55, 0.09],
    [0.75, 0.86, 0.08],
  ],
  interceptor: [
    [0.37, 0.45, 0.14],
    [0.6, 0.3, 0.08],
    [0.76, 0.55, 0.07],
    [0.5, 0.48, 0.2],
  ],
  rover: [
    [0.48, 0.6, 0.17],
    [0.83, 0.9, 0.12],
    [0.33, 0.72, 0.09],
    [0.56, 0.2, 0.06],
  ],
  swarm: [
    [0.3, 0.55, 0.08],
    [0.55, 0.3, 0.16],
    [0.82, 0.48, 0.07],
    [0.68, 0.62, 0.11],
  ],
};

const stories = new Map<string, Story>();

/** The system's player, built on first use. */
export function systemStory(system: System): Story {
  let story = stories.get(system.id);
  if (!story) {
    story = drawingStory({
      name: system.title,
      art: system.media,
      steps: system.capabilities,
      focus: FOCUS[system.media],
    });
    stories.set(system.id, story);
  }
  return story;
}
