import { capitalize } from "./locales/text.js";
import { gridPageCopy, monthName, type Locale } from "./locales/index.js";
import { phaseEvents, type PhaseEvent } from "./phase-dates.js";
import { gridPath, hasPage, type GridRoute } from "./routes.js";

// Built as a string rather than DOM nodes because the build writes the same
// markup into every prerendered page that the app renders at runtime.

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function link(locale: Locale, route: GridRoute, label: string, rel = ""): string {
  if (!hasPage(route.year)) return "";
  const month = route.month0 === null ? "" : ` data-month="${route.month0}"`;
  const relAttr = rel ? ` rel="${rel}"` : "";
  return `<a href="${gridPath(locale, route)}" data-year="${route.year}"${month}${relAttr}>${escapeHtml(label)}</a>`;
}

function phaseTimeFormatter(locale: Locale): (date: Date) => string {
  const day = new Intl.DateTimeFormat(locale.lang, {
    weekday: "short",
    day: "numeric",
    month: "long",
    timeZone: locale.timeZone,
  });
  const clock = new Intl.DateTimeFormat(locale.lang, { hour: "numeric", minute: "2-digit", timeZone: locale.timeZone });
  return (date) => {
    const dayText = day
      .formatToParts(date)
      .map((p) => (p.type === "day" && p.value === "1" && locale.firstDay ? locale.firstDay : p.value))
      .join("");
    return locale.phaseTime(dayText, clock.format(date));
  };
}

function phaseList(locale: Locale, events: PhaseEvent[]): string {
  const format = phaseTimeFormatter(locale);
  const items = events.map(
    (e) =>
      `<li class="phase-${e.quarter}"><span class="phase-name">${escapeHtml(locale.quarterNames[e.quarter])}</span>` +
      `<time datetime="${e.time.toISOString()}">${escapeHtml(format(e.time))}</time></li>`
  );
  return `<ul class="phase-list">${items.join("")}</ul>`;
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

function monthSection(locale: Locale, year: number, month0: number): string {
  const route = { year, month0 };
  const heading = link(locale, route, label(locale, route)) || escapeHtml(label(locale, route));
  return `<h3>${heading}</h3>${phaseList(locale, phaseEvents(year, month0, locale.timeZone))}`;
}

export function renderDatesContent(locale: Locale, route: GridRoute): string {
  const copy = gridPageCopy(locale, route.year, route.month0);
  const body =
    route.month0 === null
      ? [...Array(12).keys()].map((m) => monthSection(locale, route.year, m)).join("")
      : phaseList(locale, phaseEvents(route.year, route.month0, locale.timeZone));
  return (
    `<h2 id="dates-title">${escapeHtml(copy.heading)}</h2>` +
    `<p class="dates-intro">${escapeHtml(copy.intro)}</p>` +
    body +
    `<p class="dates-note">${escapeHtml(locale.timeZoneNote)}</p>` +
    siblingLinks(locale, route)
  );
}
