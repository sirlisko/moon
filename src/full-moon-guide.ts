import { escapeHtml } from "./escape-html.js";
import { fullMoonAt, fullMoonName, type FullMoon } from "./full-moons.js";
import type { Locale } from "./locales/index.js";
import { capitalize } from "./locales/text.js";

// Averaged over every full moon from 1950 to 2100: a little nearer than the
// Moon's own mean distance.
const MEAN_FULL_MOON_KM = 381_100;

export interface GuideEntry {
  title: string;
  text: string;
}

function meaningOf(locale: Locale, name: FullMoon["name"]): string {
  const { about } = locale.fullMoons;
  return typeof name === "number" ? about.byMonth[name]! : about[name];
}

function supermoonSize(locale: Locale, distanceKm: number): string {
  const km = new Intl.NumberFormat(locale.lang, { style: "unit", unit: "kilometer", maximumSignificantDigits: 4 });
  const percent = Math.round((MEAN_FULL_MOON_KM / distanceKm - 1) * 100);
  return locale.fullMoons.about.supermoonSize(km.format(distanceKm), percent);
}

// What the names given by fullMoonNotes mean, for the full moons at `times`.
export function fullMoonGuide(locale: Locale, times: Date[], timeZone: string): GuideEntry[] {
  const { about, supermoon, eclipse } = locale.fullMoons;
  const entries: GuideEntry[] = [];
  let supermoonDefined = false;
  for (const time of times) {
    const moon = fullMoonAt(time, timeZone);
    entries.push({ title: fullMoonName(locale, moon.name), text: meaningOf(locale, moon.name) });
    if (moon.supermoon) {
      const size = supermoonSize(locale, moon.distanceKm);
      // Both full moons of August 2023 were supermoons.
      entries.push({ title: supermoon, text: supermoonDefined ? size : `${about.supermoon} ${size}` });
      supermoonDefined = true;
    }
    if (moon.eclipse) entries.push({ title: eclipse[moon.eclipse], text: about.eclipse[moon.eclipse] });
  }
  return entries;
}

// A string for the same reason as the dates it goes with (see dates-content.ts).
export function renderFullMoonGuide(locale: Locale, times: Date[], timeZone: string): string {
  const entries = fullMoonGuide(locale, times, timeZone)
    .map(({ title, text }) => `<h3>${escapeHtml(capitalize(title))}</h3><p>${escapeHtml(text)}</p>`)
    .join("");
  // The blue moon's name has a story of its own.
  const named = times.some((time) => fullMoonAt(time, timeZone).name !== "blue");
  const origin = named ? `<p class="full-moon-origin">${escapeHtml(locale.fullMoons.about.origin)}</p>` : "";
  return entries && `<div class="full-moon-guide">${entries}${origin}</div>`;
}
