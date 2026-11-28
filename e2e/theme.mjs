// Light/dark theme: persistence, no-flash, hero scope, header, contrast.
import { chromium } from "playwright";
import fs from "node:fs";
const BASE = process.env.E2E_BASE_URL ?? "http://127.0.0.1:4173";
const OUT = process.env.E2E_SHOTS ? "e2e/.out" : null; // set E2E_SHOTS=1 to save screenshots
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const shot = (page, opts) => (OUT ? page.screenshot(opts) : Promise.resolve());
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const browser = await chromium.launch();
const theme = (p) => p.evaluate(() => document.documentElement.getAttribute("data-theme"));

// ---- initial theme follows system preference, no flash
for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  let early = null;
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => (window.__early = document.documentElement.getAttribute("data-theme"))));
  await page.goto(BASE, { waitUntil: "networkidle" });
  early = await page.evaluate(() => window.__early);
  check(`system ${scheme}: theme applied before first paint (DOMContentLoaded)`, early === scheme, String(early));
  check(`system ${scheme}: meta theme-color matches`, (await page.locator('meta[name="theme-color"]').getAttribute("content")) === (scheme === "light" ? "#f4f3ee" : "#0a0b0c"));
  const bg = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  check(`system ${scheme}: page background correct`, bg === (scheme === "light" ? "rgb(244, 243, 238)" : "rgb(10, 11, 12)"), bg);
  await ctx.close();
}

// ---- toggle, persistence, hero stays dark, header behaviour
{
  const ctx = await browser.newContext({ colorScheme: "dark", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__vt = 0; const o = document.startViewTransition?.bind(document); if (o) document.startViewTransition = (cb) => { window.__vt++; return o(cb); }; });
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  const btn = page.getByRole("button", { name: /Switch to (light|dark) theme/ }).first();
  check("toggle labelled for next theme", (await btn.getAttribute("aria-label")) === "Switch to light theme");
  await btn.click(); await page.waitForTimeout(900);
  check("toggle -> light", (await theme(page)) === "light");
  check("view transition used for smooth switch", (await page.evaluate(() => window.__vt)) >= 1 || !(await page.evaluate(() => "startViewTransition" in document)), String(await page.evaluate(() => window.__vt)));
  check("choice persisted in localStorage", (await page.evaluate(() => localStorage.getItem("nitimaan-theme"))) === "light");
  check("toggle label flips", (await btn.getAttribute("aria-label")) === "Switch to dark theme");
  // hero keeps dark palette and light text in light theme
  const h1 = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
  check("light theme: hero headline stays light-on-dark", h1 === "rgb(236, 235, 230)", h1);
  const navCol = await page.evaluate(() => getComputedStyle(document.querySelector('header nav[aria-label="Primary"] a')).color);
  check("light theme: transparent header over hero uses light text", /^rgb\((1[5-9]\d|2\d\d),/.test(navCol), navCol);
  await page.evaluate(() => window.scrollTo({ top: 1400, behavior: "instant" })); await page.waitForTimeout(900);
  const navCol2 = await page.evaluate(() => getComputedStyle(document.querySelector('header nav[aria-label="Primary"] a')).color);
  const hbg = await page.evaluate(() => getComputedStyle(document.querySelector("header")).backgroundColor);
  check("light theme: scrolled header uses dark text on light bar", /^rgb\((\d|[1-9]\d),/.test(navCol2) || navCol2.startsWith("color("), `${navCol2} on ${hbg}`);
  await shot(page, { path: `${OUT}/light-scrolled-header.png`, clip: { x: 0, y: 0, width: 1440, height: 400 } });
  await page.reload({ waitUntil: "networkidle" }); await page.waitForTimeout(800);
  check("light theme persists across reload", (await theme(page)) === "light");
  // navigate to another route: theme persists, header over PageHero is dark-scoped
  await page.goto(BASE + "/technology", { waitUntil: "networkidle" }); await page.waitForTimeout(1800);
  const navCol3 = await page.evaluate(() => getComputedStyle(document.querySelector('header nav[aria-label="Primary"] a, header nav[aria-label="Primary"] button')).color);
  check("light theme: /technology header over hero readable (light text)", /^rgb\((2[0-9][0-9]|1[5-9]\d),/.test(navCol3), navCol3);
  // 404 has no hero: header must use themed (dark) text on light bg
  await page.goto(BASE + "/nope", { waitUntil: "networkidle" }); await page.waitForTimeout(1800);
  const navCol4 = await page.evaluate(() => getComputedStyle(document.querySelector('header nav[aria-label="Primary"] a, header nav[aria-label="Primary"] button')).color);
  check("light theme: header on hero-less page uses dark text", /^rgb\((\d|[1-9]\d),/.test(navCol4), navCol4);
  await ctx.close();
}

// ---- reduced motion: instant switch, no fade class
{
  const ctx = await browser.newContext({ colorScheme: "dark", reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  await page.getByRole("button", { name: /Switch to light theme/ }).first().click();
  check("reduced motion: switches instantly", (await theme(page)) === "light" && !(await page.evaluate(() => document.documentElement.classList.contains("theme-fade"))));
  await ctx.close();
}

// ---- mobile: toggle reachable beside menu button and not clipped
for (const w of [320, 390, 820]) {
  const ctx = await browser.newContext({ colorScheme: "dark", viewport: { width: w, height: 800 }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  const t = await page.getByRole("button", { name: /Switch to light theme/ }).first().boundingBox();
  const m = await page.getByRole("button", { name: "Open menu" }).boundingBox();
  const l = await page.getByRole("link", { name: /Nitimaan — home/ }).boundingBox();
  check(`${w}px: toggle ≥44px, inside viewport, no overlap with menu/logo`, t.width >= 44 && t.height >= 44 && t.x + t.width <= w && t.x >= l.x + l.width && t.x + t.width <= m.x + 1, `toggle ${Math.round(t.x)}-${Math.round(t.x + t.width)} menu ${Math.round(m.x)} logo-end ${Math.round(l.x + l.width)}`);
  await ctx.close();
}

// ---- WCAG contrast of token pairs in both themes
{
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  for (const th of ["dark", "light"]) {
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), th);
    const bad = await page.evaluate(() => {
      const cs = getComputedStyle(document.documentElement);
      const hex = (n) => cs.getPropertyValue(n).trim();
      const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
      const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
      const out = [];
      for (const fg of ["--color-bone", "--color-fog", "--color-ash", "--color-accent"])
        for (const bg of ["--color-ink", "--color-coal", "--color-graphite"]) {
          const r = ratio(hex(fg), hex(bg));
          const need = 4.5;
          if (r < need) out.push(`${fg} on ${bg} = ${r.toFixed(2)}`);
        }
      return out;
    });
    check(`${th}: all text/background token pairs ≥ 4.5:1`, bad.length === 0, bad.join("; "));
  }
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
