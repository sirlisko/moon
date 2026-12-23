import { spawn } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir, rename } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream } from "node:stream/web";

// NASA SVS CGI Moon Kit, https://svs.gsfc.nasa.gov/4720
const BASE_URL = "https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004700/a004720";
// Outside the repo: together they weigh 1.5 GB.
const MAPS_DIR = join(homedir(), ".cache", "moon-print");

export interface RasterMap {
  width: number;
  height: number;
  // Backed by shared memory, so every worker reads the one copy.
  samples: Uint16Array<SharedArrayBuffer>;
}

interface MapSource {
  file: string;
  width: number;
  height: number;
  channels: "r" | "rgb";
}

export const COLOR_SOURCE: MapSource = {
  file: "lroc_color_16bit_srgb_16k.tif",
  width: 16384,
  height: 8192,
  channels: "rgb",
};

export const ELEVATION_SOURCE: MapSource = {
  file: "ldem_64_uint.tif",
  width: 23040,
  height: 11520,
  channels: "r",
};

export const SMALL_ELEVATION_SOURCE: MapSource = {
  file: "ldem_16_uint.tif",
  width: 5760,
  height: 2880,
  channels: "r",
};

export async function download(file: string): Promise<string> {
  const path = join(MAPS_DIR, file);
  if (existsSync(path)) return path;
  console.log(`Downloading ${file}…`);
  await mkdir(MAPS_DIR, { recursive: true });
  const response = await fetch(`${BASE_URL}/${file}`);
  if (!response.ok || !response.body) throw new Error(`${file}: HTTP ${response.status}`);
  const partial = `${path}.part`;
  await pipeline(Readable.fromWeb(response.body as ReadableStream), createWriteStream(partial));
  await rename(partial, path);
  return path;
}

export async function loadMap({ file, width, height, channels }: MapSource): Promise<RasterMap> {
  const path = await download(file);
  const samples = new Uint16Array(new SharedArrayBuffer(width * height * channels.length * 2));
  const bytes = new Uint8Array(samples.buffer);
  const magick = spawn("magick", ["stream", "-map", channels, "-storage-type", "short", path, "-"], {
    stdio: ["ignore", "pipe", "inherit"],
  });
  const exited = new Promise<number | null>((resolve, reject) => {
    magick.on("error", reject);
    magick.on("close", resolve);
  });
  let offset = 0;
  for await (const chunk of magick.stdout as AsyncIterable<Buffer>) {
    if (offset + chunk.length > bytes.length) throw new Error(`${file} is larger than ${width}×${height}`);
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  if ((await exited) !== 0 || offset !== bytes.length) throw new Error(`Could not decode ${path}`);
  return { width, height, samples };
}
