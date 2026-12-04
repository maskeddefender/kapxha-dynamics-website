/**
 * A system page's "How it works" player, built from that system's own technical drawing: the camera
 * drifts over the sheet and settles on a different part of it for each listed capability, with a
 * scan sweep, rulers and a callout. Each system gets its own drawing and points of focus.
 */
import { box, brackets, clamp, mix, path, ring, segment, span, text, type Scene, type Story } from "./kit";

/** A point of focus on the drawing, as fractions of the image: centre x, centre y, half-width. */
export type Focus = readonly [number, number, number];

const IMAGE_RATIO = 1000 / 1600;
const STEP = 4;

const cache = new Map<string, HTMLImageElement>();
function picture(src: string, onReady: () => void) {
  let image = cache.get(src);
  if (!image) {
    image = new Image();
    image.decoding = "async";
    image.src = src;
    cache.set(src, image);
  }
  if (!image.complete) image.addEventListener("load", onReady, { once: true });
  return image;
}

/** Light or dark drawing, from the brightness of the page colour. */
const isDark = (paper: string) => {
  const [r, g, b] = paper.match(/\d+/g)!.map(Number);
  return r + g + b < 300;
};

export function drawingStory({
  name,
  art,
  steps,
  focus,
}: {
  name: string;
  /** file stem under /systems/, e.g. "rover" */
  art: string;
  steps: readonly string[];
  focus: readonly Focus[];
}): Story {
  const duration = steps.length * STEP;

  return {
    duration,
    phases: steps.map((label, i) => ({ label, at: i * STEP })),
    stillAt: STEP * 0.7,
    alt: `${name}: the technical drawing, highlighting in turn ${steps.join(", ")}.`,
    paint(s: Scene) {
      const { c, colors, t, view } = s;
      const dark = isDark(colors.paper);
      // a paused or reduced-motion player redraws once the drawing arrives
      const canvas = c.canvas;
      const image = picture(`/systems/${dark ? "dark" : "light"}-${art}.jpg`, () =>
        canvas.dispatchEvent(new Event("repaint")),
      );

      // which focus we are on, and how far the move to it has gone
      const index = Math.min(steps.length - 1, Math.floor(t / STEP));
      const local = t - index * STEP;
      const move = span(local, 0, 1.4);
      const from = focus[(index + focus.length - 1) % focus.length];
      const to = focus[index % focus.length];
      const fx = mix(from[0], to[0], move);
      const fy = mix(from[1], to[1], move);
      const zoom = 1.02 + Math.sin(t * 0.25) * 0.015 + span(local, 0.4, 2.2) * 0.07;

      // the sheet fills the height, and the width too unless the canvas is very wide; it drifts toward
      // the current focus, and on wide canvases its edges fade into the page
      const viewWidth = view.right - view.left;
      const viewHeight = view.bottom - view.top;
      const fit = Math.max(viewHeight / IMAGE_RATIO, Math.min(viewWidth, (viewHeight / IMAGE_RATIO) * 1.3));
      const width = fit * zoom;
      const height = width * IMAGE_RATIO;
      const drift = (0.5 - fx) * (width - fit) * 1.6;
      const left = (view.left + view.right) / 2 - width / 2 + drift;
      const top = Math.min(
        view.top,
        Math.max(view.bottom - height, (view.top + view.bottom) / 2 - height / 2 + (0.5 - fy) * (height - viewHeight)),
      );
      if (image.complete && image.naturalWidth) {
        c.globalAlpha = s.fade;
        c.drawImage(image, left, top, width, height);
        c.globalAlpha = 1;
        if (width < viewWidth + 1) {
          const feather = width * 0.12;
          for (const [edge, direction] of [
            [left, 1],
            [left + width, -1],
          ] as const) {
            const gradient = c.createLinearGradient(edge, 0, edge + direction * feather, 0);
            gradient.addColorStop(0, colors.paper);
            gradient.addColorStop(1, "rgba(0,0,0,0)");
            c.fillStyle = gradient;
            c.fillRect(Math.min(edge, edge + direction * feather), view.top, feather, viewHeight);
            c.fillStyle = colors.paper;
            c.fillRect(
              direction > 0 ? view.left : edge,
              view.top,
              direction > 0 ? edge - view.left : view.right - edge,
              viewHeight,
            );
          }
        }
      }

      // a faint measuring grid over the sheet
      for (let x = Math.floor(view.left / 50) * 50; x < view.right; x += 50) {
        segment(s, [x, view.top], [x, view.bottom], { color: colors.accent, alpha: 0.05, width: 1 });
      }
      for (let y = Math.floor(view.top / 50) * 50; y < view.bottom; y += 50) {
        segment(s, [view.left, y], [view.right, y], { color: colors.accent, alpha: 0.05, width: 1 });
      }

      // rulers along the top and left edges
      for (let x = Math.ceil(view.left / 10) * 10; x < view.right; x += 10) {
        const major = Math.round(x) % 100 === 0;
        segment(s, [x, view.top], [x, view.top + (major ? 14 : 6)], {
          color: colors.bone,
          alpha: major ? 0.5 : 0.25,
          width: 1,
        });
      }
      for (let y = Math.ceil(view.top / 10) * 10; y < view.bottom; y += 10) {
        const major = Math.round(y) % 100 === 0;
        segment(s, [view.left, y], [view.left + (major ? 14 : 6), y], {
          color: colors.bone,
          alpha: major ? 0.5 : 0.25,
          width: 1,
        });
      }

      // scan sweep
      const sweep = view.left + ((t * 0.18) % 1) * (view.right - view.left);
      segment(s, [sweep, view.top], [sweep, view.bottom], { color: colors.accent, alpha: 0.5, width: 1.2 });
      for (let k = 1; k <= 6; k++) {
        segment(s, [sweep - k * 5, view.top], [sweep - k * 5, view.bottom], {
          color: colors.accent,
          alpha: 0.08 * (1 - k / 7),
          width: 1,
        });
      }

      // the callout on the current focus, placed on the sheet as drawn
      const cx = left + to[0] * width;
      const cy = top + to[1] * height;
      const half = to[2] * width;
      const show = span(local, 1, 1.8) * (1 - span(local, STEP - 0.5, STEP));
      if (show > 0) {
        brackets(s, cx, cy, mix(half * 1.8, half, show), { color: colors.accent, alpha: show, width: 2 });
        ring(s, cx, cy, half * 0.12, { color: colors.accent, alpha: show, width: 1.2 });
        segment(s, [cx - half * 0.25, cy], [cx + half * 0.25, cy], {
          color: colors.accent,
          alpha: show * 0.7,
          width: 1,
        });
        segment(s, [cx, cy - half * 0.25], [cx, cy + half * 0.25], {
          color: colors.accent,
          alpha: show * 0.7,
          width: 1,
        });
        const label = `0${index + 1}  ${steps[index].toUpperCase()}`;
        // measured in the same type the label is drawn in, so the box always fits it
        c.font = `700 ${Math.max(9, 13 * s.unit) / s.unit}px "Geist Mono Variable", ui-monospace, monospace`;
        const w = c.measureText(label).width + 28 / s.unit;
        const right = cx < (view.left + view.right) / 2;
        const margin = w / 2 + 10 / s.unit;
        const tagX = clamp(cx + (right ? half + w / 2 : -half - w / 2), view.left + margin, view.right - margin);
        const tagY = clamp(cy - half - 26, view.top + (s.compact ? 130 : 50), view.bottom - (s.compact ? 110 : 40));
        path(
          s,
          [
            [cx + (right ? half : -half), cy - half],
            [tagX + (right ? -w / 2 : w / 2), tagY + 14],
          ],
          {
            color: colors.accent,
            alpha: show * 0.8,
            width: 1,
          },
        );
        box(s, tagX - w / 2, tagY - 6, w, 40, {
          color: colors.accent,
          alpha: show,
          width: 1,
          fill: colors.paper,
          fillAlpha: show * 0.92,
        });
        text(s, label, tagX, tagY + 14, { color: colors.accent, size: 13, alpha: show, weight: 700 });
      }

      // corner readout; a card shows its own
      if (!s.compact)
        text(s, `${name.toUpperCase()} · SHEET ${index + 1}/${steps.length}`, view.right - 16, view.bottom - 18, {
          align: "right",
          size: 11,
          alpha: 0.6,
        });
    },
  };
}
