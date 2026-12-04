/** Colours are read from the active theme's CSS variables, so scenes match light and dark. */
export type Palette = {
  /** "r,g,b" channel strings */
  ink: string;
  bone: string;
  accent: string;
  glow: string;
  glowAlpha: number;
  /** multiplies line opacity: ink on paper needs more than light on black */
  boost: number;
};

const FALLBACK: Palette = {
  ink: "245,243,236",
  bone: "11,13,12",
  accent: "10,107,49",
  glow: "255,255,255",
  glowAlpha: 0.75,
  boost: 1.8,
};

export function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const rgb = (name: string, fallback: string) => {
    const value = css.getPropertyValue(name).trim();
    return value ? value.split(/\s+/).join(",") : fallback;
  };
  return {
    ink: rgb("--rgb-ink", FALLBACK.ink),
    bone: rgb("--rgb-bone", FALLBACK.bone),
    accent: rgb("--rgb-accent", FALLBACK.accent),
    glow: rgb("--rgb-glow", FALLBACK.glow),
    glowAlpha: parseFloat(css.getPropertyValue("--glow-alpha")) || FALLBACK.glowAlpha,
    boost: parseFloat(css.getPropertyValue("--line-boost")) || FALLBACK.boost,
  };
}
