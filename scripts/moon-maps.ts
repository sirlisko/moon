// Rebuilds the Moon maps in public/ from NASA's CGI Moon Kit, needing
// ImageMagick: node scripts/moon-maps.ts

import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const KIT_URL = "https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720";
const MOON_RADIUS_M = 1_737_400;
// The elevation map's unit.
const METERS_PER_LEVEL = 0.5;

const work = mkdtempSync(join(tmpdir(), "moon-maps-"));

function magick(...args: string[]): Buffer {
  return execFileSync("magick", args, { maxBuffer: 2 ** 28 });
}

async function download(file: string): Promise<string> {
  const response = await fetch(`${KIT_URL}/${file}`);
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  const path = join(work, file);
  writeFileSync(path, Buffer.from(await response.arrayBuffer()));
  return path;
}

// A normal map: red leans east, green leans north, blue is straight up. Real
// slopes, not exaggerated.
function reliefFrom(elevation: Uint16Array, width: number, height: number): Buffer {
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

function writeRelief(source: string, width: number, quality: number, path: string) {
  const height = width / 2;
  const raw = magick(source, "-resize", `${width}x${height}!`, "-depth", "16", "-endian", "LSB", "gray:-");
  const elevation = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const normals = join(work, `${width}.rgb`);
  writeFileSync(normals, reliefFrom(elevation, width, height));
  magick("-size", `${width}x${height}`, "-depth", "8", normals, "-quality", String(quality), path);
}

try {
  const [color, elevation] = await Promise.all([
    download("lroc_color_16bit_srgb_4k.tif"),
    download("ldem_16_uint.tif"),
  ]);
  magick(color, "-depth", "8", "-quality", "65", "public/lroc_color_4k.webp");
  writeRelief(elevation, 4096, 80, "public/relief_4k.webp");
  writeRelief(elevation, 1024, 80, "public/relief_1k.webp");
} finally {
  rmSync(work, { recursive: true });
}
