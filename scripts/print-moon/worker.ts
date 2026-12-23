import { workerData } from "node:worker_threads";
import { createRowRenderer, type RenderJob } from "./render.ts";

export interface WorkerInput {
  job: RenderJob;
  pixels: SharedArrayBuffer;
  // The next row nobody has taken yet.
  nextRow: SharedArrayBuffer;
}

const { job, pixels, nextRow } = workerData as WorkerInput;
const renderRow = createRowRenderer(job);
const out = new Uint8Array(pixels);
const counter = new Int32Array(nextRow);
for (let row = Atomics.add(counter, 0, 1); row < job.page.height; row = Atomics.add(counter, 0, 1)) {
  renderRow(row, out);
}
