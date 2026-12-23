import type { ViewDirection } from "../../src/astronomy.ts";
import type { RasterMap } from "../nasa-maps.ts";
import { createTerrain, type MapPoint } from "../terrain.ts";

export interface SurfaceLight {
  // How squarely the ground faces the Sun and the viewer, 0 to 1.
  sun: number;
  viewer: number;
  // How much of the Sun is in sight, 0 to 1.
  visibility: number;
}

export interface Surface {
  light(point: ViewDirection, map: MapPoint): SurfaceLight;
}

export function createSurface(
  elevation: RasterMap,
  sun: ViewDirection,
  libLonRad: number,
  libLatRad: number
): Surface {
  const { metersPerSample, columnOf, rowOf, elevationAt, sunVisibility } = createTerrain(
    elevation,
    libLonRad,
    libLatRad
  );
  const sinB = Math.sin(libLatRad);
  const cosB = Math.cos(libLatRad);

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

      const viewer = Math.max(0, nz / length);
      const incidence = (nx * sun.x + ny * sun.y + nz * sun.z) / length;
      if (incidence <= 0) return { sun: 0, viewer, visibility: 0 };
      return { sun: incidence, viewer, visibility: sunVisibility(p, elevationAt(column, row), sun) };
    },
  };
}
