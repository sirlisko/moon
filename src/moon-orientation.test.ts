import { Body, Equator, Horizon, Libration, Observer } from "astronomy-engine";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { computeMoonState, computeMoonVisual } from "./astronomy.js";
import { setMoonRotation } from "./moon-orientation.js";

const DEG = 180 / Math.PI;
// Every 5 days and 7 hours of 2027, so the sample drifts through both the
// phases and the time of day.
const SAMPLES = [...Array(69).keys()].map((i) => new Date(Date.UTC(2027, 0, 1, i * 127)));

// The map coordinates of whatever the sphere, as three.js builds and textures
// it, shows in the middle of the disc.
function centreOfDisc(rotation: THREE.Euler): { lon: number; lat: number } {
  const { position, uv } = new THREE.SphereGeometry(1, 360, 180).attributes;
  const vertex = new THREE.Vector3();
  let nearest = 0;
  let depth = -Infinity;
  for (let i = 0; i < position!.count; i++) {
    const { z } = vertex.fromBufferAttribute(position!, i).applyEuler(rotation);
    if (z > depth) [nearest, depth] = [i, z];
  }
  return { lon: uv!.getX(nearest) * 360 - 180, lat: uv!.getY(nearest) * 180 - 90 };
}

describe("setMoonRotation", () => {
  it.each(SAMPLES.filter((_, i) => i % 7 === 0))("centres the point the Earth is over (%s)", (date) => {
    const { libLonRad, libLatRad } = computeMoonVisual(date);
    const centre = centreOfDisc(setMoonRotation(new THREE.Euler(), libLonRad, libLatRad));
    const { elon, elat } = Libration(date);
    expect(Math.abs(centre.lon - elon)).toBeLessThan(1);
    expect(Math.abs(centre.lat - elat)).toBeLessThan(1);
  });
});

describe("the sun on the disc", () => {
  it("lights the fraction of the disc the illumination says", () => {
    for (const date of SAMPLES) {
      const { sun, illuminatedPercent } = computeMoonVisual(date);
      expect(Math.abs((1 + sun.z) * 50 - illuminatedPercent)).toBeLessThan(1);
    }
  });

  // Worked out from where the Sun and Moon stand over the horizon, which
  // shares nothing with how the app gets there.
  it.each([
    ["Rome", { lat: 41.9, lon: 12.5 }],
    ["Sydney", { lat: -33.9, lon: 151.2 }],
    ["Quito", { lat: -0.2, lon: -78.5 }],
  ])("tilts the lit side towards the Sun in the sky over %s", (_, coords) => {
    const observer = new Observer(coords.lat, coords.lon, 0);
    const altAz = (body: Body, date: Date) => {
      const { ra, dec } = Equator(body, date, observer, true, true);
      const { altitude, azimuth } = Horizon(date, observer, ra, dec);
      return { alt: altitude / DEG, az: azimuth / DEG };
    };
    let checked = 0;
    for (const date of SAMPLES) {
      const state = computeMoonState(date, coords);
      if (state.horizon!.altitude < 5 || state.illuminatedPercent < 5 || state.illuminatedPercent > 95) continue;
      const sun = altAz(Body.Sun, date);
      const moon = altAz(Body.Moon, date);
      const expected = Math.atan2(
        Math.cos(sun.alt) * Math.sin(sun.az - moon.az),
        Math.sin(sun.alt) * Math.cos(moon.alt) - Math.cos(sun.alt) * Math.sin(moon.alt) * Math.cos(sun.az - moon.az)
      );
      const drawn = new THREE.Vector3(state.sun.x, state.sun.y, 0).applyAxisAngle(
        new THREE.Vector3(0, 0, 1),
        -state.zenithAngle
      );
      const error = Math.atan2(drawn.x, drawn.y) - expected;
      expect(Math.abs(Math.atan2(Math.sin(error), Math.cos(error))) * DEG).toBeLessThan(3);
      checked++;
    }
    expect(checked).toBeGreaterThan(15);
  });
});
