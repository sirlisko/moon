import type { ViewDirection } from "../../src/astronomy.ts";
import type { RasterMap } from "./maps.ts";

const MOON_RADIUS_M = 1_737_400;
// The elevation map stores half-meters, offset to keep them positive.
const ELEVATION_OFFSET = 20_000;
const HIGHEST_M = 10_800;
const SUN_ANGULAR_RADIUS = 0.00465;
// Below this the Sun is out of reach of even the highest peak.
const NIGHT_SIN_ALTITUDE = -Math.sqrt((2 * HIGHEST_M) / MOON_RADIUS_M);
// Above this no slope on the Moon is steep enough to cast a shadow.
const SHADOWLESS_SIN_ALTITUDE = 0.7;
const SHADOW_STEP_GROWTH = 1.05;

export interface MapPoint {
  lonRad: number;
  latRad: number;
}

// `x`, `y`, `z` as in ViewDirection: on the disc, the Moon's north pole up.
export function toMapPoint({ x, y, z }: ViewDirection, libLonRad: number, libLatRad: number): MapPoint {
  const sinB = Math.sin(libLatRad);
  const cosB = Math.cos(libLatRad);
  return {
    lonRad: libLonRad + Math.atan2(x, z * cosB - y * sinB),
    latRad: Math.asin(Math.max(-1, Math.min(1, y * cosB + z * sinB))),
  };
}

export interface Surface {
  // Sunlight reaching the point, 0 to 1, and how squarely it faces the viewer.
  light(point: ViewDirection, map: MapPoint): { sun: number; facing: number };
}

export function createSurface(
  elevation: RasterMap,
  sun: ViewDirection,
  libLonRad: number,
  libLatRad: number
): Surface {
  const { width, height, samples } = elevation;
  const sinB = Math.sin(libLatRad);
  const cosB = Math.cos(libLatRad);
  const metersPerSample = (Math.PI * MOON_RADIUS_M) / height;

  function elevationAt(column: number, row: number): number {
    const c0 = Math.floor(column);
    const r0 = Math.max(0, Math.min(height - 2, Math.floor(row)));
    const fc = column - c0;
    const fr = Math.max(0, Math.min(1, row - r0));
    const left = ((c0 % width) + width) % width;
    const right = (left + 1) % width;
    const top = r0 * width;
    const bottom = top + width;
    const upper = samples[top + left]! * (1 - fc) + samples[top + right]! * fc;
    const lower = samples[bottom + left]! * (1 - fc) + samples[bottom + right]! * fc;
    return (upper * (1 - fr) + lower * fr - ELEVATION_OFFSET) / 2;
  }

  const columnOf = (lonRad: number) => (lonRad / (2 * Math.PI) + 0.5) * width - 0.5;
  const rowOf = (latRad: number) => (0.5 - latRad / Math.PI) * height - 0.5;

  // Walks towards the Sun and keeps the narrowest gap between the ray and the
  // ground, as an angle: the Sun is a disc, so a near miss is a penumbra.
  function sunVisibility(p: ViewDirection, startM: number, sinAltitude: number): number {
    if (sinAltitude > SHADOWLESS_SIN_ALTITUDE) return 1;
    if (sinAltitude < NIGHT_SIN_ALTITUDE) return 0;
    const start = MOON_RADIUS_M + startM;
    let gap = Infinity;
    for (let t = metersPerSample * 1.5; ; t *= SHADOW_STEP_GROWTH) {
      const x = p.x * start + sun.x * t;
      const y = p.y * start + sun.y * t;
      const z = p.z * start + sun.z * t;
      const r = Math.sqrt(x * x + y * y + z * z);
      const rayM = r - MOON_RADIUS_M;
      if (rayM > HIGHEST_M) break;
      const lonRad = libLonRad + Math.atan2(x, z * cosB - y * sinB);
      const latRad = Math.asin((y * cosB + z * sinB) / r);
      gap = Math.min(gap, (rayM - elevationAt(columnOf(lonRad), rowOf(latRad))) / t);
      if (gap < -SUN_ANGULAR_RADIUS) return 0;
    }
    const visible = Math.min(1, (gap + SUN_ANGULAR_RADIUS) / (2 * SUN_ANGULAR_RADIUS));
    return visible * visible * (3 - 2 * visible);
  }

  return {
    light(p, { lonRad, latRad }) {
      const column = columnOf(lonRad);
      const row = rowOf(latRad);
      const cosLat = Math.max(0.01, Math.cos(latRad));
      const sinLat = Math.sin(latRad);
      const slopeEast =
        (elevationAt(column + 1, row) - elevationAt(column - 1, row)) / (2 * metersPerSample * cosLat);
      const slopeNorth = (elevationAt(column, row - 1) - elevationAt(column, row + 1)) / (2 * metersPerSample);

      const sinLon = Math.sin(lonRad - libLonRad);
      const cosLon = Math.cos(lonRad - libLonRad);
      const nx = p.x - slopeEast * cosLon + slopeNorth * sinLat * sinLon;
      const ny = p.y - slopeEast * sinLon * sinB - slopeNorth * (sinLat * cosLon * sinB + cosLat * cosB);
      const nz = p.z + slopeEast * sinLon * cosB - slopeNorth * (cosLat * sinB - sinLat * cosLon * cosB);
      const length = Math.sqrt(nx * nx + ny * ny + nz * nz);

      const facing = Math.max(0, nz / length);
      const incidence = (nx * sun.x + ny * sun.y + nz * sun.z) / length;
      if (incidence <= 0) return { sun: 0, facing };
      const sinAltitude = p.x * sun.x + p.y * sun.y + p.z * sun.z;
      return { sun: incidence * sunVisibility(p, elevationAt(column, row), sinAltitude), facing };
    },
  };
}
