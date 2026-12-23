import { test, expect } from "@playwright/test";

test("day-stepping from Today enters a detail view and back returns to live", async ({ page }) => {
  await page.goto("/");
  const firstLabel = await page.locator(".moon-label").textContent();

  await page.click("#grid-next");
  await expect(page.locator(".back-button")).toBeVisible();
  const nextLabel = await page.locator(".moon-label").textContent();
  expect(nextLabel).not.toBe(firstLabel);

  await page.click(".back-button");
  await expect(page.locator('button[data-view="today"]')).toHaveClass(/active/);
  await expect(page.locator(".back-button")).toHaveCount(0);
});

test("the URL reflects navigation and restores on a fresh load", async ({ page, context }) => {
  await page.goto("/");
  await page.click('button[data-view="year"]');
  await page.click("#grid-prev");
  await expect(page).toHaveURL(/\/moon-phases\/2025\/$/);

  const page2 = await context.newPage();
  await page2.goto(page.url());
  await expect(page2.locator("#grid-label")).toHaveText("2025");
  await expect(page2.locator('button[data-view="year"]')).toHaveClass(/active/);
});

test("stepping days inside a detail view moves where back goes", async ({ page }) => {
  await page.goto("/?view=month&year=2026&month=8");
  await page.locator("#bg").focus();
  // Four weeks down from the 1st, so a few steps reach the next month.
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("#grid-label")).toContainText("Aug 29");
  await expect(page.locator(".back-button")).toHaveText("← Back to August 2026");

  for (let i = 0; i < 4; i++) await page.click("#grid-next");
  await expect(page.locator("#grid-label")).toContainText("Sep");
  await expect(page.locator(".back-button")).toHaveText("← Back to September 2026");

  await page.click(".back-button");
  await expect(page.locator("#grid-label")).toHaveText("September 2026");
});

test("the browser's Back returns to the calendar a day was opened from", async ({ page }) => {
  await page.goto("/");
  await page.click('button[data-view="year"]');
  const yearUrl = page.url();
  await page.locator("#bg").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".back-button")).toContainText("Back to");
  const backLabel = await page.locator(".back-button").textContent();
  // Steps stay inside the one entry, so a single Back still leaves the day.
  await page.click("#grid-next");
  await page.click("#grid-prev");

  await page.goBack();
  await expect(page).toHaveURL(yearUrl);
  await expect(page.locator('button[data-view="year"]')).toHaveClass(/active/);

  await page.goForward();
  await expect(page.locator(".back-button")).toHaveText(backLabel);

  await page.goBack();
  await page.goBack();
  await expect(page.locator('button[data-view="today"]')).toHaveClass(/active/);
});

test("back sits level with the icons where it fits, and below the nav where it doesn't", async ({ page }) => {
  const box = (selector) => page.locator(selector).boundingBox();
  const middle = ({ y, height }) => y + height / 2;
  await page.goto("/moon-phases/2026/september/24/");

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(async () => Math.abs(middle(await box(".back-button")) - middle(await box("#chrome-buttons"))))
      .toBeLessThan(1);
  }

  await page.setViewportSize({ width: 800, height: 800 });
  await expect
    .poll(async () => {
      const nav = await box("#app-nav");
      return (await box(".back-button")).y - (nav.y + nav.height);
    })
    .toBeGreaterThan(0);
});
