import {
  Body,
  Illumination,
  MoonPhase,
  Libration,
  Observer,
  Equator,
  Horizon,
  GeoVector,
  RotateVector,
  RotationAxis,
  Rotation_HOR_EQJ,
  SearchRiseSet,
  SearchHourAngle,
  SearchMoonQuarter,
  NextMoonQuarter,
  HorizontalCoordinates,
  Vector,
} from "astronomy-engine";

export interface ObserverCoords {
  lat: number;
  lon: number;
}

// A unit vector on the Moon's disc as the viewer sees it, the Moon's north
// pole up: x to the right, y up, z towards the viewer.
export interface ViewDirection {
  x: number;
  y: number;
  z: number;
}

export interface MoonVisual {
  phase: number;
  sun: ViewDirection;
  illuminatedPercent: number;
  // Between the centers of the Earth and the Moon.
  distanceKm: number;
  libLonRad: number;
  libLatRad: number;
}

export interface MoonState extends MoonVisual {
  // See zenithAngle; 0 without an observer, which leaves the pole up.
  zenithAngle: number;
  horizon: HorizontalCoordinates | null;
  moonrise: Date | null;
  moonset: Date | null;
}

export type PhaseName =
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export function getPhaseName(phase: number): PhaseName {
  if (phase < 0.025 || phase >= 0.975) return "New Moon";
  if (phase < 0.225) return "Waxing Crescent";
  if (phase < 0.275) return "First Quarter";
  if (phase < 0.475) return "Waxing Gibbous";
  if (phase < 0.525) return "Full Moon";
  if (phase < 0.725) return "Waning Gibbous";
  if (phase < 0.775) return "Last Quarter";
  return "Waning Crescent";
}

const COMPASS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
];
export function azimuthToCompass(deg: number): string {
  return COMPASS[Math.round(deg / 22.5) % 16]!;
}

function unit(v: Vector): Vector {
  const length = v.Length();
  return new Vector(v.x / length, v.y / length, v.z / length, v.t);
}

function cross(a: Vector, b: Vector): Vector {
  return new Vector(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x, a.t);
}

function dot(a: Vector, b: Vector): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

// Expresses a J2000 direction the way someone looking at the Moon from
// `moon`'s origin sees it, with the Moon's own north pole up.
function asSeen(direction: Vector, moon: Vector, date: Date): ViewDirection {
  const toViewer = unit(new Vector(-moon.x, -moon.y, -moon.z, moon.t));
  const right = unit(cross(RotationAxis(Body.Moon, date).north, toViewer));
  const up = cross(toViewer, right);
  const d = unit(direction);
  return { x: dot(d, right), y: dot(d, up), z: dot(d, toViewer) };
}

// Where sunlight comes from, which is what draws the terminator. Taken from
// the bodies' real positions rather than from the phase alone: the Sun is up
// to several degrees off the Moon's equator, and near new moon that decides
// where on the limb the crescent sits.
function sunFromMoon(date: Date): ViewDirection {
  const moon = GeoVector(Body.Moon, date, false);
  const sun = GeoVector(Body.Sun, date, false);
  return asSeen(new Vector(sun.x - moon.x, sun.y - moon.y, sun.z - moon.z, sun.t), moon, date);
}

// How far the observer's zenith is from the Moon's north pole, in radians,
// counter-clockwise on the disc: what tilts the crescent to match how it
// hangs in the local sky. Not the textbook parallactic angle, which is
// measured from the *celestial* pole — the Moon's own leans up to 25° off it.
export function zenithAngle(date: Date, observer: Observer): number {
  const moon = Equator(Body.Moon, date, observer, false, true).vec;
  const up = RotateVector(Rotation_HOR_EQJ(date, observer), new Vector(0, 0, 1, moon.t));
  const zenith = asSeen(up, moon, date);
  return Math.atan2(-zenith.x, zenith.y);
}

// 0 = new, 0.5 = full, 1 = the next new.
export function moonPhase(date: Date): number {
  return MoonPhase(date) / 360;
}

// Phase, lighting, and libration for a given moment — observer-independent,
// cheap enough to call for every cell in a full-year calendar grid.
export function computeMoonVisual(date: Date): MoonVisual {
  const illum = Illumination(Body.Moon, date);
  const lib = Libration(date);
  return {
    phase: moonPhase(date),
    sun: sunFromMoon(date),
    illuminatedPercent: Math.round(illum.phase_fraction * 100),
    distanceKm: lib.dist_km,
    libLonRad: lib.elon * (Math.PI / 180),
    libLatRad: lib.elat * (Math.PI / 180),
  };
}

function localMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0);
}

interface RiseSet {
  moonrise: Date | null;
  moonset: Date | null;
}

// Moonrise/moonset within date's calendar day (local time) — either can be
// null: moonrise drifts ~50 minutes later each day, so some calendar days
// have no rise (or no set) event at all. Searches a 1-day window from local
// midnight, not the whole synodic month, so this stays cheap.
function computeRiseSet(date: Date, observer: Observer): RiseSet {
  const start = localMidnight(date);
  const riseTime = SearchRiseSet(Body.Moon, observer, +1, start, 1);
  const setTime = SearchRiseSet(Body.Moon, observer, -1, start, 1);
  return {
    moonrise: riseTime ? riseTime.date : null,
    moonset: setTime ? setTime.date : null,
  };
}

// Adds observer-dependent data (horizon position, tilt, rise/set
// times) on top of computeMoonVisual — only needed for the
// single-moon detail view.
export function computeMoonState(
  date: Date,
  observerCoords: ObserverCoords | null
): MoonState {
  const visual = computeMoonVisual(date);

  let tilt = 0;
  let horizon: HorizontalCoordinates | null = null;
  let moonrise: Date | null = null;
  let moonset: Date | null = null;
  if (observerCoords) {
    const observer = new Observer(observerCoords.lat, observerCoords.lon, 0);
    const eq = Equator(Body.Moon, date, observer, true, true);
    horizon = Horizon(date, observer, eq.ra, eq.dec, "normal");
    tilt = zenithAngle(date, observer);
    ({ moonrise, moonset } = computeRiseSet(date, observer));
  }

  return { ...visual, zenithAngle: tilt, horizon, moonrise, moonset };
}

// When the Moon crosses the meridian — its highest point, so the best moment
// to look — during date's local calendar day. Null on the day each month that
// transit skips (it drifts ~50 minutes later daily), or when even the highest
// point stays below the horizon, as it can at high latitudes.
export function moonTransit(date: Date, observerCoords: ObserverCoords): Date | null {
  const observer = new Observer(observerCoords.lat, observerCoords.lon, 0);
  const start = localMidnight(date);
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const event = SearchHourAngle(Body.Moon, observer, 0, start, +1);
  if (event.time.date >= end || event.hor.altitude <= 0) return null;
  return event.time.date;
}

export interface PrincipalPhase {
  kind: "new" | "full";
  time: Date;
}

// The first new or full moon after `date`. Quarters are skipped: they're
// what the phase name already says, not something anyone waits for.
export function nextPrincipalPhase(date: Date): PrincipalPhase {
  let quarter = SearchMoonQuarter(date);
  while (quarter.quarter !== 0 && quarter.quarter !== 2) quarter = NextMoonQuarter(quarter);
  return { kind: quarter.quarter === 0 ? "new" : "full", time: quarter.time.date };
}

export function daysInMonth(year: number, month0: number): number {
  return new Date(year, month0 + 1, 0).getDate();
}

// Local calendar date/time, built from numeric fields (never UTC-string
// parsing) to avoid off-by-one-day bugs across timezones.
export function localNoon(year: number, month0: number, day: number): Date {
  return new Date(year, month0, day, 12, 0, 0);
}
