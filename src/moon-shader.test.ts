import { describe, expect, it } from "vitest";
import { lunarScatter } from "./moon-shader.js";

const sunAt = (phaseAngleDeg: number) => {
  const angle = (phaseAngleDeg * Math.PI) / 180;
  return { x: Math.sin(angle), y: 0, z: Math.cos(angle) };
};

describe("lunarScatter", () => {
  it("is strongest around full moon and fades towards new moon", () => {
    expect(lunarScatter(sunAt(0))).toBe(0.5);
    expect(lunarScatter(sunAt(20))).toBe(0.5);
    expect(lunarScatter(sunAt(90))).toBeCloseTo(0.186, 3);
    expect(lunarScatter(sunAt(180))).toBe(0);
  });

  it("never grows as the Moon wanes", () => {
    const byAngle = Array.from({ length: 181 }, (_, angle) => lunarScatter(sunAt(angle)));
    byAngle.slice(1).forEach((value, i) => expect(value).toBeLessThanOrEqual(byAngle[i]! + 1e-9));
  });

  it("goes by where the Moon is seen from, for whoever turns it round", () => {
    const fromTheSide = { x: 1, y: 0, z: 0 };
    expect(lunarScatter(sunAt(0), fromTheSide)).toBeCloseTo(lunarScatter(sunAt(90)));
  });
});
