import { expect, test } from "vitest";
import { fullMoonSight } from "./full-moons.js";
import { phaseMarkers } from "./phase-markers.js";

const tonesOf = (year: number, month0: number) =>
  [...phaseMarkers(year, month0)].map(([day, { kind, tone }]) => `${day} ${kind} ${tone}`);

test("marks the days of the new and full moons, and sets apart a supermoon", () => {
  expect(tonesOf(2026, 11)).toEqual(["9 new plain", "24 full supermoon"]);
});

test("sets apart the eclipses that can be seen", () => {
  expect(tonesOf(2026, 2)).toEqual(["3 full eclipse", "19 new plain"]);
  expect(tonesOf(2026, 7)).toEqual(["12 new plain", "28 full eclipse"]);
  const penumbral = phaseMarkers(2027, 7).get(17)!;
  expect(fullMoonSight(penumbral.time).eclipse).toBe("penumbral");
  expect(penumbral.tone).toBe("plain");
});

test("marks both full moons of a month", () => {
  expect(tonesOf(2026, 4)).toEqual(["1 full plain", "16 new plain", "31 full plain"]);
});
