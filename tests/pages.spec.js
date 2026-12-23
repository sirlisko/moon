import { test, expect } from "@playwright/test";

test.use({ timezoneId: "Europe/Rome" });

test("a localized month path opens that month in its language", async ({ page }) => {
  await page.goto("/calendario-lunare/2027/gennaio/");
  await expect(page.locator("#grid-label")).toHaveText("Gennaio 2027");
  await expect(page).toHaveTitle("Calendario lunare gennaio 2027: fasi lunari e luna piena");
  await expect(page.locator('button[data-view="month"]')).toHaveClass(/active/);
});

test("the dates panel lists the phases and moves between months in place", async ({ page }) => {
  await page.goto("/calendario-lunare/2027/gennaio/");
  await page.click("#dates-button");
  const panel = page.locator("#dates-panel");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".phase-2 .phase-name")).toHaveText("Luna piena");
  await expect(panel.locator(".phase-2 time")).toContainText("22 gennaio");

  await panel.locator('a[rel="next"]').click();
  await expect(page).toHaveURL(/\/calendario-lunare\/2027\/febbraio\/$/);
  await expect(page.locator("#grid-label")).toHaveText("Febbraio 2027");
  await expect(panel.locator("#dates-title")).toHaveText("Fasi lunari di febbraio 2027");

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("a phase in the dates panel opens its day, and back returns to the month", async ({ page }) => {
  await page.goto("/calendario-lunare/2027/gennaio/");
  await page.click("#dates-button");
  await page.locator("#dates-panel .phase-2 a").click();
  await expect(page).toHaveURL(/\/calendario-lunare\/2027\/gennaio\/22\/$/);
  await expect(page.locator("#dates-panel")).toBeHidden();
  await expect(page.locator(".moon-label")).toContainText("Luna del Lupo");
  await page.click(".back-button");
  await expect(page).toHaveURL(/\/calendario-lunare\/2027\/gennaio\/$/);
});

test("the dates panel on Today lists the current phases, and a day opened from it leads back", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-31T12:00:00Z"));
  await page.goto("/fase-lunare-oggi/");
  await page.click("#dates-button");
  const panel = page.locator("#dates-panel");
  // December's last phase was the day before.
  await expect(panel.locator("#dates-title")).toHaveText("Fasi lunari di gennaio 2027");
  await page.keyboard.press("ArrowRight");
  await expect(panel).toBeVisible();

  await panel.locator(".phase-2 a").click();
  await expect(page).toHaveURL(/\/calendario-lunare\/2027\/gennaio\/22\/$/);
  await expect(page.locator("#dates-button")).toBeHidden();
  await page.click(".back-button");
  await expect(page).toHaveURL(/\/fase-lunare-oggi\/$/);
});

test("a day's own address opens it in its language, and leads back to its month", async ({ page }) => {
  await page.goto("/calendario-lunare/2026/dicembre/24/?time=21:00");
  await expect(page.locator("#grid-label")).toHaveText("24 dic 2026");
  await expect(page.locator(".time-control input")).toHaveValue(String(21 * 60));
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/calendario-lunare\/2026\/dicembre\/$/);
  await page.click(".back-button");
  await expect(page).toHaveURL(/\/calendario-lunare\/2026\/dicembre\/$/);
});

test("an old query link moves to the page path, and a year without a page keeps the query", async ({ page }) => {
  await page.goto("/?view=month&year=2027&month=3");
  await expect(page).toHaveURL(/\/moon-phases\/2027\/march\/$/);

  await page.goto("/?view=detail&date=2026-12-24&time=21:00");
  await expect(page).toHaveURL(/\/moon-phases\/2026\/december\/24\/\?time=21:00$/);

  await page.goto("/mondkalender/2050/");
  await expect(page.locator("#grid-label")).toHaveText("2050");
  await expect(page).toHaveURL(/\/mondphase-heute\/\?view=year&year=2050$/);
});

test.describe("with an Italian browser", () => {
  test.use({ locale: "it-IT" });

  test("an English page offers the Italian version of the same grid", async ({ page }) => {
    await page.goto("/moon-phases/2027/march/");
    const link = page.locator("#language-hint a");
    await expect(link).toHaveText("Disponibile in italiano");
    await expect(link).toHaveAttribute("href", "/calendario-lunare/2027/marzo/");
  });

  test("an English page offers the Italian version of the same day", async ({ page }) => {
    await page.goto("/moon-phases/2027/march/22/");
    await expect(page.locator("#language-hint a")).toHaveAttribute("href", "/calendario-lunare/2027/marzo/22/");
  });
});

test.describe("in another time zone", () => {
  test.use({ timezoneId: "America/Mexico_City" });

  test("the panel shows phase times in the visitor's zone", async ({ page }) => {
    await page.goto("/fases-de-la-luna/2027/enero/");
    await page.click("#dates-button");
    const panel = page.locator("#dates-panel");
    await expect(panel.locator(".phase-0 time")).toHaveText("jue 7 de enero, 14:25 h");
    await expect(panel.locator(".phase-0 a")).toHaveAttribute("href", "/fases-de-la-luna/2027/enero/7/");
    await expect(panel.locator(".phase-0 a")).toHaveAttribute("rel", "nofollow");
    await expect(panel.locator(".dates-note")).toHaveText("Horas en tu zona horaria (Mexico City).");
  });
});

test("the app's controls and readouts follow the page's language", async ({ page }) => {
  await page.goto("/calendario-lunare/2027/gennaio/");
  await expect(page.locator('button[data-view="today"]')).toHaveText("Oggi");
  await expect(page.locator("#share-button")).toHaveAttribute("title", "Copia il link a questa vista");

  await page.locator("#bg").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".back-button")).toHaveText("← Torna a gennaio 2027");
  await expect(page.locator(".moon-label")).toContainText("illuminata al");
  await expect(page.locator("#grid-label")).toContainText("gen 2027");
});

test("the week starts on Monday where the visitor's calendars do", async ({ page }) => {
  await page.goto("/calendario-lunare/2027/gennaio/");
  await page.locator("#bg").focus();
  await page.keyboard.press("Enter");
  await page.click("#grid-label");
  await expect(page.locator(".date-picker-weekdays span").first()).toHaveText("Lun");
  // 1 January 2027 is a Friday, so four days of December come first.
  await expect(page.locator(".date-picker-days button").nth(4)).toHaveText("1");
});

test("the dates panel says what is special about a full moon and links the year's calendar file", async ({ page, request }) => {
  await page.goto("/calendario-lunare/2026/dicembre/");
  await page.click("#dates-button");
  const panel = page.locator("#dates-panel");
  await expect(panel.locator(".phase-2 .phase-notes")).toHaveText("Luna Fredda · superluna");
  await expect(panel.locator(".full-moon-guide h3")).toHaveText(["Luna Fredda", "Superluna"]);

  const link = panel.locator("a[data-calendar-file]");
  await expect(link).toHaveText("Aggiungi le fasi del 2026 al tuo calendario (.ics)");
  const file = await request.get(await link.getAttribute("href"));
  expect(file.headers()["content-type"]).toContain("text/calendar");
  expect(await file.text()).toContain("SUMMARY:Luna piena · Luna Fredda · superluna");
});
