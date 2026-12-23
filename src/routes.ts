import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales/index.js";

// The years that get a prerendered page in every language. Others still
// open in the app, just through the ?view= query instead of a path.
export const FIRST_PAGE_YEAR = 2020;
export const LAST_PAGE_YEAR = 2035;

export interface GridRoute {
  year: number;
  month0: number | null;
}

export interface ParsedPath {
  locale: Locale;
  // Null for a locale's home ("today") page or any path that isn't a grid.
  grid: GridRoute | null;
}

// Identifies the grid whose dates the panel holds, from build to runtime.
export function routeKey(route: GridRoute): string {
  return `${route.year}-${route.month0 ?? "year"}`;
}

export function hasPage(year: number): boolean {
  return year >= FIRST_PAGE_YEAR && year <= LAST_PAGE_YEAR;
}

export function gridPath(locale: Locale, route: GridRoute): string {
  const month = route.month0 === null ? "" : `${locale.monthSlugs[route.month0]}/`;
  return `/${locale.section}/${route.year}/${month}`;
}

// A single day has no page of its own, only a query on the locale's home.
export function dayPath(locale: Locale, isoDate: string): string {
  return `${locale.homePath}?view=detail&date=${isoDate}`;
}

// The year's phases for calendar apps, next to the year's page.
export function calendarFilePath(locale: Locale, year: number): string {
  return `${gridPath(locale, { year, month0: null })}${locale.section}-${year}.ics`;
}

export function parsePath(pathname: string): ParsedPath {
  const segments = pathname.split("/").filter(Boolean);
  const [first, yearText, monthSlug] = segments;
  const home = LOCALES.find((l) => l.homePath !== "/" && l.homePath === `/${first}/`);
  if (home && segments.length === 1) return { locale: home, grid: null };

  const locale = LOCALES.find((l) => l.section === first);
  if (!locale || !yearText || !/^\d{4}$/.test(yearText) || segments.length > 3) {
    return { locale: DEFAULT_LOCALE, grid: null };
  }
  const year = Number(yearText);
  if (monthSlug === undefined) return { locale, grid: { year, month0: null } };
  const month0 = locale.monthSlugs.indexOf(monthSlug);
  return { locale, grid: month0 === -1 ? null : { year, month0 } };
}
