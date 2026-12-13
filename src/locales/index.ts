import { de } from "./de.js";
import { en } from "./en.js";
import { es } from "./es.js";
import { fr } from "./fr.js";
import { it } from "./it.js";
import { pt } from "./pt.js";
import { phaseEvents } from "../phase-dates.js";
import type { Locale, PageCopy } from "./types.js";

export type { Locale, LocaleCode, PageCopy } from "./types.js";

export const LOCALES: readonly Locale[] = [en, de, it, es, fr, pt];
export const DEFAULT_LOCALE = en;

export function monthName(locale: Locale, month0: number): string {
  return new Intl.DateTimeFormat(locale.lang, { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2001, month0, 15))
  );
}

export function formatDayMonth(locale: Locale, date: Date): string {
  return new Intl.DateTimeFormat(locale.lang, {
    day: "numeric",
    month: "long",
    timeZone: locale.timeZone,
  }).format(date);
}

function joinList(locale: Locale, items: string[]): string {
  return new Intl.ListFormat(locale.lang, { type: "conjunction" }).format(items);
}

// "full moon on 22 January, new moon on 7 January", for the month page's
// search snippet — the dates are what someone searching for a month wants.
function monthSummary(locale: Locale, year: number, month0: number): string {
  const events = phaseEvents(year, month0, locale.timeZone);
  const days = (quarter: number) =>
    events.filter((e) => e.quarter === quarter).map((e) => formatDayMonth(locale, e.time));
  const full = days(2);
  const fresh = days(0);
  return [
    full.length ? locale.fullOn(joinList(locale, full)) : null,
    fresh.length ? locale.newOn(joinList(locale, fresh)) : null,
  ]
    .filter(Boolean)
    .join(", ");
}

export function gridPageCopy(locale: Locale, year: number, month0: number | null): PageCopy {
  if (month0 === null) return locale.year(year);
  return locale.month(monthName(locale, month0), year, monthSummary(locale, year, month0));
}
