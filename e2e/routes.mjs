// Routes, navigation, hero story, forms and menus across desktop / tablet / mobile.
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
const routes = ["/", "/technology", "/technology/arismono", "/technology/autonomous-mind", "/technology/portable-interceptor", "/technology/tactical-rover", "/technology/nano-swarm", "/about", "/join-us", "/contact", "/does-not-exist", "/technology/bogus"];
const slug = (r) => (r === "/" ? "home" : r.slice(1).replace(/\//g, "-"));
const links = new Set();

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
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const tag = `${vp} ${route}`;
    check(`${tag} no console/page/network errors`, errors.length === 0, errors.join(" | "));
    check(`${tag} single h1`, (await page.locator("h1").count()) === 1, (await page.locator("h1").first().innerText().catch(() => "")).replace(/\n/g, " "));
    const ov = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    check(`${tag} no horizontal overflow`, ov.sw <= ov.cw + 1, `${ov.sw} vs ${ov.cw}`);
    await shot(page, { path: `${OUT}/${vp}-${slug(route)}-top.png` });
    await scrollAll(page);
    if (vp !== "tablet") await shot(page, { path: `${OUT}/${vp}-${slug(route)}-full.png`, fullPage: true });
    // reveals take ~1.2s from the moment a headline scrolls into view: allow them to finish
    const unsettled = () => [...document.querySelectorAll("h1 .overflow-hidden > span, h2 .overflow-hidden > span")].filter((e) => Math.abs(new DOMMatrix(getComputedStyle(e).transform).f) > 1).map((e) => e.textContent);
    await page.waitForFunction(`(${unsettled})().length === 0`, null, { timeout: 4000 }).catch(() => {});
    const stuck = await page.evaluate(unsettled);
    check(`${tag} headlines revealed`, stuck.length === 0, stuck.join(" | "));
    const unnamed = await page.evaluate(() => [...document.querySelectorAll("a,button")].filter((e) => getComputedStyle(e).visibility !== "hidden" && !(e.textContent || e.getAttribute("aria-label") || "").trim()).length);
    check(`${tag} links/buttons named`, unnamed === 0, `${unnamed}`);
    const stale = await page.evaluate(() => (document.body.innerText.match(/Nitimaan(?! Mathur)|\.example\b/gi) ?? []).join(","));
    check(`${tag} no old brand or placeholder addresses`, stale === "", stale);
    (await page.evaluate(() => [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute("href")))).forEach((l) => links.add(l));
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
  for (const [from, to] of [["/company", "/about"], ["/research", "/technology"], ["/research/x", "/technology"], ["/solutions/agriculture", "/technology"], ["/newsroom", "/"]]) {
    await page.goto(BASE + from, { waitUntil: "networkidle" }); await page.waitForTimeout(500);
    check(`${from} redirects to ${to}`, new URL(page.url()).pathname === to, new URL(page.url()).pathname);
  }
  await ctx.close();
}

// ---- hero: 3D story (software WebGL allowed so it also runs without a GPU)
{
  const gl = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
  for (const [vp, [width, height]] of Object.entries({ desktop: [1440, 900], mobile: [390, 844] })) {
    const ctx = await gl.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(BASE + "/?hero=3d", { waitUntil: "networkidle" });
    const ready = await page.waitForSelector('[data-hero-ready="true"]', { timeout: 30000 }).then(() => true, () => false);
    check(`${vp} hero: 3D scene starts`, ready && (await page.locator("[data-hero] canvas").count()) === 1);
    for (const [f, stage] of [[0, "0"], [0.46, "1"], [1, "2"]]) {
      await page.evaluate((f) => { const s = document.querySelector("[data-hero]"); window.scrollTo({ top: (s.offsetHeight - innerHeight) * f, behavior: "instant" }); }, f);
      await page.waitForTimeout(1500);
      const got = await page.locator("[data-stage]").getAttribute("data-stage");
      const top = await page.locator("[data-stage]").evaluate((e) => Math.round(e.getBoundingClientRect().top));
      const live = await page.locator("[data-hero-copy]:not([inert])").getAttribute("data-hero-copy");
      check(`${vp} hero: scroll ${f} -> chapter ${stage}, pinned, one copy active`, got === stage && live === stage && Math.abs(top) <= 1, `stage=${got} copy=${live} top=${top}`);
      // only the active chapter's headline may be visible (earlier ones must have left)
      await page.waitForTimeout(700);
      const showing = await page.evaluate(() => [...document.querySelectorAll("[data-hero-copy]")].filter((c) => [...c.querySelectorAll("h1, h2")].some((h) => [h, ...h.querySelectorAll(".rise")].filter((e) => e.classList.contains("rise")).some((e) => +getComputedStyle(e).opacity > 0.05))).map((c) => c.dataset.heroCopy).join(","));
      check(`${vp} hero: chapter ${stage} shows only its own headline`, showing === stage, showing);
      await shot(page, { path: `${OUT}/${vp}-hero-${stage}.png` });
    }
    await page.getByRole("button", { name: /^Chapter 1/ }).click(); await page.waitForTimeout(2000);
    check(`${vp} hero: chapter button jumps back`, (await page.locator("[data-stage]").getAttribute("data-stage")) === "0");
    // Leaving and returning must not leak canvases. Navigate inside the app (no reload, so the old
    // scene has to clean itself up) and return to ?hero=3d: a plain "/" lets the page choose, and on
    // machines without a GPU it rightly shows the still image instead.
    for (const trip of [1, 2]) {
      await page.locator('#site-footer a[href="/about"]').click();
      await page.waitForURL("**/about"); await page.waitForTimeout(1800);
      const away = await page.locator("canvas[aria-hidden]").evaluateAll((c) => c.filter((x) => x.closest("[data-hero]")).length);
      await page.evaluate(() => { history.pushState({}, "", "/?hero=3d"); dispatchEvent(new PopStateEvent("popstate")); });
      await page.waitForSelector('[data-hero-ready="true"]', { timeout: 30000 }).catch(() => {});
      const back = await page.evaluate(() => ({ mode: document.querySelector("[data-hero]")?.dataset.hero, canvas: document.querySelectorAll("[data-hero] canvas").length }));
      check(`${vp} hero: round trip ${trip} leaves no canvas behind and has exactly one on return`, away === 0 && back.mode === "3d" && back.canvas === 1, JSON.stringify({ away, ...back }));
    }
    check(`${vp} hero: no errors`, errors.length === 0, errors.join(" | "));
    await ctx.close();
  }
  await gl.close();
}

// ---- brand artwork and page curtain
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const art = new Map();
  page.on("response", (r) => r.url().includes("/brand/") && art.set(new URL(r.url()).pathname, r.status()));
  await page.goto(BASE + "/about", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  const logo = await page.locator("header .brand-lockup").evaluate((e) => ({ w: Math.round(e.getBoundingClientRect().width), h: Math.round(e.getBoundingClientRect().height), loaded: e.complete && e.naturalWidth > 0 }));
  check("supplied logo shows in the header at its own proportions", logo.loaded && art.get("/brand/lockup.png") === 200 && Math.abs(logo.w / logo.h - 768 / 182) < 0.15, JSON.stringify(logo));
  await page.locator('header nav[aria-label="Primary"]').getByRole("link", { name: "Join Us" }).click();
  const covered = await page.waitForFunction(() => [...document.querySelectorAll(".curtain")].some((c) => { const r = c.getBoundingClientRect(); return r.top < 80 && r.bottom > innerHeight - 80; }), null, { timeout: 3000 }).then(() => true, () => false);
  check("page change runs the curtain across the screen", covered);
  await page.waitForTimeout(1800);
  const parked = await page.evaluate(() => [...document.querySelectorAll(".curtain")].every((c) => c.getBoundingClientRect().bottom <= 0));
  check("curtain clears the page afterwards", parked && new URL(page.url()).pathname === "/join-us");
  await ctx.close();
}

// ---- hero: still fallback (forced, reduced motion, and no WebGL)
for (const [name, opts, url, init] of [
  ["forced", {}, "/?hero=still", null],
  ["reduced motion", { reducedMotion: "reduce" }, "/", null],
  ["no WebGL", {}, "/", () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return String(t).startsWith("webgl") ? null : g.call(this, t, ...a); }; }],
]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  if (init) await page.addInitScript(init);
  await page.goto(BASE + url, { waitUntil: "networkidle" }); await page.waitForTimeout(2500);
  const info = await page.evaluate(() => ({ mode: document.querySelector("[data-hero]").dataset.hero, imgs: [...document.querySelectorAll("[data-hero] img")].map((i) => i.naturalWidth > 0), canvas: document.querySelectorAll("[data-hero] canvas").length, heads: [...document.querySelectorAll("[data-hero] h1, [data-hero] h2")].length }));
  check(`hero still (${name}): images load, all three chapters shown, no canvas`, info.mode === "still" && info.canvas === 0 && info.heads === 3 && info.imgs.length === 3 && info.imgs.every(Boolean), JSON.stringify(info));
  await ctx.close();
}

// ---- desktop interactions
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/about", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  const nav = page.locator('header nav[aria-label="Primary"]');
  const labels = (await nav.locator(":scope > a, :scope > div > a").allInnerTexts()).map((t) => t.trim());
  check("header shows exactly the four pages", labels.join("|") === "Technology|About Us|Join Us|Contact", labels.join("|"));

  const text = await page.locator("main").innerText();
  const names = ["Nitimaan Mathur", "Bhavik Jain", "Gulshan Sharma", "Gaurav Gupta", "Aashima Mathur", "Kapxha Dynamics Private Limited", "DIPP169920"];
  const missing = names.filter((n) => !text.includes(n));
  check("About lists the team and company details, spelled as in the deck", missing.length === 0, missing.join(", "));
  check("About shows no team photographs", (await page.locator("section[aria-labelledby=team] img").count()) === 0);

  const menu = page.locator("#menu-Technology");
  const chevron = nav.getByRole("button", { name: /Technology pages/ });
  await nav.getByRole("link", { name: "Technology", exact: true }).hover(); await page.waitForTimeout(600);
  check("hovering Technology opens the menu: ARISMONO + 4 systems", (await menu.locator("ul a").count()) === 5);
  await shot(page, { path: `${OUT}/desktop-megamenu.png` });
  await chevron.click(); await page.waitForTimeout(400);
  check("mouse click on the chevron keeps the hover menu open", (await menu.count()) === 1);
  await page.keyboard.press("Escape"); await page.waitForTimeout(500);
  check("Escape closes mega menu", (await menu.count()) === 0);
  await chevron.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(500);
  check("keyboard opens the menu from the chevron", (await menu.count()) === 1);
  await page.keyboard.press("Escape"); await page.waitForTimeout(400);
  await nav.getByRole("link", { name: "Technology", exact: true }).click(); await page.waitForTimeout(1600);
  check("clicking Technology opens its home page", new URL(page.url()).pathname === "/technology" && (await menu.count()) === 0);
  const cards = await page.locator('main a[href^="/technology/"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  const tall = await page.evaluate(() => document.querySelector("main").getBoundingClientRect().height / innerHeight);
  check("Technology home is short and links ARISMONO + 4 systems", cards.length === 5 && cards[0] === "/technology/arismono" && tall < 2, `${cards.length} links, ${tall.toFixed(2)} screens`);
  await shot(page, { path: `${OUT}/desktop-technology-home.png`, fullPage: true });
  // still over the item after clicking: the arrow reopens it; so does leaving and coming back
  await chevron.click(); await page.waitForTimeout(500);
  check("after clicking through, the arrow reopens the menu", (await menu.count()) === 1);
  await page.keyboard.press("Escape"); await page.mouse.move(700, 600); await page.waitForTimeout(500);
  await chevron.hover(); await page.waitForTimeout(500);
  check("leaving and returning reopens the menu on hover", (await menu.count()) === 1);
  await menu.getByRole("link", { name: /Tactical Rover/ }).click(); await page.waitForTimeout(1600);
  check("mega menu link navigates and closes", new URL(page.url()).pathname === "/technology/tactical-rover" && (await menu.count()) === 0);
  check("breadcrumb present on detail", (await page.locator('nav[aria-label="Breadcrumb"] a').first().innerText()).toLowerCase() === "technology");
  await page.getByRole("link", { name: /Next system/ }).scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: /Next system/ }).click(); await page.waitForTimeout(1400);
  check("next system -> nano swarm", new URL(page.url()).pathname === "/technology/nano-swarm");
  check("last system has no 'Next' link", (await page.getByRole("link", { name: /Next system/ }).count()) === 0);

  // ARISMONO loop
  await page.goto(BASE + "/technology/arismono", { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  const rows = page.locator("section[aria-labelledby=arismono] ol button");
  check("ARISMONO lists six layers", (await rows.count()) === 6);
  await rows.nth(3).scrollIntoViewIfNeeded(); await rows.nth(3).hover(); await page.waitForTimeout(900);
  check("hovering a layer selects it", (await rows.nth(3).getAttribute("aria-expanded")) === "true" && (await page.locator("[data-active]").getAttribute("data-active")) === "3");
  await page.waitForTimeout(3500);
  check("selection stays put once the visitor takes over", (await page.locator("[data-active]").getAttribute("data-active")) === "3");
  await shot(page, { path: `${OUT}/desktop-arismono.png` });

  // systems panels on home
  await page.goto(BASE + "/?hero=still", { waitUntil: "networkidle" }); await page.waitForTimeout(1000);
  const panels = page.locator("#systems article");
  await panels.nth(2).scrollIntoViewIfNeeded(); await panels.nth(2).hover(); await page.waitForTimeout(1200);
  const g = await panels.evaluateAll((els) => els.map((e) => +getComputedStyle(e).flexGrow));
  check("4 system panels; hovered one opens", g.length === 4 && g[2] > g[0] && g[2] > g[3], g.join(","));
  const clipped = await page.evaluate(() => [...document.querySelectorAll("#systems article h3")].filter((h) => { const a = h.closest("article").getBoundingClientRect(), r = h.getBoundingClientRect(); return r.right > a.right + 1 || r.left < a.left - 1 || r.bottom > a.bottom + 1 || r.top < a.top - 1; }).map((h) => h.textContent));
  check("system panel titles not clipped", clipped.length === 0, clipped.join(" | "));
  await shot(page, { path: `${OUT}/desktop-systems.png` });

  // contact form
  await page.goto(BASE + "/contact", { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /Send message/ }).click(); await page.waitForTimeout(300);
  check("empty contact form shows 3 alerts", (await page.locator('form [role="alert"]').count()) === 3);
  check("first invalid field focused", (await page.evaluate(() => document.activeElement?.id)) === "name");
  await page.fill("#name", "Test User"); await page.fill("#email", "not-an-email"); await page.fill("#message", "short");
  await page.getByRole("button", { name: /Send message/ }).click(); await page.waitForTimeout(300);
  check("invalid email and short message still flagged", (await page.locator('form [role="alert"]').count()) === 2);
  await page.fill("#email", "test@example.com"); await page.fill("#message", "I would like to discuss a collaboration.");
  await page.getByRole("button", { name: /Send message/ }).click(); await page.waitForTimeout(800);
  check("valid form: confirmation shown, no alerts", (await page.locator('form [role="status"]').count()) === 1 && (await page.locator('form [role="alert"]').count()) === 0);

  // Join Us: apply by area
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await page.goto(BASE + "/join-us", { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
  const hrefs = await page.locator('#apply a[href^="mailto:"]').evaluateAll((a) => a.map((x) => decodeURIComponent(x.getAttribute("href"))));
  check("8 application cards, each an email with its own subject and a CV prompt", hrefs.length === 8 && new Set(hrefs.map((h) => h.match(/subject=([^&]+)/)[1])).size === 8 && hrefs.every((h) => h.startsWith("mailto:business@kapxhadynamics.com?") && h.includes("attach your CV")), `${hrefs.length}`);
  check("subject names the chosen area", hrefs[1].includes("subject=Application: Computer vision & perception — Kapxha Dynamics") && hrefs[7].includes("subject=General application"), hrefs[1]?.slice(0, 140));
  const jt = await page.locator("main").innerText();
  const screens = await page.evaluate(() => document.querySelector("main").getBoundingClientRect().height / innerHeight);
  const applyTop = await page.evaluate(() => document.getElementById("apply").getBoundingClientRect().top / innerHeight);
  check("Join Us is short, no empty-vacancy block, cards within the first screen", !/no listed vacancies|open positions/i.test(jt) && screens < 3 && applyTop < 1, `${screens.toFixed(2)} screens, cards at ${applyTop.toFixed(2)}`);
  await shot(page, { path: `${OUT}/desktop-join.png`, fullPage: true });
  await page.getByRole("button", { name: "Copy address" }).click(); await page.waitForTimeout(400);
  check("copy button copies the address and confirms", (await page.evaluate(() => navigator.clipboard.readText())) === "business@kapxhadynamics.com" && (await page.getByRole("button", { name: /Copied/ }).count()) === 1);

  // FAQ
  const faq = page.locator("section[aria-labelledby=faq] button[aria-expanded]");
  await faq.nth(2).scrollIntoViewIfNeeded(); await faq.nth(2).click(); await page.waitForTimeout(500);
  check("FAQ has 5 questions", (await faq.count()) === 5);
  check("FAQ opens clicked item and closes others", (await faq.nth(2).getAttribute("aria-expanded")) === "true" && (await faq.nth(0).getAttribute("aria-expanded")) === "false");

  await page.reload({ waitUntil: "networkidle" }); await page.keyboard.press("Tab");
  check("first Tab focuses skip link", (await page.evaluate(() => document.activeElement?.textContent)) === "Skip to content");
  await ctx.close();
}

// ---- hamburger menu on phone and tablet
for (const [vp, w, h] of [["mobile", 390, 844], ["tablet", 820, 1180]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE + "/about", { waitUntil: "networkidle" }); await page.waitForTimeout(1500);
  check(`${vp}: desktop nav hidden`, !(await page.locator('header nav[aria-label="Primary"]').isVisible()));
  await page.getByRole("button", { name: "Open menu" }).tap(); await page.waitForTimeout(900);
  const menu = page.locator("#mobile-menu");
  const box = await menu.boundingBox();
  const bg = await menu.evaluate((e) => ({ bg: getComputedStyle(e).backgroundColor, op: +getComputedStyle(e).opacity }));
  check(`${vp}: menu fills viewport and is opaque`, box.width >= w - 1 && box.height >= h - 1 && bg.op === 1 && bg.bg !== "rgba(0, 0, 0, 0)");
  await page.getByRole("button", { name: "Show Technology pages" }).tap(); await page.waitForTimeout(700);
  await shot(page, { path: `${OUT}/${vp}-menu.png` });
  await menu.getByRole("link", { name: /Portable Interceptor/ }).tap(); await page.waitForTimeout(1500);
  check(`${vp}: menu child link navigates and closes`, new URL(page.url()).pathname === "/technology/portable-interceptor" && (await menu.count()) === 0);
  await page.getByRole("button", { name: "Open menu" }).tap(); await page.waitForTimeout(900);
  const c = await menu.getByRole("link", { name: /Contact/ }).boundingBox();
  const l = await menu.getByRole("link", { name: "Join Us" }).boundingBox();
  check(`${vp}: Contact below last link`, c.y > l.y + l.height + 10);
  await page.keyboard.press("Escape"); await page.waitForTimeout(600);
  check(`${vp}: Escape closes menu`, (await menu.count()) === 0);
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" }); await page.waitForTimeout(800);
  check("reduced motion: marquee stopped", (await page.evaluate(() => getComputedStyle(document.querySelector(".marquee-track")).animationName)) === "none");
  await ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (OUT) fs.writeFileSync(`${OUT}/results-routes.json`, JSON.stringify(results, null, 1));
process.exit(failed.length ? 1 : 0);
