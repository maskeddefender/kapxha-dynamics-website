// Layout audit at 9 widths (320–1180): overflow, clipped/off-screen text, tap targets.
// Widths run a few at a time; results are collected per width so the report order never changes.
import { chromium } from "playwright";
import { BASE, PAGES } from "../lib/harness.mjs";

const widths = [320, 360, 390, 430, 600, 768, 820, 1024, 1180];
const routes = [...PAGES, "/nope"];
const CONCURRENCY = Number(process.env.E2E_CONCURRENCY ?? 3);
const browser = await chromium.launch();
const found = new Map(); // width -> ["route  issue"]

async function auditWidth(w) {
  found.set(w, []);
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 700 ? 800 : 1000 }, hasTouch: w < 1024 });
  for (const r of routes) {
    const page = await ctx.newPage();
    await page.goto(BASE + r, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 400) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y);
      await page.waitForTimeout(90);
    }
    await page.waitForTimeout(1300);
    const issues = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const out = [];
      const label = (e) =>
        `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ").slice(0, 3).join(".") : ""} "${(e.textContent || "").trim().slice(0, 40)}"`;
      if (document.documentElement.scrollWidth > vw + 1)
        out.push("PAGE horizontal overflow " + document.documentElement.scrollWidth);
      // text clipped by own box
      for (const e of document.querySelectorAll("h1,h2,h3,p,li,a,button,span,figcaption")) {
        const cs = getComputedStyle(e);
        if (cs.display === "inline") continue;
        if (e.matches(".sr-only")) continue;
        if (
          (cs.overflowX === "hidden" || cs.overflowX === "clip") &&
          e.scrollWidth > e.clientWidth + 1 &&
          e.textContent.trim() &&
          !e.closest("canvas")
        )
          out.push(`CLIPPED-X ${label(e)} sw=${e.scrollWidth} cw=${e.clientWidth}`);
      }
      // text nodes that extend beyond viewport or are cut by an overflow-hidden ancestor
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        const t = n.textContent.trim();
        if (!t) continue;
        const el = n.parentElement;
        if (el.closest("[aria-hidden=true], script, style, .sr-only, .marquee-track")) continue;
        let hid = false;
        for (let a = el; a && a !== document.body; a = a.parentElement) {
          if (+getComputedStyle(a).opacity === 0) {
            hid = true;
            break;
          }
        }
        if (hid) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        for (const rc of range.getClientRects()) {
          if (rc.width === 0) continue;
          if (rc.right > vw + 1 || rc.left < -1) {
            out.push(`OFFSCREEN-TEXT ${label(el)} [${Math.round(rc.left)}..${Math.round(rc.right)}]`);
            break;
          }
          let p = el;
          while (p && p !== document.body) {
            const cs = getComputedStyle(p);
            if (cs.overflowX !== "visible" || cs.overflowY !== "visible") {
              const pr = p.getBoundingClientRect();
              if (rc.right > pr.right + 1.5 || rc.left < pr.left - 1.5) {
                if (!p.matches("body,html")) {
                  out.push(`CUT-BY-ANCESTOR ${label(el)} by ${label(p)}`);
                  break;
                }
              }
            }
            p = p.parentElement;
          }
        }
      }
      // tap targets
      if (vw < 1024)
        for (const e of document.querySelectorAll("a,button")) {
          const rc = e.getBoundingClientRect();
          if (rc.width === 0 || e.closest(".sr-only")) continue;
          if (
            rc.height < 40 &&
            getComputedStyle(e).display !== "inline" &&
            !String(e.className).includes("after:-inset-y-3")
          )
            out.push(`SMALL-TAP ${label(e)} ${Math.round(rc.width)}x${Math.round(rc.height)}`);
        }
      return [...new Set(out)];
    });
    found.get(w).push(...issues.map((issue) => `${r}  ${issue}`));
    await page.close();
  }
  await ctx.close();
}

const queue = [...widths];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await auditWidth(queue.shift());
  }),
);
await browser.close();

const byIssue = new Map();
let total = 0;
for (const w of widths)
  for (const key of found.get(w)) {
    (byIssue.get(key) ?? byIssue.set(key, []).get(key)).push(w);
    total++;
  }
for (const [key, affected] of byIssue) console.log(`[${affected.join(",")}] ${key}`);
console.log(`\nTOTAL ISSUES: ${total}`);
process.exit(total ? 1 : 0);
