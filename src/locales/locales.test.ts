import { afterEach, describe, expect, test, vi } from "vitest";
import { LOCALES, shortMonthName, weekdayNames } from "./index.js";
import { firstWeekday } from "./week.js";

test.each(LOCALES)("$code has distinct short month and weekday names", (locale) => {
  const months = [...Array(12).keys()].map((m) => shortMonthName(locale, m));
  expect(new Set(months).size).toBe(12);
  expect(new Set(weekdayNames(locale, 0)).size).toBe(7);
});

test("weekday names run from the first day asked for", () => {
  expect(weekdayNames(LOCALES[0]!, 0)).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  expect(weekdayNames(LOCALES[0]!, 1)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
});

describe("firstWeekday", () => {
  afterEach(() => vi.unstubAllGlobals());
  const firstDayFor = (code: string, language: string) => {
    vi.stubGlobal("navigator", { languages: [language], language });
    return firstWeekday(LOCALES.find((l) => l.code === code)!);
  };

  test("follows the visitor's region within the page's language", () => {
    expect(firstDayFor("en", "en-US")).toBe(0);
    expect(firstDayFor("en", "en-GB")).toBe(1);
    expect(firstDayFor("pt", "pt-BR")).toBe(0);
  });

  test("follows the page's language when the browser speaks another", () => {
    expect(firstDayFor("it", "en-US")).toBe(1);
    expect(firstDayFor("de", "en-US")).toBe(1);
  });
});
