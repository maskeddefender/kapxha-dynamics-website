// Shared plumbing for the end-to-end suites.
import fs from "node:fs";

export const BASE = process.env.E2E_BASE_URL ?? "http://127.0.0.1:4173";

/** Set E2E_SHOTS=1 to save screenshots to e2e/.out/. */
export const OUT = process.env.E2E_SHOTS ? "e2e/.out" : null;
if (OUT) fs.mkdirSync(OUT, { recursive: true });
export const shot = (page, options) => (OUT ? page.screenshot(options) : Promise.resolve());

/** Every public route, plus unknown ones that must show the 404 page. */
export const PAGES = [
  "/",
  "/technology",
  "/technology/arismono",
  "/technology/autonomous-mind",
  "/technology/portable-interceptor",
  "/technology/tactical-rover",
  "/technology/nano-swarm",
  "/about",
  "/join-us",
  "/contact",
];
export const UNKNOWN_PAGES = ["/does-not-exist", "/technology/bogus"];

const results = [];

export function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
}

/** Prints the tally and exits non-zero if anything failed. */
export function finish(suite) {
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (OUT) fs.writeFileSync(`${OUT}/results-${suite}.json`, JSON.stringify(results, null, 1));
  process.exit(failed.length ? 1 : 0);
}

/** Collects console errors and uncaught exceptions from a page. */
export function collectErrors(page) {
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

/** Scrolls to the bottom in steps (so in-view animations fire), then back to the top. */
export async function scrollThrough(page, { step = 500, pause = 100, settle = 500 } = {}) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(pause);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(settle);
}

/**
 * Re-reads a value until `done(value)` is true or time runs out, and returns the last value.
 * Polls from Node on purpose: page.waitForFunction with a string needs eval, which the site's
 * Content-Security-Policy blocks, so such a wait fails instantly.
 */
export async function poll(read, done, { timeout = 15000, every = 100 } = {}) {
  const end = Date.now() + timeout;
  let value = await read();
  while (!done(value) && Date.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, every));
    value = await read();
  }
  return value;
}
