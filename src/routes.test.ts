import { describe, expect, it } from "vitest";
import { LOCALES } from "./locales/index.js";
import { gridPath, parsePath } from "./routes.js";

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

  it("tells languages apart even where month names coincide", () => {
    expect(parsePath("/calendario-lunare/2027/marzo/").locale.code).toBe("it");
    expect(parsePath("/fases-de-la-luna/2027/marzo/").locale.code).toBe("es");
    expect(parsePath("/mondkalender/2027/april/").locale.code).toBe("de");
    expect(parsePath("/moon-phases/2027/april/").locale.code).toBe("en");
  });

  it("maps each localized home page to its locale", () => {
    for (const locale of LOCALES) {
      expect(parsePath(locale.homePath)).toEqual({ locale, grid: null });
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
