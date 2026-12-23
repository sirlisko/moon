import { SHADOW_MAP } from "../../src/shadow-map.ts";
import type { RasterMap } from "../nasa-maps.ts";
import { createTerrain, type Terrain } from "../terrain.ts";

const DEG = Math.PI / 180;
// Halvings of the range of altitudes: past these an 8-bit pixel can't tell.
const SEARCH_STEPS = 8;

export interface ShadowJob {
  width: number;
  height: number;
  elevation: RasterMap;
}

// How high the Sun has to be to show from this place, in degrees, for a Sun
// over the equator. `terrain` has no libration.
export function sunriseAltitude(
  terrain: Terrain,
  lonDeg: number,
  latDeg: number,
  time: "morning" | "evening"
): number {
  const cosLat = Math.cos(latDeg * DEG);
  const place = {
    x: cosLat * Math.sin(lonDeg * DEG),
    y: Math.sin(latDeg * DEG),
    z: cosLat * Math.cos(lonDeg * DEG),
  };
  const elevation = terrain.elevationAt(terrain.columnOf(lonDeg * DEG), terrain.rowOf(latDeg * DEG));
  const towardsSun = time === "morning" ? 1 : -1;
  let hidden = SHADOW_MAP.minAltitude;
  let shown = SHADOW_MAP.maxAltitude;
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const altitude = (hidden + shown) / 2;
    // Near the poles it may not get that high even at noon.
    const fromNoon = Math.acos(Math.max(-1, Math.min(1, Math.sin(altitude * DEG) / cosLat)));
    const sunLon = lonDeg * DEG + towardsSun * fromNoon;
    const sun = { x: Math.sin(sunLon), y: 0, z: Math.cos(sunLon) };
    if (terrain.sunVisibility(place, elevation, sun) > 0.5) shown = altitude;
    else hidden = altitude;
  }
  return (hidden + shown) / 2;
}

// Draws the image SHADOW_MAP describes, one grey byte per pixel.
export function createShadowDrawer({ width, height, elevation }: ShadowJob): (row: number, out: Uint8Array) => void {
  const terrain = createTerrain(elevation, 0, 0);
  const { edgeLongitude, minAltitude, maxAltitude } = SHADOW_MAP;
  const half = width / 2;
  return (row, out) => {
    const lat = (0.5 - (row + 0.5) / height) * 180;
    for (let column = 0; column < width; column++) {
      const lon = (((column % half) + 0.5) / half - 0.5) * 2 * edgeLongitude;
      const altitude = sunriseAltitude(terrain, lon, lat, column < half ? "morning" : "evening");
      out[row * width + column] = Math.round(((altitude - minAltitude) / (maxAltitude - minAltitude)) * 255);
    }
  };
}
