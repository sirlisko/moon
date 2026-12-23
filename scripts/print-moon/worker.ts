import { workerData } from "node:worker_threads";
import { drawRows } from "../row-workers.ts";
import { createRowRenderer } from "./render.ts";

drawRows(workerData, createRowRenderer);
