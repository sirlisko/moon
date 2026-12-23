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
