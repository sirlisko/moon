import * as THREE from "three";

export const MOON_RADIUS = 2;
// The real Moon is ~110 of its own radii away, so what we see from Earth is
// all but an orthographic projection: a full hemisphere, with the thin
// crescents sitting right on the limb. A camera parked a couple of radii out
// (this was 2.5) sees a noticeably *smaller* cap than that — only where
// n·z > radius/distance — and a waning crescent a few percent illuminated
// falls entirely outside it, which rendered days like 2026-09-09 pure black
// while the (orthographic) calendar cell for the same day correctly showed a
// sliver. 25 radii is near-orthographic enough to keep crescents down to a
// fraction of a percent, without the depth-precision of a truly vast scene.
export const CAMERA_DEFAULT_DISTANCE = MOON_RADIUS * 25;
export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(0, 0, CAMERA_DEFAULT_DISTANCE);
// Fraction of the viewport half-height the Moon's silhouette covers at that
// distance — the framing the old 75° FOV at 5 units gave, kept as the thing
// that's actually meant to stay fixed now that the distance has changed.
const MOON_FILL = 0.52;
export const DEFAULT_FOV = THREE.MathUtils.radToDeg(
  2 * Math.atan(MOON_RADIUS / (MOON_FILL * CAMERA_DEFAULT_DISTANCE))
);
// How far above the middle of the screen the Moon sits, as a fraction of its
// height: the readout below takes more room than the nav above.
export const MOON_RAISE = 0.06;
// Zoom range, as multiples of the default distance: the same 2× in / 4× out
// as before. Nothing can reach the surface from here, but the clamp still
// keeps zoom from overshooting into "Moon fills everything" / "Moon is a
// dot in the dark".
export const MIN_ZOOM_DISTANCE = CAMERA_DEFAULT_DISTANCE / 2;
export const MAX_ZOOM_DISTANCE = CAMERA_DEFAULT_DISTANCE * 4;
// What counts as "the user has moved the camera" — for the Reset view button
// and for refusing a return flight. Relative, since the distances are.
export const CAMERA_MOVED_EPSILON = CAMERA_DEFAULT_DISTANCE * 0.002;
// How much bigger the Moon's angular size is allowed to get relative to the
// (shrunk, on a narrow screen) horizontal field of view before we widen the
// FOV to compensate — 1.0 would mean "touching the edges exactly."
const FOV_FIT_MARGIN = 1.15;

// A fixed vertical FOV (three.js's `fov` is always vertical) looks fine on
// a landscape/desktop screen, but on a tall narrow phone the *horizontal*
// FOV it implies shrinks enough to crop the Moon at the sides — even at
// the default, non-zoomed camera distance. Widen the FOV just enough to
// keep the Moon fully in frame at that default distance; zooming itself is
// unaffected since it changes camera distance, not FOV.
export function computeFov(aspect: number): number {
  if (aspect >= 1) return DEFAULT_FOV;
  const halfVFovRad = THREE.MathUtils.degToRad(DEFAULT_FOV / 2);
  const currentHalfHFovRad = Math.atan(Math.tan(halfVFovRad) * aspect);
  const moonHalfAngleRad = Math.asin(MOON_RADIUS / CAMERA_DEFAULT_DISTANCE) * FOV_FIT_MARGIN;
  if (currentHalfHFovRad >= moonHalfAngleRad) return DEFAULT_FOV;
  const neededHalfVFovRad = Math.atan(Math.tan(moonHalfAngleRad) / aspect);
  return THREE.MathUtils.radToDeg(neededHalfVFovRad) * 2;
}
