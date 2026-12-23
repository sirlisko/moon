import { describe, expect, it } from "vitest";
import { fullMoonAt, fullMoonNotes } from "./full-moons.js";
import { it as italian } from "./locales/it.js";
import { phaseEvents } from "./phase-dates.js";

const fullMoons = (year: number, timeZone = "UTC") =>
  phaseEvents(year, null, timeZone)
    .filter((e) => e.quarter === 2)
    .map(({ time }) => ({ day: time.toISOString().slice(0, 10), ...fullMoonAt(time, timeZone) }));
const supermoons = (year: number) => fullMoons(year).filter((m) => m.supermoon).map((m) => m.day);
const nameOn = (day: string) => fullMoons(Number(day.slice(0, 4))).find((m) => m.day === day)?.name;

describe("fullMoonAt", () => {
  it("finds the supermoons that were announced for 2025 and 2026", () => {
    expect(supermoons(2025)).toEqual(["2025-10-07", "2025-11-05", "2025-12-04"]);
    expect(supermoons(2026)).toEqual(["2026-01-03", "2026-11-24", "2026-12-24"]);
  });

  it("finds the lunar eclipses of 2025, 2026 and 2028", () => {
    const eclipses = (year: number) => fullMoons(year).filter((m) => m.eclipse).map((m) => `${m.day} ${m.eclipse}`);
    expect(eclipses(2025)).toEqual(["2025-03-14 total", "2025-09-07 total"]);
    expect(eclipses(2026)).toEqual(["2026-03-03 total", "2026-08-28 partial"]);
    expect(eclipses(2028)).toEqual(["2028-01-12 partial", "2028-07-06 partial", "2028-12-31 total"]);
  });

  it("gives the harvest moon to whichever month is nearer the equinox", () => {
    expect(nameOn("2026-09-26")).toBe(8);
    expect(nameOn("2026-10-26")).toBe(9);
    expect(nameOn("2025-09-07")).toBe("corn");
    expect(nameOn("2025-10-07")).toBe(8);
  });

  it("calls the second full moon of a month blue, in the time zone asked about", () => {
    expect(nameOn("2026-05-01")).toBe(4);
    expect(nameOn("2026-05-31")).toBe("blue");
    // 2028-12-31T16:48Z is already 1 January in Tokyo.
    const last = phaseEvents(2028, 11, "UTC").filter((e) => e.quarter === 2).at(-1)!;
    expect(fullMoonAt(last.time, "UTC").name).toBe("blue");
    expect(fullMoonAt(last.time, "Asia/Tokyo").name).toBe(0);
  });
});

describe("fullMoonNotes", () => {
  it("names the moon in the page's language", () => {
    const december = phaseEvents(2026, 11, "Europe/Rome").find((e) => e.quarter === 2)!;
    expect(fullMoonNotes(italian, december.time, "Europe/Rome")).toEqual(["Luna Fredda", "superluna"]);
  });
});
