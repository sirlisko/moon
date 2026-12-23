import { test, expect, devices } from "@playwright/test";

// Only the viewport/touch characteristics, not the full device preset —
// the preset also pins WebKit as the engine, which isn't installed here and
// isn't needed for this check (nav layout + no console errors, not
// Safari-specific behavior).
const iphone13 = devices["iPhone 13"];
test.use({
  viewport: iphone13.viewport,
  deviceScaleFactor: iphone13.deviceScaleFactor,
  isMobile: iphone13.isMobile,
  hasTouch: iphone13.hasTouch,
});

test("nav stays within the viewport and the app still works on a narrow phone", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto("/?view=month&year=2026&month=9");

  // Regression check for a real bug hit during development: the nav pill
  // rendering wider than the viewport and clipping off both edges.
  const box = await page.locator("#app-nav").boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(391);

  await expect(page.locator("#grid-label")).toHaveText("September 2026");
  expect(errors).toEqual([]);
});

test("sharing opens the phone's own sheet, and copies the link if it can't", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    window.__shared = [];
    navigator.share = async (data) => {
      window.__shared.push(data.url);
      if (window.__shareFails) throw new Error("no share target");
    };
  });
  await page.goto("/moon-phases/2027/");
  const button = page.locator("#share-button");
  await expect(button).toHaveAttribute("title", "Share this view");
  await button.click();
  await expect.poll(() => page.evaluate(() => window.__shared)).toEqual([page.url()]);
  await expect(button).toHaveAttribute("title", "Share this view");

  await page.evaluate(() => {
    window.__shareFails = true;
  });
  await button.click();
  await expect(button).toHaveAttribute("title", "Link copied");
});
