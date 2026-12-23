import { MOON_RADIUS_M } from "../terrain.ts";

// The elevation map's unit.
const METERS_PER_LEVEL = 0.5;

// A normal map: red leans east, green leans north, blue is straight up. Real
// slopes, not exaggerated.
export function reliefFrom(elevation: Uint16Array, width: number, height: number): Buffer {
  const normals = Buffer.alloc(width * height * 3);
  const metersPerPixel = (Math.PI * MOON_RADIUS_M) / height;
  const at = (row: number, column: number) =>
    elevation[Math.max(0, Math.min(height - 1, row)) * width + ((column + width) % width)]! * METERS_PER_LEVEL;
  for (let row = 0; row < height; row++) {
    const cosLat = Math.sin(((row + 0.5) / height) * Math.PI);
    for (let column = 0; column < width; column++) {
      const east = (at(row, column + 1) - at(row, column - 1)) / (2 * metersPerPixel * cosLat);
      const north = (at(row - 1, column) - at(row + 1, column)) / (2 * metersPerPixel);
      const length = Math.hypot(east, north, 1);
      [-east, -north, 1].forEach((component, channel) => {
        normals[(row * width + column) * 3 + channel] = Math.round((component / length + 1) * 127.5);
      });
    }
  }
  return normals;
}
