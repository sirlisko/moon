import { escapeHtml } from "../../src/dates-content.js";
import { LOCALES, type Locale } from "../../src/locales/index.js";
import { capitalize } from "../../src/locales/text.js";
import { FIRST_PAGE_YEAR, LAST_PAGE_YEAR, gridPath } from "../../src/routes.js";

function languageName(locale: Locale): string {
  return capitalize(new Intl.DisplayNames(locale.lang, { type: "language" }).of(locale.code)!);
}

// Every year rather than the current one: pages are only as fresh as the last
// deploy, so a "this month" link would go stale.
export function renderSiteLinks(locale: Locale): string {
  const years: string[] = [];
  for (let year = FIRST_PAGE_YEAR; year <= LAST_PAGE_YEAR; year++) {
    years.push(`<a href="${gridPath(locale, { year, month0: null })}">${year}</a>`);
  }
  const languages = LOCALES.filter((l) => l !== locale).map(
    (l) => `<a href="${l.homePath}" hreflang="${l.lang}" lang="${l.lang}">${escapeHtml(languageName(l))}</a>`
  );
  return (
    `<h3 id="calendars-title">${escapeHtml(locale.calendarsLabel)}</h3>` +
    `<nav class="site-links" aria-labelledby="calendars-title">${years.join("")}</nav>` +
    `<h3 id="languages-title">${escapeHtml(locale.languagesLabel)}</h3>` +
    `<nav class="site-links" aria-labelledby="languages-title">${languages.join("")}</nav>`
  );
}
