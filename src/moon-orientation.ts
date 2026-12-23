import * as THREE from "three";

// The rotation that brings the texture's 0° meridian to face the viewer:
// SphereGeometry puts the middle of the map on +x, a quarter turn from +z.
const PRIME_MERIDIAN_Y = Math.PI * 1.5;

// Turns the sphere so the given point — the one the Earth is directly over,
// which is what libration measures — sits in the middle of the disc, with the
// Moon's north pole up. Eastern longitudes come to the middle by turning the
// surface west, hence the minus.
export function setMoonRotation(target: THREE.Euler, libLonRad: number, libLatRad: number): THREE.Euler {
  return target.set(libLatRad, PRIME_MERIDIAN_Y - libLonRad, 0);
}
