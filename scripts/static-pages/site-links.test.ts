import { expect, test } from "vitest";
import { it as italian } from "../../src/locales/it.js";
import { LOCALES } from "../../src/locales/index.js";
import { FIRST_PAGE_YEAR, LAST_PAGE_YEAR } from "../../src/routes.js";
import { renderSiteLinks } from "./site-links.js";

test("links every year page in the page's own language", () => {
  const html = renderSiteLinks(italian);
  for (let year = FIRST_PAGE_YEAR; year <= LAST_PAGE_YEAR; year++) {
    expect(html).toContain(`<a href="/calendario-lunare/${year}/">${year}</a>`);
  }
});

test("links the other languages by their own name, not the current one", () => {
  const html = renderSiteLinks(italian);
  for (const locale of LOCALES.filter((l) => l !== italian)) {
    expect(html).toContain(`href="${locale.homePath}" hreflang="${locale.lang}"`);
  }
  expect(html).toContain(">Français</a>");
  expect(html).not.toContain(`href="${italian.homePath}"`);
});
