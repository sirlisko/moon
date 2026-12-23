import { describe, expect, it } from "vitest";
import { createTerrain } from "../terrain.ts";
import { elevationMap } from "../test-terrain.ts";
import { sunriseAltitude } from "./shadows.ts";

function altitudes(metersAt: (lonDeg: number, latDeg: number) => number, latDeg = 0) {
  const terrain = createTerrain(elevationMap(metersAt), 0, 0);
  const at = (time: "morning" | "evening") => sunriseAltitude(terrain, 0, latDeg, time);
  return { morning: at("morning"), evening: at("evening") };
}

describe("sunriseAltitude", () => {
  it.each([0, 45, -60])("is the horizon's on level ground, at any latitude (%s°)", (lat) => {
    const { morning, evening } = altitudes(() => 0, lat);
    expect(Math.abs(morning)).toBeLessThan(0.3);
    expect(Math.abs(evening)).toBeLessThan(0.3);
  });

  it("is higher towards a ridge: the Sun rises in the east and sets in the west", () => {
    const { morning, evening } = altitudes((lon) => (lon > 1 && lon < 2 ? 5000 : 0));
    expect(morning).toBeGreaterThan(4);
    expect(Math.abs(evening)).toBeLessThan(0.3);
  });

  it("is below the horizon on a peak", () => {
    expect(altitudes((lon, lat) => Math.max(0, 5000 - 4000 * Math.hypot(lon, lat))).morning).toBeLessThan(-2);
  });
});
