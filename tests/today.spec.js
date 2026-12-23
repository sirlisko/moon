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

test("the Moon's image is fetched once, and its relief only after it", async ({ page }) => {
  const events = [];
  const nameOf = (request) => request.url().match(/lroc_color|ldem/)?.[0];
  page.on("request", (request) => nameOf(request) && events.push(`${nameOf(request)} asked`));
  page.on("requestfinished", (request) => nameOf(request) && events.push(`${nameOf(request)} arrived`));
  await page.goto("/");
  await expect.poll(() => events).toEqual(["lroc_color asked", "lroc_color arrived", "ldem asked", "ldem arrived"]);
});
