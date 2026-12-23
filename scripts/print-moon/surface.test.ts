import { describe, expect, it } from "vitest";
import type { RasterMap } from "../nasa-maps.ts";
import { toMapPoint } from "../terrain.ts";
import { elevationMap } from "../test-terrain.ts";
import { createSurface } from "./surface.ts";

const DEG = Math.PI / 180;

const onDisc = (x: number, y: number) => ({ x, y, z: Math.sqrt(1 - x * x - y * y) });
// Low in the east, as at first quarter.
const lowSun = (altitudeDeg: number) => ({ x: Math.cos(altitudeDeg * DEG), y: 0, z: Math.sin(altitudeDeg * DEG) });

describe("toMapPoint", () => {
  it("puts the libration point in the middle of the disc", () => {
    const { lonRad, latRad } = toMapPoint(onDisc(0, 0), 5 * DEG, -3 * DEG);
    expect(lonRad / DEG).toBeCloseTo(5);
    expect(latRad / DEG).toBeCloseTo(-3);
  });

  it("has lunar east on the right and north up", () => {
    expect(toMapPoint(onDisc(0.5, 0), 0, 0).lonRad / DEG).toBeCloseTo(30);
    expect(toMapPoint(onDisc(0, 0.5), 0, 0).latRad / DEG).toBeCloseTo(30);
  });
});

describe("createSurface", () => {
  const center = onDisc(0, 0);
  const lightAt = (elevation: RasterMap, sun: ReturnType<typeof lowSun>) =>
    createSurface(elevation, sun, 0, 0).light(center, toMapPoint(center, 0, 0));

  it("lights level ground by the Sun's altitude alone", () => {
    const light = lightAt(elevationMap(() => 0), lowSun(30));
    expect(light.sun).toBeCloseTo(0.5, 3);
    expect(light.viewer).toBeCloseTo(1, 3);
    expect(light.visibility).toBe(1);
  });

  it("casts a ridge's shadow away from the Sun, only while the Sun is low", () => {
    const ridgeToTheEast = elevationMap((lon) => (lon > 1 && lon < 2 ? 5000 : 0));
    const ridgeToTheWest = elevationMap((lon) => (lon < -1 && lon > -2 ? 5000 : 0));
    expect(lightAt(ridgeToTheEast, lowSun(4)).visibility).toBe(0);
    expect(lightAt(ridgeToTheWest, lowSun(4)).visibility).toBe(1);
    expect(lightAt(ridgeToTheEast, lowSun(30)).visibility).toBe(1);
  });

  it("brightens a slope that faces the Sun", () => {
    const towardsEast = elevationMap((lon) => 3000 - lon * 1000);
    const towardsWest = elevationMap((lon) => 3000 + lon * 1000);
    expect(lightAt(towardsEast, lowSun(30)).sun).toBeGreaterThan(0.51);
    expect(lightAt(towardsWest, lowSun(30)).sun).toBeLessThan(0.49);
  });
});
