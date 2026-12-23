import { browserLang } from "./browser-lang.js";
import type { Locale } from "./types.js";

interface WeekInfo {
  // 1 is Monday, 7 is Sunday.
  firstDay: number;
}

// Newer than TypeScript's own types; a method in current browsers, a plain
// property in slightly older ones, and missing from the rest.
type WeekLocale = Intl.Locale & { getWeekInfo?(): WeekInfo; weekInfo?: WeekInfo };

// The day the visitor's calendars start on, numbered like Date.getDay().
// Regional rather than per language: a British reader of the English page
// expects Monday, an American one Sunday.
export function firstWeekday(locale: Locale): number {
  const region = new Intl.Locale(browserLang(locale)) as WeekLocale;
  const info = region.getWeekInfo?.() ?? region.weekInfo;
  return info ? info.firstDay % 7 : locale.firstWeekday;
}
