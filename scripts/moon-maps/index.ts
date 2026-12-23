// Rebuilds the Moon maps in public/ from NASA's CGI Moon Kit, needing
// ImageMagick: node scripts/moon-maps/index.ts

import { execFileSync } from "node:child_process";
import { download, loadMap, SMALL_ELEVATION_SOURCE } from "../nasa-maps.ts";
import { runRowWorkers } from "../row-workers.ts";
import { reliefFrom } from "./relief.ts";
import type { ShadowJob } from "./shadows.ts";

function magick(args: string[], input?: Uint8Array): Buffer {
  return execFileSync("magick", args, { input, maxBuffer: 2 ** 28 });
}

function writeRelief(source: string, width: number, path: string) {
  const height = width / 2;
  const raw = magick([source, "-resize", `${width}x${height}!`, "-depth", "16", "-endian", "LSB", "gray:-"]);
  const elevation = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
  const normals = reliefFrom(elevation, width, height);
  magick(["-size", `${width}x${height}`, "-depth", "8", "rgb:-", "-quality", "80", path], normals);
}

// Drawn twice as big, for the edges of the shadows to come out smooth.
async function writeShadows(width: number, path: string) {
  const height = width / 2;
  const job: ShadowJob = { width: width * 2, height: height * 2, elevation: await loadMap(SMALL_ELEVATION_SOURCE) };
  const shadows = await runRowWorkers(new URL("./shadows-worker.ts", import.meta.url), job, job.height, job.width);
  const raw = ["-size", `${job.width}x${job.height}`, "-depth", "8", "gray:-"];
  magick([...raw, "-resize", `${width}x${height}`, "-quality", "65", path], shadows);
}

const [color, elevation] = await Promise.all([
  download("lroc_color_16bit_srgb_4k.tif"),
  download(SMALL_ELEVATION_SOURCE.file),
]);
magick([color, "-depth", "8", "-quality", "65", "public/lroc_color_4k.webp"]);
writeRelief(elevation, 4096, "public/relief_4k.webp");
writeRelief(elevation, 1024, "public/relief_1k.webp");
await writeShadows(2048, "public/shadows_2k.webp");
