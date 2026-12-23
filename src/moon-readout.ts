import { azimuthToCompass, getPhaseName, moonTransit, nextPrincipalPhase } from "./astronomy.js";
import type { MoonState, ObserverCoords, PrincipalPhase } from "./astronomy.js";
import { fullMoonNotes } from "./full-moons.js";
import { browserLang } from "./locales/browser-lang.js";
import type { Locale } from "./locales/index.js";
import { capitalize } from "./locales/text.js";
import { locationBlockedMessage } from "./location.js";
import type { LocationStatus } from "./types.js";

// The time slider's resolution, in minutes. Transit times are rounded to it
// too, so the thumb and the time shown always agree.
export const TIME_STEP = 5;
// Without a location there's no "highest point" to aim for, and the Moon
// barely changes over a day anyway — an evening is when people look up.
const FALLBACK_TIME = 21 * 60;

export interface Moment {
  at: Date;
  // The Moon's highest point that day, picked for the user.
  highest: boolean;
}

// The moment a non-live view shows: the picked time if there is one, else
// the Moon's highest point that day, else an evening.
export function momentFor(day: Date, pickedTime: number | null, coords: ObserverCoords | null): Moment {
  const atMinutes = (minutes: number) =>
    new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(minutes / 60), minutes % 60);
  if (pickedTime !== null) return { at: atMinutes(pickedTime), highest: false };
  const transit = coords ? moonTransit(day, coords) : null;
  if (!transit) return { at: atMinutes(FALLBACK_TIME), highest: false };
  const minutes = transit.getHours() * 60 + transit.getMinutes();
  const rounded = Math.min(24 * 60 - TIME_STEP, Math.round(minutes / TIME_STEP) * TIME_STEP);
  return { at: atMinutes(rounded), highest: true };
}

function calendarDaysBetween(a: Date, b: Date): number {
  const dayA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const dayB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((dayB - dayA) / 86_400_000);
}

export interface FullMoonLine {
  text: string;
  time: Date;
}

export interface ReadoutLines {
  above: string[];
  // The coming full moon's name, apart from the rest because it can be
  // pressed for what it means; null while a new moon is next.
  fullMoon: FullMoonLine | null;
  below: string[];
}

export interface MoonReadout {
  phase(state: MoonState): string;
  // The time shown, as the slider announces it.
  time(moment: Moment): string;
  lines(state: MoonState, moment: Moment, location: LocationStatus): ReadoutLines;
}

// The text under the Moon.
export function createMoonReadout(locale: Locale, live: boolean): MoonReadout {
  const { ui } = locale;
  const lang = browserLang(locale);
  const timeFormat = new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" });
  const { timeZone } = timeFormat.resolvedOptions();
  const distanceFormat = new Intl.NumberFormat(lang, { style: "unit", unit: "kilometer", maximumSignificantDigits: 4 });
  const phaseDayFormat = new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short" });

  function phase({ phase, illuminatedPercent }: MoonState): string {
    return `${ui.phaseNames[getPhaseName(phase)]} · ${ui.illuminated(illuminatedPercent)}`;
  }

  // Tonight's full moon stays the news after its exact moment has passed, so
  // the search starts from the day's own midnight.
  function principalPhase(at: Date): PrincipalPhase {
    return nextPrincipalPhase(new Date(at.getFullYear(), at.getMonth(), at.getDate()));
  }

  function fullMoon(at: Date): FullMoonLine | null {
    const { kind, time } = principalPhase(at);
    return kind === "full" ? { text: fullMoonNotes(locale, time, timeZone).join(" · "), time } : null;
  }

  function nextPhase(after: Date): string {
    const next = principalPhase(after);
    const name = next.kind === "full" ? ui.fullMoon : ui.newMoon;
    const days = calendarDaysBetween(after, next.time);
    const time = ui.at(timeFormat.format(next.time));
    if (days === 0) return `${name} ${time}`;
    if (days === 1 && live) return `${name} ${ui.tomorrow} ${time}`;
    return `${name} ${ui.inDays(days)} · ${phaseDayFormat.format(next.time)}`;
  }

  // ↑/↓ rather than "Moonrise"/"Moonset" — same info, far less width, which
  // matters a lot once this is stacked 3 lines deep on a phone.
  function riseAndSet({ moonrise, moonset }: MoonState): string | null {
    if (!moonrise && !moonset) return null;
    const rise = moonrise ? `↑ ${timeFormat.format(moonrise)}` : ui.noRise(live);
    const set = moonset ? `↓ ${timeFormat.format(moonset)}` : ui.noSet(live);
    return `${rise} · ${set}`;
  }

  function position(horizon: NonNullable<MoonState["horizon"]>, moment: Moment): string {
    const highest = moment.highest ? ` · ${ui.highest}` : "";
    const when = live ? ui.now : `${ui.at(timeFormat.format(moment.at))}${highest}`;
    const { altitude, azimuth } = horizon;
    if (altitude <= 0) return ui.belowHorizon(when);
    return ui.aboveHorizon(altitude.toFixed(0), ui.compassPoint(azimuthToCompass(azimuth)), when);
  }

  function locationProblem(status: LocationStatus): string | null {
    if (status === "denied") return locationBlockedMessage(locale);
    if (status === "unavailable") return ui.location.notFound;
    if (status === "unsupported") return ui.location.unsupported;
    return null;
  }

  return {
    phase,
    time(moment) {
      const text = timeFormat.format(moment.at);
      return moment.highest ? ui.timeAtHighest(text) : text;
    },
    // No date line: the nav's date label already shows it. The line naming
    // the time shown goes last, right above the slider that sets it — the
    // slider has no readout of its own.
    lines(state, moment, status) {
      const distance = ui.distance(distanceFormat.format(state.distanceKm));
      const below: (string | null)[] = [];
      if (state.horizon) {
        // Sharing a line keeps the stack short on a phone.
        below.push([riseAndSet(state), distance].filter(Boolean).join(" · "));
        below.push(position(state.horizon, moment));
      } else {
        below.push(distance);
        below.push(locationProblem(status));
        if (!live) below.push(capitalize(ui.at(timeFormat.format(moment.at))));
      }
      return {
        above: [phase(state), nextPhase(moment.at)],
        fullMoon: fullMoon(moment.at),
        below: below.filter((line) => line !== null),
      };
    },
  };
}
