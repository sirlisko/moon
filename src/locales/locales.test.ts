import { expect, test } from "vitest";
import { LOCALES, shortMonthName, weekdayNames } from "./index.js";

test.each(LOCALES)("$code has distinct short month and weekday names", (locale) => {
  const months = [...Array(12).keys()].map((m) => shortMonthName(locale, m));
  expect(new Set(months).size).toBe(12);
  expect(new Set(weekdayNames(locale)).size).toBe(7);
});

test("the week starts on Sunday, like Date.getDay()", () => {
  expect(weekdayNames(LOCALES[0]!)).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
});
