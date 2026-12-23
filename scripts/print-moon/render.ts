import type { MoonVisual } from "../../src/astronomy.ts";
import { earthshineColor, earthshineFromSun, SUN_INTENSITY } from "../../src/moon-shader.ts";
import type { RasterMap } from "./maps.ts";
import { createSurface, toMapPoint } from "./surface.ts";

export interface Page {
  width: number;
  height: number;
  moonRadius: number;
}

export interface RenderJob {
  page: Page;
  visual: Pick<MoonVisual, "sun" | "libLonRad" | "libLatRad">;
  // See zenithAngle in astronomy.ts.
  zenithAngle: number;
  // How bright white ground under an overhead Sun prints, 1 being bare paper.
  exposure: number;
  color: RasterMap;
  elevation: RasterMap;
}

const MIN_SAMPLES_PER_AXIS = 2;

function linearFromSrgb16(): Float32Array {
  return Float32Array.from({ length: 65536 }, (_, i) => {
    const c = i / 65535;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}

function srgbFromLinear(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
}

// Returns a function that draws one row of the page into `out`, 8-bit RGB.
export function createRowRenderer(job: RenderJob): (row: number, out: Uint8Array) => void {
  const { page, visual, zenithAngle, exposure, color, elevation } = job;
  const { sun, libLonRad, libLatRad } = visual;
  const surface = createSurface(elevation, sun, libLonRad, libLatRad);
  const linear = linearFromSrgb16();
  const earthshine = earthshineColor().toArray().map((c) => c * earthshineFromSun(sun));
  const cosTilt = Math.cos(zenithAngle);
  const sinTilt = Math.sin(zenithAngle);
  const { width: mapWidth, height: mapHeight, samples: texels } = color;
  // Enough to not skip texels when the print is smaller than the map allows.
  const perAxis = Math.max(MIN_SAMPLES_PER_AXIS, Math.ceil(mapWidth / Math.PI / (2 * page.moonRadius)));
  const scale = exposure / SUN_INTENSITY / (perAxis * perAxis);
  const sum = [0, 0, 0];

  function addSample(x: number, y: number) {
    const distance2 = x * x + y * y;
    if (distance2 >= 1) return;
    const point = { x: x * cosTilt - y * sinTilt, y: x * sinTilt + y * cosTilt, z: Math.sqrt(1 - distance2) };
    const map = toMapPoint(point, libLonRad, libLatRad);
    const light = surface.light(point, map);

    const column = (map.lonRad / (2 * Math.PI) + 0.5) * mapWidth - 0.5;
    const row = Math.max(0, Math.min(mapHeight - 1.001, (0.5 - map.latRad / Math.PI) * mapHeight - 0.5));
    const c0 = Math.floor(column);
    const r0 = Math.floor(row);
    const fc = column - c0;
    const fr = row - r0;
    const left = ((c0 % mapWidth) + mapWidth) % mapWidth;
    const right = (left + 1) % mapWidth;
    for (let channel = 0; channel < 3; channel++) {
      const at = (r: number, c: number) => linear[texels[(r * mapWidth + c) * 3 + channel]!]!;
      const albedo =
        (at(r0, left) * (1 - fc) + at(r0, right) * fc) * (1 - fr) +
        (at(r0 + 1, left) * (1 - fc) + at(r0 + 1, right) * fc) * fr;
      sum[channel]! += albedo * (SUN_INTENSITY * light.sun + earthshine[channel]! * light.facing);
    }
  }

  return (row, out) => {
    const centerX = page.width / 2;
    const centerY = page.height / 2;
    const first = Math.max(0, Math.floor(centerX - page.moonRadius) - 1);
    const last = Math.min(page.width - 1, Math.ceil(centerX + page.moonRadius) + 1);
    for (let column = first; column <= last; column++) {
      sum.fill(0);
      for (let i = 0; i < perAxis * perAxis; i++) {
        const x = (column + ((i % perAxis) + 0.5) / perAxis - centerX) / page.moonRadius;
        const y = (centerY - row - (Math.floor(i / perAxis) + 0.5) / perAxis) / page.moonRadius;
        addSample(x, y);
      }
      for (let channel = 0; channel < 3; channel++) {
        const value = Math.min(1, srgbFromLinear(sum[channel]! * scale));
        // Dithered, or the night side's slow gradients print as bands.
        out[(row * page.width + column) * 3 + channel] = Math.min(255, Math.floor(value * 255 + Math.random()));
      }
    }
  };
}
