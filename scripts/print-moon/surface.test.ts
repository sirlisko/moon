import { describe, expect, it } from "vitest";
import type { RasterMap } from "./maps.ts";
import { createSurface, toMapPoint } from "./surface.ts";

const DEG = Math.PI / 180;
const WIDTH = 1440;
const HEIGHT = 720;

function elevationMap(metersAt: (lonDeg: number, latDeg: number) => number): RasterMap {
  const samples = new Uint16Array(new SharedArrayBuffer(WIDTH * HEIGHT * 2));
  for (let row = 0; row < HEIGHT; row++) {
    for (let column = 0; column < WIDTH; column++) {
      const lon = ((column + 0.5) / WIDTH - 0.5) * 360;
      const lat = (0.5 - (row + 0.5) / HEIGHT) * 180;
      samples[row * WIDTH + column] = metersAt(lon, lat) * 2 + 20_000;
    }
  }
  return { width: WIDTH, height: HEIGHT, samples };
}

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
    expect(light.facing).toBeCloseTo(1, 3);
  });

  it("casts a ridge's shadow away from the Sun, only while the Sun is low", () => {
    const ridgeToTheEast = elevationMap((lon) => (lon > 1 && lon < 2 ? 5000 : 0));
    const ridgeToTheWest = elevationMap((lon) => (lon < -1 && lon > -2 ? 5000 : 0));
    expect(lightAt(ridgeToTheEast, lowSun(4)).sun).toBe(0);
    expect(lightAt(ridgeToTheWest, lowSun(4)).sun).toBeGreaterThan(0.06);
    expect(lightAt(ridgeToTheEast, lowSun(30)).sun).toBeCloseTo(0.5, 2);
  });

  it("brightens a slope that faces the Sun", () => {
    const towardsEast = elevationMap((lon) => 3000 - lon * 1000);
    const towardsWest = elevationMap((lon) => 3000 + lon * 1000);
    expect(lightAt(towardsEast, lowSun(30)).sun).toBeGreaterThan(0.51);
    expect(lightAt(towardsWest, lowSun(30)).sun).toBeLessThan(0.49);
  });
});
