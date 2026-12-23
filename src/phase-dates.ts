import { NextMoonQuarter, SearchMoonQuarter } from "astronomy-engine";

// 0 new moon, 1 first quarter, 2 full moon, 3 last quarter — astronomy-engine's own numbering.
export type Quarter = 0 | 1 | 2 | 3;

export interface PhaseEvent {
  quarter: Quarter;
  time: Date;
}

const DAY_MS = 86_400_000;

const dateFormats = new Map<string, Intl.DateTimeFormat>();

export function zonedDate(date: Date, timeZone: string): { year: number; month0: number; day: number } {
  let format = dateFormats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", { timeZone, year: "numeric", month: "numeric", day: "numeric" });
    dateFormats.set(timeZone, format);
  }
  const parts = format.formatToParts(date);
  const value = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return { year: value("year"), month0: value("month") - 1, day: value("day") };
}

// Every principal phase whose calendar date in `timeZone` falls in the year,
// or in one month of it. The search window is padded by two days because an
// event late on the 31st in UTC can already be the 1st of the next month
// further east, and the other way round in the west.
export function phaseEvents(year: number, month0: number | null, timeZone: string): PhaseEvent[] {
  const start = new Date(Date.UTC(year, month0 ?? 0, 1) - 2 * DAY_MS);
  const end = new Date(Date.UTC(year, month0 === null ? 12 : month0 + 1, 1) + 2 * DAY_MS);
  const events: PhaseEvent[] = [];
  for (let q = SearchMoonQuarter(start); q.time.date < end; q = NextMoonQuarter(q)) {
    const local = zonedDate(q.time.date, timeZone);
    if (local.year === year && (month0 === null || local.month0 === month0)) {
      events.push({ quarter: q.quarter as Quarter, time: q.time.date });
    }
  }
  return events;
}
