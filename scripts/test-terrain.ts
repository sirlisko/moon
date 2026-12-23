import type { RasterMap } from "./nasa-maps.ts";

const WIDTH = 1440;
const HEIGHT = 720;

// A made-up elevation map, for tests.
export function elevationMap(metersAt: (lonDeg: number, latDeg: number) => number): RasterMap {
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
