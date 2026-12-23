import { test, expect, devices } from "@playwright/test";

test("the time slider changes the shown time and round-trips through the URL", async ({ page, context }) => {
  await page.goto("/?view=detail&date=2026-09-20");
  const slider = page.locator(".time-control input");
  await expect(slider).toHaveValue(String(21 * 60));

  await slider.fill(String(6 * 60 + 30));
  await expect(page).toHaveURL(/time=06:30/);

  const page2 = await context.newPage();
  await page2.goto(page.url());
  await expect(page2.locator(".time-control input")).toHaveValue(String(6 * 60 + 30));
});

test("the info panel counts down to the next new or full moon", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-09-20");
  await expect(page.locator(".moon-label")).toContainText(/(full|new) moon (in \d+ days?|at)/i);
});

test("arrow keys step a day, except while the time slider has focus", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-09-20");
  await expect(page.locator("#grid-label")).toContainText("20");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#grid-label")).toContainText("21");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#grid-label")).toContainText("19");

  await page.locator(".time-control input").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#grid-label")).toContainText("19");
});

test("a location granted on an earlier visit is used without asking again", async ({ browser }) => {
  const context = await browser.newContext({
    permissions: ["geolocation"],
    geolocation: { latitude: 51.5, longitude: -0.13 },
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator(".moon-label")).toContainText(/horizon/);
  await expect(page.locator(".location-button:not(.sky-compass-button)")).toBeHidden();
  await context.close();
});

test("a denied location points the user at their settings", async ({ page }) => {
  await page.goto("/");
  await page.locator(".location-button:not(.sky-compass-button)").click();
  await expect(page.locator(".moon-label")).toContainText("check browser and device settings");
  await expect(page.locator(".location-button:not(.sky-compass-button)")).toHaveText(/Try again/);
});

test("on iOS a denied location points at iOS Settings", async ({ browser }) => {
  const context = await browser.newContext({ ...devices["iPhone 15"] });
  const page = await context.newPage();
  await page.goto("/");
  await page.locator(".location-button:not(.sky-compass-button)").click();
  await expect(page.locator(".moon-label")).toContainText("iOS Settings → Privacy → Location Services");
  await context.close();
});

test("the print button is offered for a single date too", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-09-20");
  await page.click("#print-button");
  await expect(page.locator("#print-dialog")).toBeVisible();
});

test("the evening after a full moon still says so, with its name and distance", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-12-24&time=21:00");
  const label = page.locator(".moon-label");
  await expect(label).toContainText(/Full moon at/);
  await expect(label).toContainText("Cold Moon · supermoon");
  await expect(label).toContainText(/35\d,\d00 km away/);
});

test("the full moon's name opens what it means, and the arrow keys leave the day alone meanwhile", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-12-24");
  await page.getByRole("button", { name: "Cold Moon · supermoon" }).click();
  const dialog = page.getByRole("dialog", { name: "Full Moon" });
  await expect(dialog.getByRole("heading", { level: 3 })).toHaveText(["Cold Moon", "Supermoon"]);
  await expect(dialog).toContainText("At 356,700 km, this one looks about 7% larger");

  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#grid-label")).toContainText("24");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#grid-label")).toContainText("25");
});

test("there is no name to press while a new moon is next", async ({ page }) => {
  await page.goto("/?view=detail&date=2026-12-28");
  await expect(page.locator(".moon-label")).toContainText(/new moon/i);
  await expect(page.locator(".full-moon-button")).toBeHidden();
});
