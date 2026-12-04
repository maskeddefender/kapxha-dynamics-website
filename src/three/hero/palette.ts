/** Scene colours. They come from the site's CSS theme and cross-fade when it changes. */
import { Color } from "three";

export type Colors = {
  /** pen and text */
  bone: Color;
  accent: Color;
  /** page background, used to hide lines behind a surface */
  paper: Color;
};

type Look = Colors & { dark: boolean };

/** How long a theme change keeps blending, in seconds. */
const SETTLE_SECONDS = 1;

function readLook(el: Element): Look {
  const css = getComputedStyle(el);
  const color = (name: string, fallback: string) => {
    const value = css.getPropertyValue(name).trim() || fallback;
    return new Color(`rgb(${value.split(/\s+/).join(",")})`);
  };
  return {
    dark: el.closest("[data-theme]")?.getAttribute("data-theme") === "dark",
    bone: color("--rgb-bone", "11 13 12"),
    accent: color("--rgb-accent", "10 107 49"),
    paper: color("--rgb-ink", "245 243 236"),
  };
}

/**
 * @param paint called whenever the on-screen colours change
 */
export function createPalette(el: Element, paint: (colors: Colors, dark: boolean) => void) {
  let look = readLook(el);
  let settling = 0;
  const live: Colors = { bone: look.bone.clone(), accent: look.accent.clone(), paper: look.paper.clone() };

  return {
    get dark() {
      return look.dark;
    },
    paint: () => paint(live, look.dark),
    /** Re-read the theme. `immediate` snaps to it; otherwise `tick` blends toward it. */
    refresh(immediate: boolean) {
      look = readLook(el);
      if (immediate) {
        live.bone.copy(look.bone);
        live.accent.copy(look.accent);
        live.paper.copy(look.paper);
        settling = 0;
        paint(live, look.dark);
      } else settling = SETTLE_SECONDS;
    },
    tick(dt: number) {
      if (settling <= 0) return;
      const amount = Math.min(1, dt * 6);
      live.bone.lerp(look.bone, amount);
      live.accent.lerp(look.accent, amount);
      live.paper.lerp(look.paper, amount);
      settling -= dt;
      paint(live, look.dark);
    },
  };
}
