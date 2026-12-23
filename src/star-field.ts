import * as THREE from "three";

// A near-orthographic camera means a narrow FOV, which means only ~0.3% of
// the sky is in frame at once — a few thousand stars spread over the whole
// sphere left about a dozen on screen, more dust specks than a sky. This many
// keeps roughly the on-screen density the old wide-angle view had.
const STAR_COUNT = 200000;
const STAR_SPHERE_RADIUS = 800;

// Built once and shared by every detail view, like the textures: the
// positions are identical every time (see the seeding below), it costs a
// noticeable moment to generate, and nothing ever mutates it.
//
// Split into a grid of sky patches rather than one giant point cloud, so
// three.js's per-object frustum culling can skip the ~98% of the sky that a
// narrow FOV leaves off screen — otherwise every one of these stars runs
// through the vertex shader on every frame to be clipped, which measurably
// costs frames (2.6× the frame time of the old sparse field, even before a
// weaker GPU is involved). Only the handful of patches actually in view draw.
const STAR_PATCHES_AZIMUTH = 12;
const STAR_PATCHES_POLAR = 8;
let sharedStarPatches: THREE.BufferGeometry[] | null = null;
export function getStarPatches(): THREE.BufferGeometry[] {
  if (sharedStarPatches) return sharedStarPatches;
  // Seeded rather than Math.random(): stepping off "Today" rebuilds the view,
  // and a freshly scrambled sky under an otherwise-unchanged moon is a jump
  // cut all by itself. Same stars every time, so only the moon moves.
  let seed = 0x9e3779b9;
  function random(): number {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const patches: number[][] = Array.from(
    { length: STAR_PATCHES_AZIMUTH * STAR_PATCHES_POLAR },
    () => []
  );
  for (let i = 0; i < STAR_COUNT; i++) {
    // cos(phi) uniform in [-1, 1] keeps the distribution even over the
    // sphere rather than bunching at the poles.
    const cosPhi = 2 * random() - 1;
    const theta = random() * Math.PI * 2;
    const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
    const a = Math.min(STAR_PATCHES_AZIMUTH - 1, Math.floor((theta / (Math.PI * 2)) * STAR_PATCHES_AZIMUTH));
    const pol = Math.min(STAR_PATCHES_POLAR - 1, Math.floor(((cosPhi + 1) / 2) * STAR_PATCHES_POLAR));
    patches[a * STAR_PATCHES_POLAR + pol]!.push(
      STAR_SPHERE_RADIUS * sinPhi * Math.cos(theta),
      STAR_SPHERE_RADIUS * sinPhi * Math.sin(theta),
      STAR_SPHERE_RADIUS * cosPhi
    );
  }
  sharedStarPatches = patches
    .filter((coords) => coords.length > 0)
    .map((coords) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(coords), 3));
      return geometry;
    });
  return sharedStarPatches;
}
