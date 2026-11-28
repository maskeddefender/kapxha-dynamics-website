import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";
const KEY = "nitimaan-theme";
const listeners = new Set<() => void>();

const root = () => document.documentElement;

export function getTheme(): Theme {
  return root().getAttribute("data-theme") === "light" ? "light" : "dark";
}

function stored(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

function apply(next: Theme) {
  root().setAttribute("data-theme", next);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "light" ? "#f4f3ee" : "#0a0b0c");
  listeners.forEach((l) => l());
}

/** Switch theme with a smooth crossfade (View Transitions, or a CSS fallback). */
export function setTheme(next: Theme, persist = true) {
  if (next === getTheme()) return;
  if (persist) {
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable (private mode) — theme still applies for this visit */
    }
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
  if (vt && !reduce) {
    vt.call(document, () => apply(next));
  } else if (!reduce) {
    root().classList.add("theme-fade");
    apply(next);
    window.setTimeout(() => root().classList.remove("theme-fade"), 650);
  } else {
    apply(next);
  }
}

export const toggleTheme = () => setTheme(getTheme() === "dark" ? "light" : "dark");

/** Follow the OS setting until the visitor makes an explicit choice. */
export function watchSystemTheme() {
  const mq = window.matchMedia("(prefers-color-scheme: light)");
  const on = () => {
    if (!stored()) setTheme(mq.matches ? "light" : "dark", false);
  };
  mq.addEventListener("change", on);
  return () => mq.removeEventListener("change", on);
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

export const useTheme = (): Theme => useSyncExternalStore(subscribe, getTheme, () => "dark");
