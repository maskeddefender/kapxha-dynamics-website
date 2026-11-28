import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "kapxha-theme";
export const THEME_COLOR: Record<Theme, string> = { light: "#f5f3ec", dark: "#070908" };
const listeners = new Set<() => void>();

const root = () => document.documentElement;

export function getTheme(): Theme {
  return root().getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function apply(next: Theme) {
  root().setAttribute("data-theme", next);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[next]);
  listeners.forEach((l) => l());
}

/**
 * Switch theme. With View Transitions the new colours open as a circle from
 * `origin`; elsewhere they cross-fade. Instant under reduced motion.
 */
export function setTheme(next: Theme, origin?: { x: number; y: number }) {
  if (next === getTheme()) return;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* storage unavailable (private mode) — theme still applies for this visit */
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(next);
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition) {
    if (origin) {
      root().style.setProperty("--vt-x", `${origin.x}px`);
      root().style.setProperty("--vt-y", `${origin.y}px`);
    }
    doc.startViewTransition(() => apply(next));
  } else {
    root().classList.add("theme-fade");
    apply(next);
    window.setTimeout(() => root().classList.remove("theme-fade"), 700);
  }
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useTheme = (): Theme => useSyncExternalStore(subscribe, getTheme, () => "light");
