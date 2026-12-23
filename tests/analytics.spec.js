import { test, expect } from "@playwright/test";

// Stands in for the script Netlify injects, keeping what it would have sent.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__sent = [];
    window.umami = { track: (build) => window.__sent.push(build({ referrer: "/moon-phases/2026/december/24/" })) };
  });
});

const sent = (page) => page.evaluate(() => window.__sent);
const pageviews = async (page) => (await sent(page)).filter((payload) => !payload.name);

test("a campaign link's tags go out with the first pageview only", async ({ page }) => {
  await page.goto("/?utm_source=reddit&ref=x&utm_campaign=cold-moon");
  await page.click('[data-view="year"]');
  await expect.poll(async () => (await pageviews(page)).length).toBe(2);
  const [first, second] = await pageviews(page);
  expect(first.url).toBe("/?utm_source=reddit&utm_campaign=cold-moon");
  expect(second.url).not.toContain("utm_");
});

test("a day counts under its month, and nothing sent says which day it was", async ({ page }) => {
  await page.goto("/calendario-lunare/2020/marzo/24/");
  await page.keyboard.press("ArrowRight");
  await page.locator("#time-slider, input[type=range]").first().press("ArrowRight");
  await expect.poll(async () => (await sent(page)).length).toBeGreaterThanOrEqual(3);
  for (const payload of await sent(page)) {
    expect(payload).toMatchObject({ url: "/calendario-lunare/2020/marzo/", tag: "day-past" });
    expect(JSON.stringify(payload)).not.toMatch(/2[45]/);
  }
});

test("a day opened straight from its address is told apart from one opened in the app", async ({ page }) => {
  const opened = async () => (await sent(page)).filter((payload) => payload.name === "open-day").map((p) => p.data.from);
  await page.goto("/moon-phases/2026/december/24/");
  await expect.poll(opened).toEqual(["link"]);
  await page.reload();
  await expect.poll(async () => (await pageviews(page)).length).toBe(1);
  expect(await opened()).toEqual([]);
});

test("stepping is reported once per view, however many steps it takes", async ({ page }) => {
  const steps = async () => (await sent(page)).filter((payload) => payload.name === "step").map((p) => p.data.view);
  await page.goto("/moon-phases/2026/december/");
  for (let i = 0; i < 3; i++) await page.click("#grid-next");
  await expect(page).toHaveURL(/\/2027\/march\/$/);
  expect(await steps()).toEqual(["month"]);
  await page.click('[data-view="today"]');
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  expect(await steps()).toEqual(["month", "today", "detail"]);
});
