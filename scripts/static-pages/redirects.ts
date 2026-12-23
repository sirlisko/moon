import { DEFAULT_LOCALE, LOCALES } from "../../src/locales/index.js";

// Netlify serves an existing file before looking at these, and takes the
// first that matches.
export function redirectRules(): string {
  // A day is its month's page at a longer address: the app reads the day from
  // the path, and the page's canonical link sends search engines to the month.
  const days = LOCALES.map((l) => `/${l.section}/:year/:month/:day /${l.section}/:year/:month/ 200\n`);
  // Only paths without a page get this far, such as a year out of range.
  const notFound = LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => `/${l.section}/* /404-${l.code}.html 404\n`);
  return [...days, ...notFound].join("");
}
