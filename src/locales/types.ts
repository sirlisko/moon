export type LocaleCode = "en" | "de" | "it" | "es" | "fr" | "pt";

export interface PageCopy {
  title: string;
  description: string;
  heading: string;
  intro: string;
}

export interface Locale {
  code: LocaleCode;
  // BCP 47 tag, used for <html lang>, hreflang and Intl formatting.
  lang: string;
  ogLocale: string;
  // Path of the localized "today" page; "/" only for English.
  homePath: string;
  // First path segment of the year and month pages: the words people search
  // for, rather than a language code. Distinct per locale, which is what
  // tells the app which language a path is in.
  section: string;
  monthSlugs: readonly string[];
  // Phase times on a static page have to be in one zone, so the page and the
  // app that re-renders it agree; this is the one most readers live in.
  timeZone: string;
  timeZoneNote: string;
  quarterNames: readonly [string, string, string, string];
  datesLabel: string;
  closeLabel: string;
  // Written in this locale's own language: offered to visitors whose browser
  // prefers it while they are on another locale's page.
  availableIn: string;
  fullOn(dates: string): string;
  newOn(dates: string): string;
  home: PageCopy;
  year(year: number): PageCopy;
  // `summary` is fullOn/newOn already joined, e.g. "full moon on 22 January,
  // new moon on 7 January"; empty in the rare month with neither.
  month(monthName: string, year: number, summary: string): PageCopy;
}
