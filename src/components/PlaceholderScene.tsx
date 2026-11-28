import { useEffect, useRef } from "react";

export type SceneKind = "terrain" | "grid" | "orbit" | "contours" | "path";

/** Colours are read from the active theme (CSS variables) so scenes match light and dark. */
const PAL = { ink: "245,243,236", bone: "11,13,12", accent: "10,107,49", glow: "255,255,255", glowAlpha: 0.75, boost: 1.8 };

/** Line colour at a given strength, boosted where the theme needs more contrast. */
const line = (a: number) => `rgba(${PAL.bone},${Math.min(1, a * PAL.boost)})`;

type Palette = typeof PAL;

function readPalette(el: Element): Palette {
  const cs = getComputedStyle(el);
  const rgb = (name: string, fallback: string) => {
    const v = cs.getPropertyValue(name).trim();
    return v ? v.split(/\s+/).join(",") : fallback;
  };
  return {
    ink: rgb("--rgb-ink", PAL.ink),
    bone: rgb("--rgb-bone", PAL.bone),
    accent: rgb("--rgb-accent", PAL.accent),
    glow: rgb("--rgb-glow", PAL.glow),
    glowAlpha: parseFloat(cs.getPropertyValue("--glow-alpha")) || PAL.glowAlpha,
    boost: parseFloat(cs.getPropertyValue("--line-boost")) || PAL.boost,
  };
}

type Ctx = CanvasRenderingContext2D;

const wave = (x: number, t: number, seed: number) =>
  Math.sin(x * 1.0 + seed + t * 0.5) * 0.5 +
  Math.sin(x * 2.3 + seed * 1.7 - t * 0.35) * 0.3 +
  Math.sin(x * 5.1 + seed * 0.4 + t * 0.2) * 0.14 +
  Math.sin(x * 9.7 + seed * 2.9) * 0.06;

function terrain(c: Ctx, w: number, h: number, t: number) {
  const layers = 34;
  for (let i = 0; i < layers; i++) {
    const p = i / (layers - 1);
    const base = h * (0.34 + 0.62 * Math.pow(p, 1.25));
    const amp = h * (0.035 + 0.12 * p);
    c.beginPath();
    c.moveTo(-4, h + 4);
    for (let x = -4; x <= w + 8; x += 6) {
      const nx = (x / w) * 4.2 + i * 0.09;
      const y = base - amp * (wave(nx, t * 0.6, i * 0.31) + 0.35);
      c.lineTo(x, y);
    }
    c.lineTo(w + 8, h + 4);
    c.closePath();
    c.fillStyle = `rgb(${PAL.ink})`;
    c.fill();
    c.strokeStyle = line(0.1 + 0.4 * p);
    c.lineWidth = 1;
    c.stroke();
  }
}

function grid(c: Ctx, w: number, h: number, t: number) {
  const hy = h * 0.42;
  const vx = w * 0.62;
  c.lineWidth = 1;
  // horizontals
  for (let i = 0; i < 28; i++) {
    const p = ((i + (t * 0.18) % 1) / 28) % 1;
    const y = hy + Math.pow(p, 2.1) * (h - hy);
    c.strokeStyle = line(0.04 + 0.22 * p);
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  // verticals converging
  for (let i = -24; i <= 24; i++) {
    const bx = vx + i * (w * 0.09);
    c.strokeStyle = line(0.05 + 0.1 * (1 - Math.abs(i) / 24));
    c.beginPath();
    c.moveTo(vx + i * (w * 0.012), hy);
    c.lineTo(bx, h);
    c.stroke();
  }
  // horizon + marker
  c.strokeStyle = `rgba(${PAL.accent},0.55)`;
  c.beginPath();
  c.moveTo(vx - 36, hy);
  c.lineTo(vx + 36, hy);
  c.moveTo(vx, hy - 36);
  c.lineTo(vx, hy + 36);
  c.stroke();
}

function orbit(c: Ctx, w: number, h: number, t: number) {
  const cx = w * 0.6;
  const cy = h * 0.5;
  const R = Math.min(w, h) * 0.46;
  c.lineWidth = 1;
  for (let i = 0; i < 9; i++) {
    const rx = R * (0.35 + i * 0.1);
    const ry = rx * (0.28 + 0.05 * i);
    const rot = (i * Math.PI) / 11 + t * 0.04 * (i % 2 ? 1 : -1);
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    c.strokeStyle = line(0.08 + i * 0.025);
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.stroke();
    const a = t * (0.25 + i * 0.05) + i * 1.3;
    c.fillStyle = i === 4 ? `rgb(${PAL.accent})` : line(0.7);
    c.beginPath();
    c.arc(Math.cos(a) * rx, Math.sin(a) * ry, i === 4 ? 3.2 : 2, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.strokeStyle = line(0.12);
  c.beginPath();
  c.moveTo(cx - R * 1.2, cy);
  c.lineTo(cx + R * 1.2, cy);
  c.moveTo(cx, cy - R);
  c.lineTo(cx, cy + R);
  c.stroke();
}

function contours(c: Ctx, w: number, h: number, t: number) {
  const centers = [
    { x: w * 0.3, y: h * 0.58, s: 1 },
    { x: w * 0.72, y: h * 0.4, s: 0.8 },
  ];
  c.lineWidth = 1;
  centers.forEach((ct, k) => {
    for (let i = 1; i <= 22; i++) {
      const r = Math.min(w, h) * 0.04 * i * ct.s;
      c.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.05) {
        const n =
          1 +
          0.11 * Math.sin(a * 3 + i * 0.23 + t * 0.25 + k) +
          0.06 * Math.sin(a * 5 - i * 0.17 - t * 0.2);
        const x = ct.x + Math.cos(a) * r * n * 1.35;
        const y = ct.y + Math.sin(a) * r * n * 0.85;
        a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = line(0.05 + 0.012 * (23 - i));
      c.stroke();
    }
  });
}

function path(c: Ctx, w: number, h: number, t: number) {
  c.lineWidth = 1;
  c.fillStyle = line(0.16);
  const step = Math.max(28, Math.round(w / 30));
  for (let x = step; x < w; x += step)
    for (let y = step; y < h; y += step) c.fillRect(x, y, 1.5, 1.5);

  const P = [
    [w * 0.06, h * 0.78],
    [w * 0.3, h * 0.2],
    [w * 0.62, h * 0.95],
    [w * 0.94, h * 0.28],
  ];
  const bez = (u: number): [number, number] => {
    const m = 1 - u;
    return [
      m * m * m * P[0][0] + 3 * m * m * u * P[1][0] + 3 * m * u * u * P[2][0] + u * u * u * P[3][0],
      m * m * m * P[0][1] + 3 * m * m * u * P[1][1] + 3 * m * u * u * P[2][1] + u * u * u * P[3][1],
    ];
  };
  c.setLineDash([3, 7]);
  c.strokeStyle = line(0.28);
  c.beginPath();
  for (let u = 0; u <= 1.001; u += 0.01) {
    const [x, y] = bez(u);
    u === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  c.setLineDash([]);

  const head = (t * 0.08) % 1;
  c.strokeStyle = `rgba(${PAL.accent},0.9)`;
  c.lineWidth = 1.5;
  c.beginPath();
  for (let u = Math.max(0, head - 0.14); u <= head; u += 0.005) {
    const [x, y] = bez(u);
    u <= Math.max(0, head - 0.14) + 0.0001 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.stroke();
  const [hx, hy] = bez(head);
  c.fillStyle = `rgb(${PAL.accent})`;
  c.beginPath();
  c.arc(hx, hy, 3.5, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = `rgba(${PAL.accent},0.4)`;
  c.beginPath();
  c.arc(hx, hy, 11, 0, Math.PI * 2);
  c.stroke();
  // waypoints
  c.fillStyle = `rgb(${PAL.ink})`;
  c.strokeStyle = line(0.6);
  [0, 0.33, 0.66, 1].forEach((u) => {
    const [x, y] = bez(u);
    c.beginPath();
    c.rect(x - 4, y - 4, 8, 8);
    c.fill();
    c.stroke();
  });
}

const painters = { terrain, grid, orbit, contours, path } as const;

/**
 * Generated stand-in for photography / video. Replace via src/content/media.ts.
 * Pauses off-screen and renders a single static frame under reduced motion.
 */
export function PlaceholderScene({ kind, className = "" }: { kind: SceneKind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const paint = painters[kind];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const start = performance.now();

    let pal: Palette | null = null;
    const draw = (now: number) => {
      pal ??= readPalette(canvas);
      Object.assign(PAL, pal);
      const t = reduced ? 6 : (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = `rgb(${PAL.ink})`;
      ctx.fillRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w * 0.7, h * 0.35, 0, w * 0.7, h * 0.35, Math.max(w, h) * 0.8);
      g.addColorStop(0, `rgba(${PAL.glow},${PAL.glowAlpha})`);
      g.addColorStop(1, `rgba(${PAL.ink},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      paint(ctx, w, h, t);
    };
    const loop = (now: number) => {
      if (visible) draw(now);
      raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    // repaint when the theme flips (static frames under reduced motion / off-screen)
    const mo = new MutationObserver(() => {
      pal = null;
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    resize();
    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [kind]);

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />;
}
