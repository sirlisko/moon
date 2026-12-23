import { describe, expect, it } from "vitest";
import { LOCALES } from "./locales/index.js";
import { trackedView } from "./tracked-view.js";
import type { AppState } from "./types.js";

const italian = LOCALES.find((l) => l.code === "it")!;
const NOW = new Date(2026, 11, 23, 15);

const tracked = (state: Partial<AppState>) =>
  trackedView(
    { view: "today", year: 2026, month: 11, detailDate: null, detailTime: null, returnTo: null, ...state },
    italian,
    NOW
  );
const day = (year: number, month0: number, date: number) =>
  tracked({ view: "detail", detailDate: new Date(year, month0, date, 12), detailTime: 90 });

describe("trackedView", () => {
  it("tells past, current and future apart for each kind of view", () => {
    expect(tracked({}).tag).toBe("today");
    expect([22, 23, 24].map((date) => day(2026, 11, date).tag)).toEqual(["day-past", "day-current", "day-future"]);
    expect(tracked({ view: "month", month: 10 }).tag).toBe("month-past");
    expect(tracked({ view: "month" }).tag).toBe("month-current");
    expect(tracked({ view: "month", year: 2027, month: 0 }).tag).toBe("month-future");
    expect([2025, 2026, 2027].map((year) => tracked({ view: "year", year }).tag)).toEqual([
      "year-past",
      "year-current",
      "year-future",
    ]);
  });

  it("counts a day under its month, in address and title alike", () => {
    const { tag: _, ...month } = tracked({ view: "month", month: 11 });
    expect(day(2026, 11, 24)).toMatchObject(month);
    expect(month.url).toBe("/calendario-lunare/2026/dicembre/");
  });

  it("leaves the day out for years without pages too", () => {
    expect(day(1985, 5, 14).url).toBe(`${italian.homePath}?view=month&year=1985&month=6`);
  });
});
