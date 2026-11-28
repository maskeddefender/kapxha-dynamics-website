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

// ---- light is the default whatever the system says; no flash
for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => (window.__early = document.documentElement.getAttribute("data-theme"))));
  await page.goto(BASE, { waitUntil: "networkidle" });
  check(`system ${scheme}: first visit is light, set before first paint`, (await page.evaluate(() => window.__early)) === "light");
  check(`system ${scheme}: page is warm white`, (await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)) === "rgb(245, 243, 236)");
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { localStorage.setItem("kapxha-theme", "dark"); document.addEventListener("DOMContentLoaded", () => (window.__early = document.documentElement.getAttribute("data-theme"))); });
  await page.goto(BASE, { waitUntil: "networkidle" });
  check("saved dark choice applied before first paint", (await page.evaluate(() => window.__early)) === "dark");
  check("meta theme-color follows", (await page.locator('meta[name="theme-color"]').getAttribute("content")) === "#070908");
  await ctx.close();
}

// ---- toggle, persistence, and a visible difference in both themes
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.addInitScript(() => { window.__vt = 0; const o = document.startViewTransition?.bind(document); if (o) document.startViewTransition = (cb) => { window.__vt++; return o(cb); }; });
  await page.goto(BASE + "/?hero=still", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  const btn = page.locator("header button[aria-label^='Switch to']").first();
  const look = () => page.evaluate(() => ({ h1: getComputedStyle(document.querySelector("h1")).color, hero: getComputedStyle(document.querySelector("[data-hero]")).backgroundColor, img: document.querySelector("[data-hero] img").getAttribute("src"), foot: getComputedStyle(document.querySelector("footer")).backgroundColor }));
  const before = await look();
  check("toggle labelled for next theme", (await btn.getAttribute("aria-label")) === "Switch to dark theme");
  await btn.click(); await page.waitForTimeout(1300);
  const after = await look();
  check("toggle -> dark", (await theme(page)) === "dark");
  check("the top of the page visibly changes (headline, hero, image, footer)", before.h1 !== after.h1 && before.hero !== after.hero && before.img !== after.img && before.foot !== after.foot, JSON.stringify({ before, after }));
  check("circular view transition used, opening from the button", (await page.evaluate(() => window.__vt)) >= 1 && (await page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue("--vt-x")))) > 1200);
  check("choice persisted", (await page.evaluate(() => localStorage.getItem("kapxha-theme"))) === "dark");
  await page.reload({ waitUntil: "networkidle" }); await page.waitForTimeout(800);
  check("dark persists across reload", (await theme(page)) === "dark");
  for (const r of ["/technology", "/about", "/join-us", "/contact"]) {
    await page.goto(BASE + r, { waitUntil: "networkidle" }); await page.waitForTimeout(900);
    const dark = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light")); await page.waitForTimeout(100);
    const light = await page.evaluate(() => getComputedStyle(document.querySelector("h1")).color);
    check(`${r}: hero headline follows the theme`, dark === "rgb(238, 237, 231)" && light === "rgb(11, 13, 12)", `${dark} / ${light}`);
  }
  await ctx.close();
}

// ---- hover craft
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/about", { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  const card = page.locator("section[aria-labelledby=principles] .spotlight").first();
  await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200);
  const box = await card.boundingBox();
  await page.mouse.move(box.x + 120, box.y + 80); await page.waitForTimeout(700);
  const sp = await card.evaluate((e) => ({ mx: e.style.getPropertyValue("--mx"), op: +getComputedStyle(e, "::after").opacity }));
  check("card spotlight follows the cursor", Math.abs(parseFloat(sp.mx) - 120) < 3 && sp.op > 0.9, JSON.stringify(sp));
  const row = page.locator("section[aria-labelledby=team] .row-sweep").first();
  await row.scrollIntoViewIfNeeded(); await page.waitForTimeout(1200); await row.hover(); await page.waitForTimeout(900);
  const m = await row.evaluate((e) => new DOMMatrix(getComputedStyle(e, "::before").transform).a);
  check("team row sweep fills on hover", m > 0.98, String(m));
  await ctx.close();
}

// ---- reduced motion: instant switch, no fade class
{
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  await page.getByRole("button", { name: /Switch to dark theme/ }).first().click();
  check("reduced motion: switches instantly", (await theme(page)) === "dark" && !(await page.evaluate(() => document.documentElement.classList.contains("theme-fade"))));
  await ctx.close();
}

// ---- mobile: toggle reachable beside menu button and not clipped
for (const w of [320, 390, 820]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  const t = await page.getByRole("button", { name: /Switch to dark theme/ }).first().boundingBox();
  const m = await page.getByRole("button", { name: "Open menu" }).boundingBox();
  const l = await page.getByRole("link", { name: /Kapxha Dynamics — home/ }).boundingBox();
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
      for (const fg of ["--color-bone", "--color-fog", "--color-ash", "--color-accent", "--color-danger"])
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
