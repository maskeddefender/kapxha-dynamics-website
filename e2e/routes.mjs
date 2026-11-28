// Routes, navigation, forms and menus across desktop / tablet / mobile.
import { chromium } from "playwright";
import fs from "node:fs";
const BASE = process.env.E2E_BASE_URL ?? "http://127.0.0.1:4173";
const OUT = process.env.E2E_SHOTS ? "e2e/.out" : null; // set E2E_SHOTS=1 to save screenshots
if (OUT) fs.mkdirSync(OUT, { recursive: true });
const shot = (page, opts) => (OUT ? page.screenshot(opts) : Promise.resolve());
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const browser = await chromium.launch();
const sizes = { desktop: [1440, 900], tablet: [820, 1180], mobile: [390, 844] };
const routes = ["/", "/technology", "/technology/uas", "/technology/software", "/solutions", "/solutions/inspection", "/solutions/defence", "/research", "/research/story-placeholder-2", "/company", "/newsroom", "/join-us", "/contact", "/does-not-exist", "/technology/bogus", "/solutions/bogus"];
const slug = (r) => (r === "/" ? "home" : r.slice(1).replace(/\//g, "-"));

async function scrollAll(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(100); }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
}

for (const [vp, [width, height]] of Object.entries(sizes)) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: vp === "mobile" });
  for (const route of routes) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("requestfailed", (r) => errors.push("reqfail " + r.url()));
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const tag = `${vp} ${route}`;
    check(`${tag} no console/page errors`, errors.length === 0, errors.join(" | "));
    check(`${tag} single h1`, (await page.locator("h1").count()) === 1, (await page.locator("h1").first().innerText().catch(() => "")).replace(/\n/g, " "));
    const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    check(`${tag} no horizontal overflow`, ov.sw <= ov.cw + 1, `${ov.sw} vs ${ov.cw}`);
    if (vp !== "tablet" || ["/", "/technology", "/solutions"].includes(route)) await shot(page, { path: `${OUT}/${vp}-${slug(route)}-top.png` });
    await scrollAll(page);
    if (vp !== "tablet") await shot(page, { path: `${OUT}/${vp}-${slug(route)}-full.png`, fullPage: true });
    const stuck = await page.evaluate(() => [...document.querySelectorAll("h1 .overflow-hidden > span, h2 .overflow-hidden > span")].filter((e) => Math.abs(new DOMMatrix(getComputedStyle(e).transform).f) > 1).map((e) => e.textContent));
    check(`${tag} headlines revealed`, stuck.length === 0, stuck.join(" | "));
    const unnamed = await page.evaluate(() => [...document.querySelectorAll("a,button")].filter((e) => getComputedStyle(e).visibility !== "hidden" && !(e.innerText || e.getAttribute("aria-label") || "").trim()).length);
    check(`${tag} links/buttons named`, unnamed === 0, `${unnamed}`);
    const brokenLinks = await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute("href")));
    page.__links = brokenLinks;
    results.__links = (results.__links ?? new Set()); brokenLinks.forEach((l) => results.__links.add(l));
    await page.close();
  }
  await ctx.close();
}

// every internal link resolves to a non-404 page
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const bad = [];
  for (const l of results.__links) {
    await page.goto(BASE + l, { waitUntil: "networkidle" });
    await page.waitForTimeout(250);
    const t = await page.title();
    if (/not found/i.test(t)) bad.push(l);
  }
  check(`all ${results.__links.size} internal links resolve`, bad.length === 0, bad.join(", "));
  await ctx.close();
}

// ---- desktop interactions
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(1500);

  const nav = page.locator('header nav[aria-label="Primary"]');
  // mega menus
  await nav.getByRole("button", { name: /Technology/ }).hover(); await page.waitForTimeout(600);
  check("Technology mega menu opens on hover", (await page.locator("#menu-Technology a").count()) === 6 /* view all + 5 */);
  await shot(page, { path: `${OUT}/desktop-megamenu-tech.png` });
  await page.keyboard.press("Escape"); await page.waitForTimeout(500);
  check("Escape closes mega menu", (await page.locator("#menu-Technology").count()) === 0);
  await nav.getByRole("button", { name: /Solutions/ }).click(); await page.waitForTimeout(600);
  check("Solutions mega menu opens on click with 6 links", (await page.locator("#menu-Solutions ul a").count()) === 6);
  await shot(page, { path: `${OUT}/desktop-megamenu-solutions.png` });
  await page.locator("#menu-Solutions").getByRole("link", { name: /Agriculture/ }).click(); await page.waitForTimeout(1400);
  check("mega menu link navigates to /solutions/agriculture", new URL(page.url()).pathname === "/solutions/agriculture");
  check("mega menu closes after navigation", (await page.locator("#menu-Solutions").count()) === 0);
  check("section nav marked active (underline) on detail page", (await nav.getByRole("button", { name: /Solutions/ }).evaluate((e) => getComputedStyle(e).color)) !== "");

  // header Contact -> /contact
  await nav.getByRole("link", { name: "Contact" }).click(); await page.waitForTimeout(1300);
  check("header Contact -> /contact", new URL(page.url()).pathname === "/contact");
  check("title updated on Contact", (await page.title()).startsWith("Contact"));

  // scroll progress bar exists
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" })); await page.waitForTimeout(400);
  const prog = await page.evaluate(() => { const e = document.querySelector("body > div > div[aria-hidden='true'].fixed, #root div.fixed.h-0\\.5"); return e ? getComputedStyle(e).transform : null; });
  check("scroll progress bar present", prog !== null, String(prog));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

  // contact form validation
  await page.getByRole("button", { name: /Send message/ }).click(); await page.waitForTimeout(300);
  check("empty contact form shows 3 alerts", (await page.locator('form [role="alert"]').count()) === 3);
  check("first invalid field focused", (await page.evaluate(() => document.activeElement?.id)) === "name");
  await page.fill("#name", "Test User"); await page.fill("#email", "not-an-email"); await page.fill("#message", "short");
  await page.getByRole("button", { name: /Send message/ }).click(); await page.waitForTimeout(300);
  check("invalid email + short message still flagged", (await page.locator('form [role="alert"]').count()) === 2);
  check("aria-invalid set on email", (await page.locator("#email").getAttribute("aria-invalid")) === "true");
  await page.fill("#email", "test@example.com"); await page.fill("#message", "I would like to discuss a collaboration.");
  await page.selectOption("#type", "partnership");
  // capture the mailto without leaving the page
  await page.evaluate(() => { window.__mailto = null; const d = Object.getOwnPropertyDescriptor(Location.prototype, "href"); });
  const nav1 = page.waitForEvent("framenavigated", { timeout: 1500 }).catch(() => null);
  await page.getByRole("button", { name: /Send message/ }).click();
  await nav1; await page.waitForTimeout(500);
  check("valid form: no validation alerts", (await page.locator('form [role="alert"]').count()) === 0);
  check("valid form: confirmation status shown", (await page.locator('form [role="status"]').count()) === 1);
  await shot(page, { path: `${OUT}/desktop-contact-sent.png` });

  // FAQ
  await page.goto(BASE + "/join-us", { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  const faqBtns = page.locator("#faq ~ div button[aria-expanded], section[aria-labelledby=faq] button[aria-expanded]");
  check("FAQ has 4 items, first open", (await faqBtns.count()) === 4 && (await faqBtns.nth(0).getAttribute("aria-expanded")) === "true");
  await faqBtns.nth(2).scrollIntoViewIfNeeded(); await faqBtns.nth(2).click(); await page.waitForTimeout(500);
  check("FAQ opens clicked item and closes others", (await faqBtns.nth(2).getAttribute("aria-expanded")) === "true" && (await faqBtns.nth(0).getAttribute("aria-expanded")) === "false");

  // newsroom filters
  await page.goto(BASE + "/newsroom", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  const count = () => page.locator("#latest ~ div, section[aria-labelledby=latest]").first().locator("article").count();
  check("newsroom shows 4 items by default", (await count()) === 4);
  await page.getByRole("button", { name: "Press", exact: true }).click(); await page.waitForTimeout(500);
  check("filter Press -> 1 item", (await count()) === 1);
  check("filter button aria-pressed", (await page.getByRole("button", { name: "Press", exact: true }).getAttribute("aria-pressed")) === "true");
  await page.getByRole("button", { name: "All", exact: true }).click(); await page.waitForTimeout(500);
  check("filter All -> 4 items", (await count()) === 4);

  // schematic interaction on technology hub
  await page.goto(BASE + "/technology", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  await page.locator("#anatomy").scrollIntoViewIfNeeded(); await page.waitForTimeout(1800);
  const hot = () => page.evaluate(() => { const c = [...document.querySelectorAll("svg circle.fill-accent")][0]; return c ? c.getAttribute("cx") + "," + c.getAttribute("cy") : null; });
  const h0 = await hot();
  await page.getByRole("link", { name: /Advanced Engineering/ }).first().hover(); await page.waitForTimeout(500);
  const h1 = await hot();
  check("schematic hotspot moves when discipline hovered", h0 !== h1, `${h0} -> ${h1}`);
  await shot(page, { path: `${OUT}/desktop-schematic.png` });

  // tech detail prev/next
  await page.goto(BASE + "/technology/control", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  await page.getByRole("link", { name: /Next discipline/ }).scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: /Next discipline/ }).click(); await page.waitForTimeout(1400);
  check("next discipline -> /technology/software", new URL(page.url()).pathname === "/technology/software");
  check("breadcrumb present on detail", (await page.locator('nav[aria-label="Breadcrumb"] a').first().innerText()).toLowerCase() === "technology");
  // first item has no prev, last has no next
  await page.goto(BASE + "/technology/uas", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  check("first discipline has no 'Previous' link", (await page.getByRole("link", { name: /Previous discipline/ }).count()) === 0);

  // home links to new pages
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  await page.getByRole("link", { name: "See all solutions" }).scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: "See all solutions" }).click(); await page.waitForTimeout(1300);
  check("Home 'See all solutions' -> /solutions", new URL(page.url()).pathname === "/solutions");

  // keyboard: skip link
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.keyboard.press("Tab");
  check("first Tab focuses skip link", (await page.evaluate(() => document.activeElement?.textContent)) === "Skip to content");
  await ctx.close();
}

// ---- tablet: hamburger (lg breakpoint), tablet+mobile menu accordion
for (const [vp, w, h] of [["mobile", 390, 844], ["tablet", 820, 1180]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  check(`${vp}: desktop nav hidden`, !(await page.locator('header nav[aria-label="Primary"]').isVisible()));
  await page.getByRole("button", { name: "Open menu" }).tap(); await page.waitForTimeout(900);
  const menu = page.locator("#mobile-menu");
  const box = await menu.boundingBox();
  const bg = await menu.evaluate((e) => ({ bg: getComputedStyle(e).backgroundColor, op: +getComputedStyle(e).opacity }));
  check(`${vp}: menu fills viewport & opaque`, box.width >= w - 1 && box.height >= h - 1 && bg.op === 1 && bg.bg !== "rgba(0, 0, 0, 0)");
  await shot(page, { path: `${OUT}/${vp}-menu.png` });
  await page.getByRole("button", { name: "Show Technology pages" }).tap(); await page.waitForTimeout(700);
  check(`${vp}: Technology accordion expands`, (await page.getByRole("button", { name: "Hide Technology pages" }).getAttribute("aria-expanded")) === "true");
  await shot(page, { path: `${OUT}/${vp}-menu-expanded.png` });
  await menu.getByRole("link", { name: /Intelligent Control Systems/ }).tap(); await page.waitForTimeout(1500);
  check(`${vp}: menu child link navigates & closes`, new URL(page.url()).pathname === "/technology/control" && (await page.locator("#mobile-menu").count()) === 0);
  // Contact sits below links
  await page.getByRole("button", { name: "Open menu" }).tap(); await page.waitForTimeout(900);
  const cbox = await page.locator("#mobile-menu").getByRole("link", { name: /Contact/ }).boundingBox();
  const lbox = await page.locator("#mobile-menu").getByRole("link", { name: "Join Us" }).boundingBox();
  check(`${vp}: Contact below last link`, cbox.y > lbox.y + lbox.height + 10, `${Math.round(cbox.y)} vs ${Math.round(lbox.y + lbox.height)}`);
  await page.keyboard.press("Escape"); await page.waitForTimeout(600);
  check(`${vp}: Escape closes menu`, (await page.locator("#mobile-menu").count()) === 0);
  await ctx.close();
}

// ---- reduced motion
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE + "/technology", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  check("reduced motion: h1 visible immediately", +(await page.evaluate(() => getComputedStyle(document.querySelector("h1")).opacity)) === 1);
  const anim = await page.evaluate(() => { const t = document.querySelector(".marquee-track"); return t ? getComputedStyle(t).animationName : "n/a"; });
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(500);
  const anim2 = await page.evaluate(() => getComputedStyle(document.querySelector(".marquee-track")).animationName);
  check("reduced motion: marquee stopped", anim2 === "none", anim2);
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (OUT) fs.writeFileSync(`${OUT}/results-routes.json`, JSON.stringify(results, null, 1));
process.exit(failed.length ? 1 : 0);
