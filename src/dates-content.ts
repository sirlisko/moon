import { escapeHtml } from "./escape-html.js";
import { renderFullMoonGuide } from "./full-moon-guide.js";
import { fullMoonNotes } from "./full-moons.js";
import { capitalize } from "./locales/text.js";
import { gridPageCopy, monthName, type Locale } from "./locales/index.js";
import { phaseEvents, zonedDate, type PhaseEvent } from "./phase-dates.js";
import { calendarFilePath, dayPath, gridPath, hasPage, type GridRoute } from "./routes.js";

// Built as a string rather than DOM nodes because the build writes the same
// markup into every prerendered page that the app renders at runtime.

function link(locale: Locale, route: GridRoute, label: string, rel = ""): string {
  if (!hasPage(route.year)) return "";
  const month = route.month0 === null ? "" : ` data-month="${route.month0}"`;
  const relAttr = rel ? ` rel="${rel}"` : "";
  return `<a href="${gridPath(locale, route)}" data-year="${route.year}"${month}${relAttr}>${escapeHtml(label)}</a>`;
}

function phaseTimeFormatter(locale: Locale, timeZone: string): (date: Date) => string {
  const day = new Intl.DateTimeFormat(locale.lang, { weekday: "short", day: "numeric", month: "long", timeZone });
  const clock = new Intl.DateTimeFormat(locale.lang, { hour: "numeric", minute: "2-digit", timeZone });
  return (date) => {
    const dayText = day
      .formatToParts(date)
      .map((p) => (p.type === "day" && p.value === "1" && locale.firstDay ? locale.firstDay : p.value))
      .join("");
    return locale.phaseTime(dayText, clock.format(date));
  };
}

function isoDate(date: Date, timeZone: string): string {
  const { year, month0, day } = zonedDate(date, timeZone);
  return [year, month0 + 1, day].map((n) => String(n).padStart(2, "0")).join("-");
}

// The links to days are nofollow because every one of them is the home page
// to a crawler, and there are thousands.
function phaseList(locale: Locale, events: PhaseEvent[], timeZone: string): string {
  const format = phaseTimeFormatter(locale, timeZone);
  const items = events.map((e) => {
    const notes = e.quarter === 2 ? fullMoonNotes(locale, e.time, timeZone).join(" · ") : "";
    const day = isoDate(e.time, timeZone);
    return (
      `<li class="phase-${e.quarter}"><a href="${escapeHtml(dayPath(locale, day))}" data-day="${day}" rel="nofollow">` +
      `<span class="phase-name">${escapeHtml(locale.quarterNames[e.quarter])}</span>` +
      `<time datetime="${e.time.toISOString()}">${escapeHtml(format(e.time))}</time>` +
      (notes && `<span class="phase-notes">${escapeHtml(notes)}</span>`) +
      `</a></li>`
    );
  });
  return `<ul class="phase-list">${items.join("")}</ul>`;
}

// Only under a single month: a whole year would explain a dozen in a row.
function monthPhases(locale: Locale, year: number, month0: number, timeZone: string): string {
  const events = phaseEvents(year, month0, timeZone);
  const fullMoons = events.filter((e) => e.quarter === 2).map((e) => e.time);
  return phaseList(locale, events, timeZone) + renderFullMoonGuide(locale, fullMoons, timeZone);
}

function label(locale: Locale, route: GridRoute): string {
  return route.month0 === null
    ? String(route.year)
    : locale.monthYear(capitalize(monthName(locale, route.month0)), route.year);
}

function siblingLinks(locale: Locale, route: GridRoute): string {
  const { year, month0 } = route;
  const prev: GridRoute =
    month0 === null ? { year: year - 1, month0 } : month0 === 0 ? { year: year - 1, month0: 11 } : { year, month0: month0 - 1 };
  const next: GridRoute =
    month0 === null ? { year: year + 1, month0 } : month0 === 11 ? { year: year + 1, month0: 0 } : { year, month0: month0 + 1 };
  const parts = [
    link(locale, prev, `‹ ${label(locale, prev)}`, "prev"),
    month0 === null ? "" : link(locale, { year, month0: null }, String(year)),
    link(locale, next, `${label(locale, next)} ›`, "next"),
  ];
  return `<nav class="dates-links">${parts.filter(Boolean).join("")}</nav>`;
}

function monthSection(locale: Locale, year: number, month0: number, timeZone: string): string {
  const route = { year, month0 };
  const heading = link(locale, route, label(locale, route)) || escapeHtml(label(locale, route));
  return `<h3>${heading}</h3>${phaseList(locale, phaseEvents(year, month0, timeZone), timeZone)}`;
}

// No `download` attribute: with one, iOS saves the file instead of offering to
// add the events, and other browsers download it either way.
function calendarFileLink(locale: Locale, year: number): string {
  if (!hasPage(year)) return "";
  const label = escapeHtml(locale.calendarFile(year));
  return `<p class="calendar-file"><a href="${calendarFilePath(locale, year)}" data-calendar-file="${year}">${label}</a></p>`;
}

function cityOf(timeZone: string): string {
  return timeZone.split("/").pop()!.replace(/_/g, " ");
}

// The build renders in the locale's zone; the app passes the visitor's, so a
// reader in Mexico City isn't left converting from Madrid time.
export function renderDatesContent(locale: Locale, route: GridRoute, timeZone = locale.timeZone): string {
  const copy = gridPageCopy(locale, route.year, route.month0);
  const note = timeZone === locale.timeZone ? locale.timeZoneNote : locale.localTimeNote(cityOf(timeZone));
  const body =
    route.month0 === null
      ? [...Array(12).keys()].map((m) => monthSection(locale, route.year, m, timeZone)).join("")
      : monthPhases(locale, route.year, route.month0, timeZone);
  return (
    `<h2 id="dates-title">${escapeHtml(copy.heading)}</h2>` +
    body +
    `<p class="dates-note">${escapeHtml(note)}</p>` +
    calendarFileLink(locale, route.year) +
    siblingLinks(locale, route)
  );
}
