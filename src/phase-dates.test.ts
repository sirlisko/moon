import { describe, expect, it } from "vitest";
import { monthOfNextPhase, phaseEvents } from "./phase-dates.js";

const fullMoonDays = (year: number, month0: number, timeZone: string) =>
  phaseEvents(year, month0, timeZone)
    .filter((e) => e.quarter === 2)
    .map((e) => e.time.toISOString().slice(0, 10));

describe("phaseEvents", () => {
  it("finds January 2026's full moon on the 3rd", () => {
    expect(fullMoonDays(2026, 0, "UTC")).toEqual(["2026-01-03"]);
  });

  it("finds both full moons of a blue-moon month", () => {
    expect(fullMoonDays(2026, 4, "UTC")).toEqual(["2026-05-01", "2026-05-31"]);
  });

  it("lists every quarter of a year in order", () => {
    const events = phaseEvents(2026, null, "UTC");
    expect(events.length).toBeGreaterThanOrEqual(49);
    expect(events.every((e, i) => i === 0 || e.time > events[i - 1]!.time)).toBe(true);
    expect(events.every((e) => e.time.getUTCFullYear() === 2026)).toBe(true);
  });

  // The last quarter of 2035-03-31T23:07Z is already 1 April in Berlin.
  it("files an event under the month it falls in for the given time zone", () => {
    const lastQuarters = (month0: number, timeZone: string) =>
      phaseEvents(2035, month0, timeZone).filter((e) => e.quarter === 3).length;
    expect(lastQuarters(2, "UTC")).toBe(2);
    expect(lastQuarters(2, "Europe/Berlin")).toBe(1);
    expect(lastQuarters(3, "Europe/Berlin")).toBe(2);
  });
});

describe("monthOfNextPhase", () => {
  // December 2026's last phase is the last quarter of the 30th, at 18:59 UTC.
  const listedOn = (iso: string) => monthOfNextPhase(new Date(iso), "UTC");

  it("stays on the month through the day of its last phase", () => {
    expect(listedOn("2026-12-01T00:00:00Z")).toEqual({ year: 2026, month0: 11 });
    expect(listedOn("2026-12-30T23:30:00Z")).toEqual({ year: 2026, month0: 11 });
  });

  it("moves on once no phase is left, into the next year too", () => {
    expect(listedOn("2026-12-31T00:30:00Z")).toEqual({ year: 2027, month0: 0 });
  });
});
