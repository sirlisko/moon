import { fullMoonNotes } from "../../src/full-moons.js";
import type { Locale } from "../../src/locales/index.js";
import { phaseEvents, zonedYearMonth, type PhaseEvent } from "../../src/phase-dates.js";
import { gridPath } from "../../src/routes.js";
import { ORIGIN } from "./html.js";

const MAX_LINE_BYTES = 75;

function escapeText(text: string): string {
  return text.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
}

function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d+/g, "");
}

// RFC 5545 caps lines at 75 bytes, not characters; a longer one continues on
// the next after a space.
function fold(line: string): string {
  let folded = "";
  let bytes = 0;
  for (const char of line) {
    const size = Buffer.byteLength(char);
    if (bytes + size > MAX_LINE_BYTES) {
      folded += "\r\n ";
      bytes = 1;
    }
    folded += char;
    bytes += size;
  }
  return folded;
}

function event(locale: Locale, { quarter, time }: PhaseEvent): string[] {
  const notes = quarter === 2 ? fullMoonNotes(locale, time, locale.timeZone) : [];
  const stamp = utcStamp(time);
  return [
    "BEGIN:VEVENT",
    `UID:${stamp.slice(0, 8)}-${quarter}@moon.sirlisko.com`,
    `DTSTAMP:${stamp}`,
    // A moment rather than a day: in UTC, so every calendar app shows it at
    // its owner's own local time, and with no end it takes up no room.
    `DTSTART:${stamp}`,
    `SUMMARY:${escapeText([locale.quarterNames[quarter], ...notes].join(" · "))}`,
    `URL:${ORIGIN}${gridPath(locale, zonedYearMonth(time, locale.timeZone))}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

export function renderCalendarFile(locale: Locale, year: number): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//sirlisko//Moon//EN",
    `X-WR-CALNAME:${escapeText(locale.year(year).heading)}`,
    ...phaseEvents(year, null, locale.timeZone).flatMap((e) => event(locale, e)),
    "END:VCALENDAR",
  ];
  return lines.map((line) => `${fold(line)}\r\n`).join("");
}
