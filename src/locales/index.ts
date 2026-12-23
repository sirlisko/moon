import { de } from "./de.js";
import { en } from "./en.js";
import { es } from "./es.js";
import { fr } from "./fr.js";
import { it } from "./it.js";
import { pt } from "./pt.js";
import { phaseEvents } from "../phase-dates.js";
import { capitalize } from "./text.js";
import type { Locale, PageCopy } from "./types.js";

export type { Locale, LocaleCode, PageCopy } from "./types.js";

export const LOCALES: readonly Locale[] = [en, de, it, es, fr, pt];
export const DEFAULT_LOCALE = en;

export function monthName(locale: Locale, month0: number): string {
  return new Intl.DateTimeFormat(locale.lang, { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2001, month0, 15))
  );
}

export function shortMonthName(locale: Locale, month0: number): string {
  return shortLabel(locale, { month: "short" }, new Date(Date.UTC(2001, month0, 15)));
}

// In calendar order from `firstDay`, which is numbered like Date.getDay().
export function weekdayNames(locale: Locale, firstDay: number): string[] {
  // 1 January 2023 was a Sunday.
  return [...Array(7).keys()].map((day) =>
    shortLabel(locale, { weekday: "short" }, new Date(Date.UTC(2023, 0, 1 + firstDay + day)))
  );
}

function shortLabel(locale: Locale, options: Intl.DateTimeFormatOptions, date: Date): string {
  const text = new Intl.DateTimeFormat(locale.lang, { ...options, timeZone: "UTC" }).format(date);
  return capitalize(text.replace(/\.$/, ""));
}

function dayOfMonth(locale: Locale, date: Date): number {
  return Number(new Intl.DateTimeFormat("en-US", { day: "numeric", timeZone: locale.timeZone }).format(date));
}

// "new moon on 7 January, full moon on 22 January", for the month page's
// search snippet: the dates are what someone searching for a month wants.
function monthSummary(locale: Locale, year: number, month0: number): string {
  const events = phaseEvents(year, month0, locale.timeZone);
  const month = monthName(locale, month0);
  const clauses = ([0, 2] as const)
    .map((quarter) => events.filter((e) => e.quarter === quarter))
    .filter((matching) => matching.length > 0)
    .sort((a, b) => a[0]!.time.getTime() - b[0]!.time.getTime())
    .map((matching) => {
      const days = matching.map((e) => dayOfMonth(locale, e.time));
      if (matching[0]!.quarter === 0) return locale.newOn(days, month);
      const full = locale.fullOn(days, month);
      return days.length > 1 ? `${full} ${locale.blueMoon}` : full;
    });
  return clauses.join(", ");
}

export function gridPageCopy(locale: Locale, year: number, month0: number | null): PageCopy {
  if (month0 === null) return locale.year(year);
  return locale.month(monthName(locale, month0), year, monthSummary(locale, year, month0));
}
