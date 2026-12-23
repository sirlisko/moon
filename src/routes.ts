import { daysInMonth } from "./astronomy.js";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locales/index.js";

// The years that get a prerendered page in every language. Others still
// open in the app, just through the ?view= query instead of a path.
export const FIRST_PAGE_YEAR = 2020;
export const LAST_PAGE_YEAR = 2035;

export interface GridRoute {
  year: number;
  month0: number | null;
}

export interface DayRoute {
  year: number;
  month0: number;
  day: number;
}

export interface ParsedPath {
  locale: Locale;
  // Null for a locale's home ("today") page or any path that isn't a grid.
  grid: GridRoute | null;
  // Set when the path goes on to one day of that month.
  day: number | null;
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

// A day's address extends its month's, whose page the host serves there (see
// redirects.ts): one of its own would be one of tens of thousands alike.
export function dayPath(locale: Locale, { year, month0, day }: DayRoute): string {
  if (hasPage(year)) return `${gridPath(locale, { year, month0 })}${day}/`;
  const isoDate = [year, month0 + 1, day].map((n) => String(n).padStart(2, "0")).join("-");
  return `${locale.homePath}?view=detail&date=${isoDate}`;
}

// The year's phases for calendar apps, next to the year's page.
export function calendarFilePath(locale: Locale, year: number): string {
  return `${gridPath(locale, { year, month0: null })}${locale.section}-${year}.ics`;
}

function parseDay(text: string | undefined, year: number, month0: number): number | null {
  if (!text || !/^\d{1,2}$/.test(text)) return null;
  const day = Number(text);
  return day >= 1 && day <= daysInMonth(year, month0) ? day : null;
}

export function parsePath(pathname: string): ParsedPath {
  const segments = pathname.split("/").filter(Boolean);
  const [first, yearText, monthSlug, dayText] = segments;
  const home = LOCALES.find((l) => l.homePath !== "/" && l.homePath === `/${first}/`);
  if (home && segments.length === 1) return { locale: home, grid: null, day: null };

  const locale = LOCALES.find((l) => l.section === first);
  if (!locale || !yearText || !/^\d{4}$/.test(yearText) || segments.length > 4) {
    return { locale: DEFAULT_LOCALE, grid: null, day: null };
  }
  const year = Number(yearText);
  if (monthSlug === undefined) return { locale, grid: { year, month0: null }, day: null };
  const month0 = locale.monthSlugs.indexOf(monthSlug);
  if (month0 === -1) return { locale, grid: null, day: null };
  return { locale, grid: { year, month0 }, day: parseDay(dayText, year, month0) };
}
