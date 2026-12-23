import type { EclipseKind } from "../../full-moons.js";

// Read on both hemispheres, so a season is always named as North America's.
export interface AboutFullMoons {
  // What each traditional name means, in the order of the names themselves.
  byMonth: readonly string[];
  corn: string;
  blue: string;
  origin: string;
  supermoon: string;
  // `km` is already formatted, unit included.
  supermoonSize(km: string, percent: number): string;
  eclipse: Record<EclipseKind, string>;
}
