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
