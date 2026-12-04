// The home hero: the scroll-driven 3D story and its still fallbacks.
import { chromium } from "playwright";
import { BASE, check, collectErrors, finish, OUT, poll, shot } from "../lib/harness.mjs";

const browser = await chromium.launch();

/** Software-rendered WebGL on CI can take seconds per transition, so wait for states, not for time. */
const SETTLE = { timeout: 15000 };

/** Indexes of the chapters whose headline is currently visible, e.g. "1". Runs in the page. */
const visibleHeadlines = () =>
  [...document.querySelectorAll("[data-hero-copy]")]
    .filter((chapter) =>
      [...chapter.querySelectorAll("h1, h2")].some((heading) =>
        [heading, ...heading.querySelectorAll(".rise")].some(
          (el) => el.classList.contains("rise") && +getComputedStyle(el).opacity > 0.05,
        ),
      ),
    )
    .map((chapter) => chapter.dataset.heroCopy)
    .join(",");

// ---- hero: 3D story (software WebGL allowed so it also runs without a GPU)
{
  const gl = await chromium.launch({ args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
  for (const [vp, [width, height]] of Object.entries({ desktop: [1440, 900], mobile: [390, 844] })) {
    const ctx = await gl.newContext({ viewport: { width, height } });
    const page = await ctx.newPage();
    const errors = collectErrors(page);
    await page.goto(BASE + "/?hero=3d", { waitUntil: "networkidle" });
    const ready = await page.waitForSelector('[data-hero-ready="true"]', { timeout: 30000 }).then(
      () => true,
      () => false,
    );
    check(`${vp} hero: 3D scene starts`, ready && (await page.locator("[data-hero] canvas").count()) === 1);
    for (const [f, stage] of [
      [0, "0"],
      [0.46, "1"],
      [1, "2"],
    ]) {
      await page.evaluate((f) => {
        const s = document.querySelector("[data-hero]");
        window.scrollTo({ top: (s.offsetHeight - innerHeight) * f, behavior: "instant" });
      }, f);
      const got = await poll(
        () => page.locator("[data-stage]").getAttribute("data-stage"),
        (value) => value === stage,
        SETTLE,
      );
      const top = await page.locator("[data-stage]").evaluate((e) => Math.round(e.getBoundingClientRect().top));
      const live = await page.locator("[data-hero-copy]:not([inert])").getAttribute("data-hero-copy");
      check(
        `${vp} hero: scroll ${f} -> chapter ${stage}, pinned, one copy active`,
        got === stage && live === stage && Math.abs(top) <= 1,
        `stage=${got} copy=${live} top=${top}`,
      );
      // only the active chapter's headline may be visible (earlier ones must have left)
      const showing = await poll(
        () => page.evaluate(visibleHeadlines),
        (value) => value === stage,
        SETTLE,
      );
      check(`${vp} hero: chapter ${stage} shows only its own headline`, showing === stage, showing);
      await shot(page, { path: `${OUT}/${vp}-hero-${stage}.png` });
    }
    await page.getByRole("button", { name: /^Chapter 1/ }).click();
    await page.waitForTimeout(2000);
    check(
      `${vp} hero: chapter button jumps back`,
      (await page.locator("[data-stage]").getAttribute("data-stage")) === "0",
    );
    // Leaving and returning must not leak canvases. Navigate inside the app (no reload, so the old
    // scene has to clean itself up) and return to ?hero=3d: a plain "/" lets the page choose, and on
    // machines without a GPU it rightly shows the still image instead.
    for (const trip of [1, 2]) {
      await page.locator('#site-footer a[href="/about"]').click();
      await page.waitForURL("**/about");
      await page.waitForTimeout(1800);
      const away = await page
        .locator("canvas[aria-hidden]")
        .evaluateAll((c) => c.filter((x) => x.closest("[data-hero]")).length);
      await page.evaluate(() => {
        history.pushState({}, "", "/?hero=3d");
        dispatchEvent(new PopStateEvent("popstate"));
      });
      await page.waitForSelector('[data-hero-ready="true"]', { timeout: 30000 }).catch(() => {});
      const back = await page.evaluate(() => ({
        mode: document.querySelector("[data-hero]")?.dataset.hero,
        canvas: document.querySelectorAll("[data-hero] canvas").length,
      }));
      check(
        `${vp} hero: round trip ${trip} leaves no canvas behind and has exactly one on return`,
        away === 0 && back.mode === "3d" && back.canvas === 1,
        JSON.stringify({ away, ...back }),
      );
    }
    check(`${vp} hero: no errors`, errors.length === 0, errors.join(" | "));
    await ctx.close();
  }
  await gl.close();
}

// ---- hero: still fallback (forced, reduced motion, and no WebGL)
for (const [name, opts, url, init] of [
  ["forced", {}, "/?hero=still", null],
  ["reduced motion", { reducedMotion: "reduce" }, "/", null],
  [
    "no WebGL",
    {},
    "/",
    () => {
      const g = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (t, ...a) {
        return String(t).startsWith("webgl") ? null : g.call(this, t, ...a);
      };
    },
  ],
]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  if (init) await page.addInitScript(init);
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  const info = await page.evaluate(() => ({
    mode: document.querySelector("[data-hero]").dataset.hero,
    imgs: [...document.querySelectorAll("[data-hero] img")].map((i) => i.naturalWidth > 0),
    canvas: document.querySelectorAll("[data-hero] canvas").length,
    heads: [...document.querySelectorAll("[data-hero] h1, [data-hero] h2")].length,
  }));
  check(
    `hero still (${name}): images load, all three chapters shown, no canvas`,
    info.mode === "still" &&
      info.canvas === 0 &&
      info.heads === 3 &&
      info.imgs.length === 3 &&
      info.imgs.every(Boolean),
    JSON.stringify(info),
  );
  await ctx.close();
}

await browser.close();
finish("hero");
