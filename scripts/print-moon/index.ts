// Renders one Moon as a poster file, lit and turned as the site shows it.
//
//   pnpm print:moon --date 2026-12-17T21:00 --out moon.png
//
// Needs ImageMagick. The first run downloads NASA's maps (1.5 GB).

import { spawn } from "node:child_process";
import { once } from "node:events";
import { availableParallelism } from "node:os";
import { parseArgs } from "node:util";
import { Worker } from "node:worker_threads";
import { computeMoonState, type ObserverCoords } from "../../src/astronomy.ts";
import { COLOR_SOURCE, ELEVATION_SOURCE, loadMap } from "./maps.ts";
import type { Page, RenderJob } from "./render.ts";
import type { WorkerInput } from "./worker.ts";

const MM_PER_INCH = 25.4;

function parseNumbers(value: string, separator: string, count: number, option: string): number[] {
  const numbers = value.split(separator).map(Number);
  if (numbers.length !== count || !numbers.every(Number.isFinite)) throw new Error(`Invalid --${option}: ${value}`);
  return numbers;
}

function readOptions() {
  const { values } = parseArgs({
    options: {
      date: { type: "string" },
      out: { type: "string" },
      from: { type: "string" },
      size: { type: "string", default: "500x700" },
      moon: { type: "string", default: "400" },
      dpi: { type: "string", default: "300" },
      exposure: { type: "string", default: "0.92" },
    },
  });
  if (!values.date || !values.out) {
    throw new Error(
      "Usage: pnpm print:moon --date YYYY-MM-DDTHH:MM --out FILE.png\n" +
        "  [--from LAT,LON] [--size 500x700 (mm)] [--moon 400 (mm)] [--dpi 300] [--exposure 0.92]"
    );
  }
  const date = new Date(values.date);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid --date: ${values.date}`);
  const [width, height] = parseNumbers(values.size, "x", 2, "size") as [number, number];
  const [moon] = parseNumbers(values.moon, ",", 1, "moon") as [number];
  const [dpi] = parseNumbers(values.dpi, ",", 1, "dpi") as [number];
  const [exposure] = parseNumbers(values.exposure, ",", 1, "exposure") as [number];
  let coords: ObserverCoords | null = null;
  if (values.from) {
    const [lat, lon] = parseNumbers(values.from, ",", 2, "from") as [number, number];
    coords = { lat, lon };
  }
  const px = (mm: number) => Math.round((mm / MM_PER_INCH) * dpi);
  const page: Page = { width: px(width), height: px(height), moonRadius: px(moon) / 2 };
  return { date, coords, page, dpi, exposure, out: values.out };
}

async function render(job: RenderJob): Promise<Uint8Array> {
  const pixels = new SharedArrayBuffer(job.page.width * job.page.height * 3);
  const workerData: WorkerInput = { job, pixels, nextRow: new SharedArrayBuffer(4) };
  const workers = Array.from(
    { length: Math.max(1, availableParallelism() - 2) },
    () => new Worker(new URL("./worker.ts", import.meta.url), { workerData })
  );
  await Promise.all(workers.map((worker) => once(worker, "exit")));
  return new Uint8Array(pixels);
}

async function writeImage(pixels: Uint8Array, page: Page, dpi: number, path: string): Promise<void> {
  const raw = ["-size", `${page.width}x${page.height}`, "-depth", "8", "rgb:-"];
  const magick = spawn("magick", [...raw, "-units", "PixelsPerInch", "-density", String(dpi), path], {
    stdio: ["pipe", "inherit", "inherit"],
  });
  magick.stdin.end(pixels);
  const [code] = await once(magick, "close");
  if (code !== 0) throw new Error(`Could not write ${path}`);
}

const { date, coords, page, dpi, exposure, out } = readOptions();
const { zenithAngle, ...visual } = computeMoonState(date, coords);
const [color, elevation] = await Promise.all([loadMap(COLOR_SOURCE), loadMap(ELEVATION_SOURCE)]);
await writeImage(await render({ page, visual, zenithAngle, exposure, color, elevation }), page, dpi, out);
console.log(`${out}: ${page.width}×${page.height} px, ${visual.illuminatedPercent}% lit`);
