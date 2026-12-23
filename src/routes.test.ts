import { describe, expect, it } from "vitest";
import { LOCALES } from "./locales/index.js";
import { dayPath, gridPath, parsePath } from "./routes.js";

describe("routes", () => {
  it("round-trips every locale's year and month paths", () => {
    for (const locale of LOCALES) {
      for (const route of [{ year: 2027, month0: null }, { year: 2027, month0: 2 }]) {
        const parsed = parsePath(gridPath(locale, route));
        expect(parsed.locale.code).toBe(locale.code);
        expect(parsed.grid).toEqual(route);
      }
    }
  });

  it("round-trips a day, whose address extends its month's", () => {
    for (const locale of LOCALES) {
      const path = dayPath(locale, { year: 2026, month0: 11, day: 24 });
      expect(path).toBe(`${gridPath(locale, { year: 2026, month0: 11 })}24/`);
      expect(parsePath(path)).toEqual({ locale, grid: { year: 2026, month0: 11 }, day: 24 });
    }
  });

  it("opens the month when it has no such day", () => {
    for (const day of ["30", "0", "x", "1e1"]) {
      expect(parsePath(`/moon-phases/2027/february/${day}/`)).toMatchObject({ grid: { year: 2027, month0: 1 }, day: null });
    }
  });

  it("keeps the query for a day in a year without pages", () => {
    expect(dayPath(LOCALES[0]!, { year: 1987, month0: 4, day: 3 })).toBe("/?view=detail&date=1987-05-03");
  });

  it("tells languages apart even where month names coincide", () => {
    expect(parsePath("/calendario-lunare/2027/marzo/").locale.code).toBe("it");
    expect(parsePath("/fases-de-la-luna/2027/marzo/").locale.code).toBe("es");
    expect(parsePath("/mondkalender/2027/april/").locale.code).toBe("de");
    expect(parsePath("/moon-phases/2027/april/").locale.code).toBe("en");
  });

  it("maps each localized home page to its locale", () => {
    for (const locale of LOCALES) {
      expect(parsePath(locale.homePath)).toEqual({ locale, grid: null, day: null });
    }
  });

  it("falls back to English today for anything else", () => {
    for (const path of ["/", "/nope/", "/moon-phases/20x7/", "/calendario-lunare/2027/january/"]) {
      const parsed = parsePath(path);
      expect(parsed.grid).toBeNull();
    }
    expect(parsePath("/nope/").locale.code).toBe("en");
  });
});
