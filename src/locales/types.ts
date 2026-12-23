import type { EclipseKind } from "../full-moons.js";
import type { AboutFullMoons } from "./full-moons/types.js";
import type { UiCopy } from "./ui/types.js";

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
  // For the panel once it shows the visitor's own zone, named by its city.
  localTimeNote(city: string): string;
  quarterNames: readonly [string, string, string, string];
  // Where the week starts, like Date.getDay(), for browsers that can't say it
  // for the visitor's own region (see week.ts).
  firstWeekday: number;
  fullMoons: {
    // The traditional names, January's first.
    byMonth: readonly string[];
    // September's, in the years the harvest moon comes in October.
    corn: string;
    // The second in one month.
    blue: string;
    supermoon: string;
    eclipse: Record<EclipseKind, string>;
    about: AboutFullMoons;
  };
  // The link to a year's phases as a file for calendar apps.
  calendarFile(year: number): string;
  // How "1" reads as the first of a month, where Intl doesn't write it the
  // way the language does ("1°", "1er", "1º").
  firstDay?: string;
  // Joins a formatted date ("Fri, Jan 22") and time ("1:17 PM") in a phase list.
  phaseTime(date: string, time: string): string;
  monthYear(month: string, year: number): string;
  datesLabel: string;
  calendarsLabel: string;
  languagesLabel: string;
  ui: UiCopy;
  closeLabel: string;
  printStatus: { sending: string; sent: string; failed: string };
  // Written in this locale's own language: offered to visitors whose browser
  // prefers it while they are on another locale's page.
  availableIn: string;
  // The days of one month a phase falls on, e.g. [1, 31] and "maggio" →
  // "luna piena il 1° e il 31 maggio".
  fullOn(days: number[], month: string): string;
  // Appended to fullOn in a month with two full moons: people search for it.
  blueMoon: string;
  newOn(days: number[], month: string): string;
  home: PageCopy;
  year(year: number): PageCopy;
  // `summary` is fullOn/newOn already joined in date order, e.g. "new moon on
  // January 7, full moon on January 22"; empty in the rare month with neither.
  month(monthName: string, year: number, summary: string): PageCopy;
}
