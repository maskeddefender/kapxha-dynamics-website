// Every route at three sizes: errors, headings, overflow, names, links and redirects.
import { chromium } from "playwright";
import {
  BASE,
  check,
  collectErrors,
  finish,
  OUT,
  PAGES,
  poll,
  scrollThrough,
  shot,
  UNKNOWN_PAGES,
} from "../lib/harness.mjs";

const browser = await chromium.launch();
const sizes = { desktop: [1440, 900], tablet: [820, 1180], mobile: [390, 844] };
const slug = (r) => (r === "/" ? "home" : r.slice(1).replace(/\//g, "-"));
const links = new Set();

for (const [vp, [width, height]] of Object.entries(sizes)) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: vp === "mobile" });
  for (const route of [...PAGES, ...UNKNOWN_PAGES]) {
    const page = await ctx.newPage();
    const errors = collectErrors(page);
    page.on("requestfailed", (r) => errors.push("reqfail " + r.url()));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const tag = `${vp} ${route}`;
    check(`${tag} no console/page/network errors`, errors.length === 0, errors.join(" | "));
    check(
      `${tag} single h1`,
      (await page.locator("h1").count()) === 1,
      (
        await page
          .locator("h1")
          .first()
          .innerText()
          .catch(() => "")
      ).replace(/\n/g, " "),
    );
    const ov = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    check(`${tag} no horizontal overflow`, ov.sw <= ov.cw + 1, `${ov.sw} vs ${ov.cw}`);
    await shot(page, { path: `${OUT}/${vp}-${slug(route)}-top.png` });
    await scrollThrough(page);
    if (vp !== "tablet") await shot(page, { path: `${OUT}/${vp}-${slug(route)}-full.png`, fullPage: true });
    // reveals take ~1.2s from the moment a headline scrolls into view: allow them to finish
    const unsettled = () =>
      [...document.querySelectorAll("h1 .overflow-hidden > span, h2 .overflow-hidden > span")]
        .filter((e) => Math.abs(new DOMMatrix(getComputedStyle(e).transform).f) > 1)
        .map((e) => e.textContent);
    const stuck = await poll(
      () => page.evaluate(unsettled),
      (lines) => lines.length === 0,
      { timeout: 4000 },
    );
    check(`${tag} headlines revealed`, stuck.length === 0, stuck.join(" | "));
    const unnamed = await page.evaluate(
      () =>
        [...document.querySelectorAll("a,button")].filter(
          (e) =>
            getComputedStyle(e).visibility !== "hidden" &&
            !(e.textContent || e.getAttribute("aria-label") || "").trim(),
        ).length,
    );
    check(`${tag} links/buttons named`, unnamed === 0, `${unnamed}`);
    const stale = await page.evaluate(() =>
      (document.body.innerText.match(/Nitimaan(?! Mathur)|\.example\b/gi) ?? []).join(","),
    );
    check(`${tag} no old brand or placeholder addresses`, stale === "", stale);
    (
      await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute("href")))
    ).forEach((l) => links.add(l));
    await page.close();
  }
  await ctx.close();
}

// every internal link resolves to a real page; old addresses redirect
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const bad = [];
  for (const l of links) {
    await page.goto(BASE + l, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    if (/not found/i.test(await page.title())) bad.push(l);
  }
  check(`all ${links.size} internal links resolve`, bad.length === 0, bad.join(", "));
  for (const [from, to] of [
    ["/company", "/about"],
    ["/research", "/technology"],
    ["/research/x", "/technology"],
    ["/solutions/agriculture", "/technology"],
    ["/newsroom", "/"],
  ]) {
    await page.goto(BASE + from, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    check(`${from} redirects to ${to}`, new URL(page.url()).pathname === to, new URL(page.url()).pathname);
  }
  await ctx.close();
}

await browser.close();
finish("pages");
