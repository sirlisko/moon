import { once } from "node:events";
import { availableParallelism } from "node:os";
import { Worker } from "node:worker_threads";

export interface RowJob<Job> {
  job: Job;
  height: number;
  pixels: SharedArrayBuffer;
  // The next row nobody has taken yet.
  nextRow: SharedArrayBuffer;
}

// Fills an 8-bit image, its rows shared out among copies of the worker in
// `script`, which is to call drawRows. Leaves the machine two cores.
export async function runRowWorkers<Job>(script: URL, job: Job, height: number, rowBytes: number): Promise<Uint8Array> {
  const pixels = new SharedArrayBuffer(height * rowBytes);
  const workerData: RowJob<Job> = { job, height, pixels, nextRow: new SharedArrayBuffer(4) };
  const workers = Array.from(
    { length: Math.max(1, availableParallelism() - 2) },
    () => new Worker(script, { workerData })
  );
  await Promise.all(workers.map((worker) => once(worker, "exit")));
  return new Uint8Array(pixels);
}

export function drawRows<Job>(
  { job, height, pixels, nextRow }: RowJob<Job>,
  createRowDrawer: (job: Job) => (row: number, out: Uint8Array) => void
): void {
  const drawRow = createRowDrawer(job);
  const out = new Uint8Array(pixels);
  const counter = new Int32Array(nextRow);
  for (let row = Atomics.add(counter, 0, 1); row < height; row = Atomics.add(counter, 0, 1)) drawRow(row, out);
}
