import { describe, expect, it, test } from "vitest";
import { fullMoonGuide, renderFullMoonGuide } from "./full-moon-guide.js";
import { LOCALES } from "./locales/index.js";
import { en } from "./locales/en.js";
import { phaseEvents } from "./phase-dates.js";

const fullMoonsOf = (year: number, month0: number) =>
  phaseEvents(year, month0, "UTC")
    .filter((e) => e.quarter === 2)
    .map((e) => e.time);
const guideOf = (year: number, month0: number) => fullMoonGuide(en, fullMoonsOf(year, month0), "UTC");
const { about } = en.fullMoons;

describe("fullMoonGuide", () => {
  it("explains the name, then the supermoon with that night's own figures", () => {
    const [name, supermoon, ...rest] = guideOf(2026, 11);
    expect(name).toEqual({ title: "Cold Moon", text: about.byMonth[11] });
    expect(supermoon!.title).toBe("supermoon");
    expect(supermoon!.text).toBe(`${about.supermoon} ${about.supermoonSize("356,700 km", 7)}`);
    expect(rest).toEqual([]);
  });

  it("explains an eclipse", () => {
    expect(guideOf(2026, 2)).toEqual([
      { title: "Worm Moon", text: about.byMonth[2] },
      { title: "total lunar eclipse", text: about.eclipse.total },
    ]);
  });

  it("defines a supermoon once when a month has two", () => {
    const guide = guideOf(2023, 7);
    expect(guide.map((e) => e.title)).toEqual(["Sturgeon Moon", "supermoon", "Blue Moon", "supermoon"]);
    expect(guide[1]!.text).toContain(about.supermoon);
    expect(guide[3]!.text).not.toContain(about.supermoon);
  });
});

describe("renderFullMoonGuide", () => {
  it("says where the names come from, except for a blue moon alone", () => {
    const [flower, blue] = fullMoonsOf(2026, 4);
    expect(renderFullMoonGuide(en, [flower!], "UTC")).toContain(about.origin);
    expect(renderFullMoonGuide(en, [blue!], "UTC")).not.toContain(about.origin);
    expect(renderFullMoonGuide(en, [flower!, blue!], "UTC").split(about.origin)).toHaveLength(2);
  });

  it("is empty for a month without a full moon", () => {
    expect(fullMoonsOf(2018, 1)).toEqual([]);
    expect(renderFullMoonGuide(en, [], "UTC")).toBe("");
  });
});

test.each(LOCALES)("$code explains each of its full moon names", ({ fullMoons }) => {
  expect(fullMoons.about.byMonth).toHaveLength(fullMoons.byMonth.length);
  expect(new Set(fullMoons.about.byMonth).size).toBe(12);
});
