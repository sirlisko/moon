import { describe, expect, test } from "vitest";
import { LOCALES } from "../../src/locales/index.js";
import { it as italian } from "../../src/locales/it.js";
import { phaseEvents } from "../../src/phase-dates.js";
import { renderCalendarFile } from "./calendar-file.js";

const unfold = (file: string) => file.replace(/\r\n /g, "").split("\r\n");

describe("renderCalendarFile", () => {
  test("has every phase of the year, each with its own id", () => {
    const lines = unfold(renderCalendarFile(italian, 2026));
    const ids = lines.filter((l) => l.startsWith("UID:"));
    expect(ids).toHaveLength(phaseEvents(2026, null, italian.timeZone).length);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("gives the exact moment in UTC, and what is special about it", () => {
    const lines = unfold(renderCalendarFile(italian, 2026));
    const at = lines.indexOf("SUMMARY:Luna piena · Luna Fredda · superluna");
    expect(lines[at - 1]).toMatch(/^DTSTART:20261224T0128\d\dZ$/);
    expect(lines[at + 1]).toBe("URL:https://moon.sirlisko.com/calendario-lunare/2026/dicembre/");
  });

  test.each(LOCALES)("keeps $code lines within the format's 75 bytes", (locale) => {
    for (const line of renderCalendarFile(locale, 2028).split("\r\n")) {
      expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    }
  });
});
