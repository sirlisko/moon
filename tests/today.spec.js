import { test, expect } from "@playwright/test";

test("Today view loads live with a phase label and no errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto("/");
  await expect(page.locator(".moon-label")).toContainText("illuminated");
  await expect(page.locator('button[data-view="today"]')).toHaveClass(/active/);
  expect(errors).toEqual([]);
});

test("print signup records the page's language", async ({ page }) => {
  await page.goto("/fase-lunare-oggi/");
  await page.click("#print-button");
  await expect(page.locator('#print-form input[name="locale"]')).toHaveValue("it");
});

test("prints are offered for tonight's Moon, under the current year", async ({ page }) => {
  await page.goto("/?view=year&year=2030");
  await page.click('button[data-view="today"]');
  await page.click("#print-button");
  await expect(page.locator("#print-dialog")).toBeVisible();
  await expect(page.locator('#print-form input[name="view"]')).toHaveValue("today");
  await expect(page.locator('#print-form input[name="year"]')).toHaveValue(String(new Date().getFullYear()));
});

test("the Moon is drawn again after the browser takes the GPU away and gives it back", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-12-24");
  await expect(page.locator("#loading-overlay")).toHaveCount(0);
  const lose = await page.evaluateHandle(() => document.querySelector("#bg").getContext("webgl2").getExtension("WEBGL_lose_context"));
  await lose.evaluate((extension) => extension.loseContext());
  await page.waitForTimeout(200);
  // A still Moon is drawn once, and its pixels can only be read during that
  // frame: watching has to start before the GPU is back.
  await page.evaluate(() => {
    const canvas = document.querySelector("#bg");
    const probe = document.createElement("canvas");
    probe.width = probe.height = 8;
    const ctx = probe.getContext("2d");
    window.__redrawn = false;
    requestAnimationFrame(function watch() {
      const { width, height } = canvas;
      ctx.drawImage(canvas, width * 0.4, height * 0.4, width * 0.2, height * 0.2, 0, 0, 8, 8);
      window.__redrawn = ctx.getImageData(0, 0, 8, 8).data.some((value, i) => i % 4 !== 3 && value > 0);
      if (!window.__redrawn) requestAnimationFrame(watch);
    });
  });
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.__redrawn)).toBe(false);
  await lose.evaluate((extension) => extension.restoreContext());
  await expect.poll(() => page.evaluate(() => window.__redrawn)).toBe(true);
});

// Every Moon map asked for or received from here on, in order.
function watchMaps(page) {
  const events = [];
  const nameOf = (request) => request.url().match(/(lroc_color|relief|shadows)_\dk/)?.[0];
  page.on("request", (request) => nameOf(request) && events.push(`${nameOf(request)} asked`));
  page.on("requestfinished", (request) => nameOf(request) && events.push(`${nameOf(request)} arrived`));
  return events;
}

const LIGHT_MAPS = ["lroc_color_2k asked", "lroc_color_2k arrived", "relief_1k asked", "relief_1k arrived"];

test("the Moon's image is fetched once, its relief only after it, and the fine maps last", async ({ page }) => {
  const events = watchMaps(page);
  await page.goto("/");
  await expect.poll(() => events.length).toBe(10);
  expect(events.slice(0, 7)).toEqual([...LIGHT_MAPS, "lroc_color_4k asked", "relief_4k asked", "shadows_2k asked"]);
  expect(events.slice(7).sort()).toEqual(["lroc_color_4k arrived", "relief_4k arrived", "shadows_2k arrived"]);
});

test("a calendar leaves the fine maps for when a day is opened", async ({ page }) => {
  const events = watchMaps(page);
  await page.goto("/?view=month&year=2026&month=12");
  await expect.poll(() => events).toEqual(LIGHT_MAPS);
  await page.waitForTimeout(300);
  expect(events).toEqual(LIGHT_MAPS);
  await page.click('button[data-view="today"]');
  await expect.poll(() => events).toContain("relief_4k arrived");
});

test("saving data keeps to the light maps", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "connection", { get: () => ({ saveData: true }) });
  });
  const events = watchMaps(page);
  await page.goto("/");
  await expect.poll(() => events).toEqual(LIGHT_MAPS);
  await page.waitForTimeout(300);
  expect(events).toEqual(LIGHT_MAPS);
});
