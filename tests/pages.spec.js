import { test, expect } from "@playwright/test";

test("a localized month path opens that month in its language", async ({ page }) => {
  await page.goto("/fasi-lunari/2027/gennaio/");
  await expect(page.locator("#grid-label")).toHaveText("Gennaio 2027");
  await expect(page).toHaveTitle("Fasi lunari gennaio 2027 — Luna piena e luna nuova");
  await expect(page.locator('button[data-view="month"]')).toHaveClass(/active/);
});

test("an old query link moves to the page path, and a year without a page keeps the query", async ({ page }) => {
  await page.goto("/?view=month&year=2027&month=3");
  await expect(page).toHaveURL(/\/moon-phases\/2027\/march\/$/);

  await page.goto("/mondphasen/2050/");
  await expect(page.locator("#grid-label")).toHaveText("2050");
  await expect(page).toHaveURL(/\/mondphase-heute\/\?view=year&year=2050$/);
});
