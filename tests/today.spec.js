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
  const brightness = () =>
    page.evaluate(
      () =>
        new Promise((resolve) => {
          // Read in the same task as a frame: the drawing buffer is cleared after it.
          requestAnimationFrame(() => {
            const probe = document.createElement("canvas");
            probe.width = probe.height = 8;
            const ctx = probe.getContext("2d");
            const { width, height } = document.querySelector("#bg");
            ctx.drawImage(document.querySelector("#bg"), width * 0.4, height * 0.4, width * 0.2, height * 0.2, 0, 0, 8, 8);
            resolve(ctx.getImageData(0, 0, 8, 8).data.reduce((sum, v, i) => (i % 4 === 3 ? sum : sum + v), 0));
          });
        })
    );
  const lose = await page.evaluateHandle(() => document.querySelector("#bg").getContext("webgl2").getExtension("WEBGL_lose_context"));
  await lose.evaluate((extension) => extension.loseContext());
  await page.waitForTimeout(200);
  await lose.evaluate((extension) => extension.restoreContext());
  await expect.poll(brightness).toBeGreaterThan(0);
});
