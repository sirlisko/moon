import { fullMoonSight, type FullMoonSight } from "./full-moons.js";
import { phaseEvents } from "./phase-dates.js";

export type MarkerTone = "plain" | "supermoon" | "eclipse";

export interface PhaseMarker {
  kind: "new" | "full";
  time: Date;
  tone: MarkerTone;
}

// A penumbral eclipse is hardly visible: worth naming, not worth a color.
function toneOf({ supermoon, eclipse }: FullMoonSight): MarkerTone {
  if (eclipse && eclipse !== "penumbral") return "eclipse";
  return supermoon ? "supermoon" : "plain";
}

// A month's new and full moons, by the day they fall on for the visitor.
export function phaseMarkers(year: number, month0: number): Map<number, PhaseMarker> {
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
  const markers = new Map<number, PhaseMarker>();
  for (const { quarter, time } of phaseEvents(year, month0, timeZone)) {
    if (quarter === 0) markers.set(time.getDate(), { kind: "new", time, tone: "plain" });
    if (quarter === 2) markers.set(time.getDate(), { kind: "full", time, tone: toneOf(fullMoonSight(time)) });
  }
  return markers;
}
