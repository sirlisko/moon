import { expect, test } from "vitest";
import { redirectRules } from "./redirects.js";

test("a day is served its month's page, ahead of the not-found rules", () => {
  const rules = redirectRules().trim().split("\n");
  expect(rules).toContain("/moon-phases/:year/:month/:day /moon-phases/:year/:month/ 200");
  const day = rules.indexOf("/calendario-lunare/:year/:month/:day /calendario-lunare/:year/:month/ 200");
  const notFound = rules.indexOf("/calendario-lunare/* /404-it.html 404");
  expect(day).toBeGreaterThan(-1);
  expect(notFound).toBeGreaterThan(day);
});
