// What visitors do: navigation, menus, panels, forms, accordions and copy buttons.
import { chromium } from "playwright";
import { BASE, check, finish, OUT, shot } from "../lib/harness.mjs";

const browser = await chromium.launch();

// ---- brand artwork and page curtain
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const art = new Map();
  page.on("response", (r) => r.url().includes("/brand/") && art.set(new URL(r.url()).pathname, r.status()));
  await page.goto(BASE + "/about", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const logo = await page.locator("header .brand-lockup").evaluate((e) => ({
    w: Math.round(e.getBoundingClientRect().width),
    h: Math.round(e.getBoundingClientRect().height),
    loaded: e.complete && e.naturalWidth > 0,
  }));
  check(
    "supplied logo shows in the header at its own proportions",
    logo.loaded && art.get("/brand/lockup.png") === 200 && Math.abs(logo.w / logo.h - 768 / 182) < 0.15,
    JSON.stringify(logo),
  );
  await page.locator('header nav[aria-label="Primary"]').getByRole("link", { name: "Join Us" }).click();
  const covered = await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll(".curtain")].some((c) => {
          const r = c.getBoundingClientRect();
          return r.top < 80 && r.bottom > innerHeight - 80;
        }),
      null,
      { timeout: 3000 },
    )
    .then(
      () => true,
      () => false,
    );
  check("page change runs the curtain across the screen", covered);
  await page.waitForTimeout(1800);
  const parked = await page.evaluate(() =>
    [...document.querySelectorAll(".curtain")].every((c) => c.getBoundingClientRect().bottom <= 0),
  );
  check("curtain clears the page afterwards", parked && new URL(page.url()).pathname === "/join-us");
  await ctx.close();
}

// ---- desktop interactions
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/about", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const nav = page.locator('header nav[aria-label="Primary"]');
  const labels = (await nav.locator(":scope > a, :scope > div > a").allInnerTexts()).map((t) => t.trim());
  check(
    "header shows exactly the four pages",
    labels.join("|") === "Technology|About Us|Join Us|Contact",
    labels.join("|"),
  );

  const text = await page.locator("main").innerText();
  const names = [
    "Nitimaan Mathur",
    "Bhavik Jain",
    "Gulshan Sharma",
    "Gaurav Gupta",
    "Aashima Mathur",
    "Kapxha Dynamics Private Limited",
    "DIPP169920",
  ];
  const missing = names.filter((n) => !text.includes(n));
  check("About lists the team and company details, spelled as in the deck", missing.length === 0, missing.join(", "));
  check("About shows no team photographs", (await page.locator("section[aria-labelledby=team] img").count()) === 0);

  const menu = page.locator("#menu-Technology");
  const chevron = nav.getByRole("button", { name: /Technology pages/ });
  await nav.getByRole("link", { name: "Technology", exact: true }).hover();
  await page.waitForTimeout(600);
  check("hovering Technology opens the menu: ARISMONO + 4 systems", (await menu.locator("ul a").count()) === 5);
  await shot(page, { path: `${OUT}/desktop-megamenu.png` });
  await chevron.click();
  await page.waitForTimeout(400);
  check("mouse click on the chevron keeps the hover menu open", (await menu.count()) === 1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  check("Escape closes mega menu", (await menu.count()) === 0);
  await chevron.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  check("keyboard opens the menu from the chevron", (await menu.count()) === 1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  await nav.getByRole("link", { name: "Technology", exact: true }).click();
  await page.waitForTimeout(1600);
  check(
    "clicking Technology opens its home page",
    new URL(page.url()).pathname === "/technology" && (await menu.count()) === 0,
  );
  const cards = await page
    .locator('main a[href^="/technology/"]')
    .evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  const tall = await page.evaluate(() => document.querySelector("main").getBoundingClientRect().height / innerHeight);
  check(
    "Technology home is short (a header and the four cards) and links ARISMONO + 4 systems",
    cards.length === 5 && cards[0] === "/technology/arismono" && tall < 2.25,
    `${cards.length} links, ${tall.toFixed(2)} screens`,
  );
  await shot(page, { path: `${OUT}/desktop-technology-home.png`, fullPage: true });
  // still over the item after clicking: the arrow reopens it; so does leaving and coming back
  await chevron.click();
  await page.waitForTimeout(500);
  check("after clicking through, the arrow reopens the menu", (await menu.count()) === 1);
  await page.keyboard.press("Escape");
  await page.mouse.move(700, 600);
  await page.waitForTimeout(500);
  await chevron.hover();
  await page.waitForTimeout(500);
  check("leaving and returning reopens the menu on hover", (await menu.count()) === 1);
  await menu.getByRole("link", { name: /Tactical Rover/ }).click();
  await page.waitForTimeout(1600);
  check(
    "mega menu link navigates and closes",
    new URL(page.url()).pathname === "/technology/tactical-rover" && (await menu.count()) === 0,
  );
  check(
    "breadcrumb present on detail",
    (await page.locator('nav[aria-label="Breadcrumb"] a').first().innerText()).toLowerCase() === "technology",
  );
  await page.getByRole("link", { name: /Next system/ }).scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: /Next system/ }).click();
  await page.waitForTimeout(1400);
  check("next system -> nano swarm", new URL(page.url()).pathname === "/technology/nano-swarm");
  check("last system has no 'Next' link", (await page.getByRole("link", { name: /Next system/ }).count()) === 0);

  // ARISMONO loop
  await page.goto(BASE + "/technology/arismono", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const loop = page.locator("section[aria-labelledby=arismono]");
  const rows = loop.locator("ol button");
  check("ARISMONO lists six layers", (await rows.count()) === 6);
  await rows.nth(3).scrollIntoViewIfNeeded();
  await rows.nth(3).hover();
  await page.waitForTimeout(900);
  check(
    "hovering a layer selects it",
    (await rows.nth(3).getAttribute("aria-expanded")) === "true" &&
      (await loop.locator("[data-active]").getAttribute("data-active")) === "3",
  );
  await page.waitForTimeout(3500);
  check(
    "selection stays put once the visitor takes over",
    (await loop.locator("[data-active]").getAttribute("data-active")) === "3",
  );
  await shot(page, { path: `${OUT}/desktop-arismono.png` });

  // every technology header is a live 3D drawing that can be turned by dragging
  for (const path of ["arismono", "autonomous-mind", "portable-interceptor", "tactical-rover", "nano-swarm"]) {
    await page.goto(`${BASE}/technology/${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    const stage = page.locator(".holo-stage").first();
    const picture = () => stage.locator("canvas").evaluate((c) => c.toDataURL());
    const before = await picture();
    const area = await stage.boundingBox();
    await page.mouse.move(area.x + area.width * 0.8, area.y + area.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(area.x + area.width * 0.3, area.y + area.height * 0.5, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    check(
      `${path}: header drawing renders and turns on drag`,
      before.length > 20000 && (await picture()) !== before && (await stage.getAttribute("data-turned")) !== null,
    );
  }

  // footage heroes
  for (const [path, clip] of [
    ["about", "formation"],
    ["technology", "tracking-sky"],
    ["join-us", "tracking-town"],
  ]) {
    await page.goto(`${BASE}/${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    const src = await page.locator("main section").first().locator("video").getAttribute("src");
    check(`${path}: header plays its footage`, src === `/media/field/${clip}.mp4`, src ?? "");
  }

  // home page: software first, then what is built on it
  await page.goto(BASE + "/?hero=still", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  const order = await page.evaluate(() => [...document.querySelectorAll("main > section h2[id]")].map((h) => h.id));
  check(
    "home sections run core, systems, platform, problem, footage, applications, backers",
    order.join(",") === "arismono,systems-h,platform,problem,field,beyond,backers",
    order.join(","),
  );
  const systems = page.locator('#systems a[href^="/technology/"]');
  const systemHrefs = await systems.evaluateAll((a) => a.map((x) => x.getAttribute("href")));
  check(
    "one core and four systems built on it",
    systemHrefs.length === 5 && systemHrefs[0] === "/technology/arismono",
    systemHrefs.join(","),
  );
  await page.locator("#systems").scrollIntoViewIfNeeded();
  for (const link of await systems.all()) await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const previews = () =>
    page
      .locator("#systems canvas")
      .evaluateAll((all) => all.map((c) => `${c.toDataURL().length}:${c.toDataURL().slice(-60)}`));
  const lightPreviews = await previews();
  check(
    "each system card draws a live preview",
    lightPreviews.length === 4 && lightPreviews.every((p) => Number(p.split(":")[0]) > 5000),
    lightPreviews.map((p) => p.split(":")[0]).join(","),
  );
  const bands = await page.evaluate(() => {
    const shade = (el) => getComputedStyle(el).backgroundColor;
    const section = (id) => document.getElementById(id).closest("section");
    return [
      shade(section("arismono")),
      shade(section("field").querySelector("[data-theme=dark]")),
      shade(section("platform")),
    ];
  });
  const isDark = (color) =>
    color
      .match(/\d+/g)
      .slice(0, 3)
      .every((channel) => Number(channel) < 40);
  check(
    "on the light theme only the footage band is dark",
    !isDark(bands[0]) && isDark(bands[1]) && bands[2] === "rgb(235, 232, 223)",
    bands.join(" | "),
  );
  const homeText = await page.locator("main").innerText();
  check(
    "home carries the call's wording",
    /many autonomous\s+systems\./i.test(homeText) &&
      /our own core ip/i.test(homeText) &&
      !/many aircraft/i.test(homeText),
  );
  await shot(page, { path: `${OUT}/desktop-home.png`, fullPage: true });

  // field footage: posters first, nothing downloaded until it nears the screen, and each can be paused
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const videos = page.locator("section:has(#field) video");
  const early = await videos.evaluateAll((all) => all.map((v) => v.getAttribute("src")));
  check(
    "three clips, none requested while off screen",
    early.length === 3 && early.every((src) => !src),
    early.join(","),
  );
  const posters = await videos.evaluateAll((all) => Promise.all(all.map(async (v) => (await fetch(v.poster)).ok)));
  check("every clip has a first frame", posters.length === 3 && posters.every(Boolean), posters.join(","));
  await page.locator("section:has(#field) ul:has(video)").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  const clipSources = await page
    .locator("section:has(#field) ul:has(video) video")
    .evaluateAll((all) =>
      Promise.all(
        all.map(async (v) => v.getAttribute("src") && (await fetch(v.getAttribute("src"), { method: "HEAD" })).ok),
      ),
    );
  check("clips load once on screen", clipSources.length === 2 && clipSources.every(Boolean), clipSources.join(","));
  const pause = page
    .locator("section:has(#field) ul:has(video)")
    .getByRole("button", { name: "Pause footage" })
    .first();
  await pause.click();
  check(
    "footage can be paused",
    (await page.locator("section:has(#field) ul:has(video)").getByRole("button", { name: "Play footage" }).count()) ===
      1,
  );

  // the two animated explainers: four steps each, steerable and pausable
  const stories = page.locator("section:has(#problem) article");
  check("two animated explainers", (await stories.locator("canvas[role=img]").count()) === 2);
  for (let i = 0; i < 2; i++) {
    const story = stories.nth(i);
    await story.scrollIntoViewIfNeeded();
    await story.getByRole("button", { name: "Pause animation" }).click();
    const steps = story.locator("ol button");
    const picture = () =>
      story.locator("canvas").evaluate((c) => c.toDataURL().length + ":" + c.toDataURL().slice(-80));
    await steps.nth(0).click();
    const first = await picture();
    await steps.nth(2).click();
    await page.waitForTimeout(150);
    check(
      `explainer ${i + 1} jumps to a chosen step and redraws`,
      (await steps.count()) === 4 &&
        (await steps.nth(2).getAttribute("aria-current")) === "step" &&
        (await picture()) !== first,
    );
  }
  await page.locator("header button[aria-label^='Switch to']").first().click();
  await page.waitForTimeout(1500);
  const darkPreviews = await previews();
  check(
    "system previews follow the theme",
    darkPreviews.every((p, i) => p !== lightPreviews[i]),
  );
  await page.locator("header button[aria-label^='Switch to']").first().click();
  await page.waitForTimeout(1200);

  // contact form
  await page.goto(BASE + "/contact", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /Send message/ }).click();
  await page.waitForTimeout(300);
  check("empty contact form shows 3 alerts", (await page.locator('form [role="alert"]').count()) === 3);
  check("first invalid field focused", (await page.evaluate(() => document.activeElement?.id)) === "name");
  await page.fill("#name", "Test User");
  await page.fill("#email", "not-an-email");
  await page.fill("#message", "short");
  await page.getByRole("button", { name: /Send message/ }).click();
  await page.waitForTimeout(300);
  check("invalid email and short message still flagged", (await page.locator('form [role="alert"]').count()) === 2);
  await page.fill("#email", "test@example.com");
  await page.fill("#message", "I would like to discuss a collaboration.");
  await page.getByRole("button", { name: /Send message/ }).click();
  await page.waitForTimeout(800);
  check(
    "valid form: confirmation shown, no alerts",
    (await page.locator('form [role="status"]').count()) === 1 &&
      (await page.locator('form [role="alert"]').count()) === 0,
  );

  // Join Us: apply by area
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await page.goto(BASE + "/join-us", { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  const hrefs = await page
    .locator('#apply a[href^="mailto:"]')
    .evaluateAll((a) => a.map((x) => decodeURIComponent(x.getAttribute("href"))));
  check(
    "8 application cards, each an email with its own subject and a CV prompt",
    hrefs.length === 8 &&
      new Set(hrefs.map((h) => h.match(/subject=([^&]+)/)[1])).size === 8 &&
      hrefs.every((h) => h.startsWith("mailto:business@kapxhadynamics.com?") && h.includes("attach your CV")),
    `${hrefs.length}`,
  );
  check(
    "subject names the chosen area",
    hrefs[1].includes("subject=Application: Computer vision & perception — Kapxha Dynamics") &&
      hrefs[7].includes("subject=General application"),
    hrefs[1]?.slice(0, 140),
  );
  const jt = await page.locator("main").innerText();
  const screens = await page.evaluate(
    () => document.querySelector("main").getBoundingClientRect().height / innerHeight,
  );
  const applyTop = await page.evaluate(
    () => document.getElementById("apply").getBoundingClientRect().top / innerHeight,
  );
  check(
    "Join Us is short, no empty-vacancy block, cards within the first screen",
    !/no listed vacancies|open positions/i.test(jt) && screens < 3 && applyTop < 1,
    `${screens.toFixed(2)} screens, cards at ${applyTop.toFixed(2)}`,
  );
  await shot(page, { path: `${OUT}/desktop-join.png`, fullPage: true });
  await page.getByRole("button", { name: "Copy address" }).click();
  await page.waitForTimeout(400);
  check(
    "copy button copies the address and confirms",
    (await page.evaluate(() => navigator.clipboard.readText())) === "business@kapxhadynamics.com" &&
      (await page.getByRole("button", { name: /Copied/ }).count()) === 1,
  );

  // FAQ
  const faq = page.locator("section[aria-labelledby=faq] button[aria-expanded]");
  await faq.nth(2).scrollIntoViewIfNeeded();
  await faq.nth(2).click();
  await page.waitForTimeout(500);
  check("FAQ has 5 questions", (await faq.count()) === 5);
  check(
    "FAQ opens clicked item and closes others",
    (await faq.nth(2).getAttribute("aria-expanded")) === "true" &&
      (await faq.nth(0).getAttribute("aria-expanded")) === "false",
  );

  await page.reload({ waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  check(
    "first Tab focuses skip link",
    (await page.evaluate(() => document.activeElement?.textContent)) === "Skip to content",
  );
  await ctx.close();
}

// ---- hamburger menu on phone and tablet
for (const [vp, w, h] of [
  ["mobile", 390, 844],
  ["tablet", 820, 1180],
]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(BASE + "/about", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  check(`${vp}: desktop nav hidden`, !(await page.locator('header nav[aria-label="Primary"]').isVisible()));
  await page.getByRole("button", { name: "Open menu" }).tap();
  await page.waitForTimeout(900);
  const menu = page.locator("#mobile-menu");
  const box = await menu.boundingBox();
  const bg = await menu.evaluate((e) => ({
    bg: getComputedStyle(e).backgroundColor,
    op: +getComputedStyle(e).opacity,
  }));
  check(
    `${vp}: menu fills viewport and is opaque`,
    box.width >= w - 1 && box.height >= h - 1 && bg.op === 1 && bg.bg !== "rgba(0, 0, 0, 0)",
  );
  await page.getByRole("button", { name: "Show Technology pages" }).tap();
  await page.waitForTimeout(700);
  await shot(page, { path: `${OUT}/${vp}-menu.png` });
  await menu.getByRole("link", { name: /Portable Interceptor/ }).tap();
  await page.waitForTimeout(1500);
  check(
    `${vp}: menu child link navigates and closes`,
    new URL(page.url()).pathname === "/technology/portable-interceptor" && (await menu.count()) === 0,
  );
  await page.getByRole("button", { name: "Open menu" }).tap();
  await page.waitForTimeout(900);
  const c = await menu.getByRole("link", { name: /Contact/ }).boundingBox();
  const l = await menu.getByRole("link", { name: "Join Us" }).boundingBox();
  check(`${vp}: Contact below last link`, c.y > l.y + l.height + 10);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  check(`${vp}: Escape closes menu`, (await menu.count()) === 0);
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  check(
    "reduced motion: marquee stopped",
    (await page.evaluate(() => getComputedStyle(document.querySelector(".marquee-track")).animationName)) === "none",
  );
  await ctx.close();
}

await browser.close();
finish("interactions");
