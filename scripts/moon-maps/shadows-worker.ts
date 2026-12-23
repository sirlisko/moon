import { workerData } from "node:worker_threads";
import { drawRows } from "../row-workers.ts";
import { createShadowDrawer } from "./shadows.ts";

drawRows(workerData, createShadowDrawer);
