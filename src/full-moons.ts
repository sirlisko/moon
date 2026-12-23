import {
  ApsisKind,
  EclipticGeoMoon,
  Libration,
  NextLunarApsis,
  SearchLunarApsis,
  SearchLunarEclipse,
  Seasons,
} from "astronomy-engine";
import type { Locale } from "./locales/index.js";
import { phaseEvents, zonedYearMonth } from "./phase-dates.js";

const DAY_MS = 86_400_000;
const HALF_LUNATION_MS = (29.53 / 2) * DAY_MS;
// There's no official definition of a supermoon; this is the one NASA and
// the press go by (Nolle's, as Espenak applies it): a full moon at least 90%
// of the way from that orbit's farthest point to its closest.
const SUPERMOON_CLOSENESS = 0.9;
// This far off the Sun's path the Moon misses Earth's shadow altogether; even
// the faintest eclipses stay within 1.6°.
const NO_ECLIPSE_LATITUDE = 2;

export type EclipseKind = "penumbral" | "partial" | "total";

export interface FullMoon {
  // Which traditional name it goes by: its month's (0-based), or one of the
  // two that depend on more than the month.
  name: number | "corn" | "blue";
  supermoon: boolean;
  eclipse: EclipseKind | null;
  distanceKm: number;
}

function nameOf(time: Date, timeZone: string): FullMoon["name"] {
  const { year, month0 } = zonedYearMonth(time, timeZone);
  const isSecond = phaseEvents(year, month0, timeZone).some(
    (e) => e.quarter === 2 && time.getTime() - e.time.getTime() > DAY_MS
  );
  if (isSecond) return "blue";
  // The harvest moon is the one nearest the September equinox, which some
  // years is October's; September's is then the corn moon.
  if (month0 === 8 || month0 === 9) {
    const fromEquinox = Math.abs(time.getTime() - Seasons(year).sep_equinox.date.getTime());
    if (fromEquinox <= HALF_LUNATION_MS) return 8;
    return month0 === 8 ? "corn" : 9;
  }
  return month0;
}

function isSupermoon(time: Date): boolean {
  // Three in a row from half an orbit back always hold a perigee and an
  // apogee either side of the full moon.
  const first = SearchLunarApsis(new Date(time.getTime() - 14 * DAY_MS));
  const second = NextLunarApsis(first);
  const apsides = [first, second, NextLunarApsis(second)];
  const nearest = (kind: ApsisKind) =>
    apsides
      .filter((a) => a.kind === kind)
      .sort((a, b) => Math.abs(a.time.date.getTime() - time.getTime()) - Math.abs(b.time.date.getTime() - time.getTime()))[0]!
      .dist_km;
  const perigee = nearest(ApsisKind.Pericenter);
  const apogee = nearest(ApsisKind.Apocenter);
  return (apogee - Libration(time).dist_km) / (apogee - perigee) >= SUPERMOON_CLOSENESS;
}

function eclipseAt(time: Date): EclipseKind | null {
  // Without this the search runs on to the next eclipse, months away.
  if (Math.abs(EclipticGeoMoon(time).lat) > NO_ECLIPSE_LATITUDE) return null;
  const eclipse = SearchLunarEclipse(new Date(time.getTime() - DAY_MS));
  if (Math.abs(eclipse.peak.date.getTime() - time.getTime()) > DAY_MS) return null;
  return eclipse.kind as EclipseKind;
}

export type FullMoonSight = Omit<FullMoon, "name">;
const sights = new Map<number, FullMoonSight>();

// The same wherever it's seen from, and slow to work out: remembered, since
// the time slider asks again on every tick and the build in every language.
export function fullMoonSight(time: Date): FullMoonSight {
  // To the minute: searches started from different dates agree on the instant
  // only to within a second or so.
  const key = Math.round(time.getTime() / 60_000);
  let sight = sights.get(key);
  if (!sight) {
    sight = { supermoon: isSupermoon(time), eclipse: eclipseAt(time), distanceKm: Libration(time).dist_km };
    sights.set(key, sight);
  }
  return sight;
}

// `time` is the exact instant of a full moon.
export function fullMoonAt(time: Date, timeZone: string): FullMoon {
  return { name: nameOf(time, timeZone), ...fullMoonSight(time) };
}

export function fullMoonName(locale: Locale, name: FullMoon["name"]): string {
  const copy = locale.fullMoons;
  return typeof name === "number" ? copy.byMonth[name]! : copy[name];
}

// What's worth saying about a full moon: "Cold Moon", "supermoon", …
export function fullMoonNotes(locale: Locale, time: Date, timeZone: string): string[] {
  const { name, supermoon, eclipse } = fullMoonAt(time, timeZone);
  const copy = locale.fullMoons;
  const notes = [fullMoonName(locale, name)];
  if (supermoon) notes.push(copy.supermoon);
  if (eclipse) notes.push(copy.eclipse[eclipse]);
  return notes;
}
