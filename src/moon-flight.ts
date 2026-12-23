import * as THREE from "three";
import {
  CAMERA_DEFAULT_DISTANCE,
  CAMERA_MOVED_EPSILON,
  DEFAULT_CAMERA_POSITION,
  MOON_RADIUS,
  MOON_RAISE,
} from "./detail-camera.js";
import { easeInOutCubic, easeOutCubic } from "./easing.js";
import type { MoonOrigin } from "./types.js";

// The flight from the calendar cell the user clicked into the detail view's
// own framing. The grid hands over the cell's on-screen circle (MoonOrigin)
// and the moon starts there, so the two views read as one continuous object
// instead of a cut; the fades bring in everything the grid had no
// counterpart for (HUD, back button).
const TRANSITION_MS = 520;

interface Pose {
  x: number;
  y: number;
  scale: number;
}

export interface MoonFlightOptions {
  // The grid cell the view was opened from, if any: the moon flies out of
  // that circle on mount and back into it on "back".
  from: MoonOrigin | null;
  moon: THREE.Object3D;
  camera: THREE.PerspectiveCamera;
  // How far in place the moon is, for what fades along with it.
  onProgress: (arrived: number) => void;
  onArrived: () => void;
  onReturned: () => void;
}

export interface MoonFlight {
  readonly active: boolean;
  // How far into the view's own framing the moon is: 0 = sitting on the grid
  // cell, 1 = fully in place — which is also what this returns whenever
  // there's no flight to run, so callers need no special case.
  advance(): number;
  // Reverse of the arrival. Returns false when there's no way to fly back,
  // which leaves "back" an immediate cut.
  startReturn(): boolean;
  // Lands any flight in progress and forgets the cell: once the nav arrows
  // have stepped to another day, the moon on screen is no longer the one that
  // flew out of that circle, and the day it *is* now sits in some other cell
  // whose position isn't known here.
  abandon(): void;
  resize(width: number, height: number): void;
}

export function createMoonFlight({
  from,
  moon,
  camera,
  onProgress,
  onArrived,
  onReturned,
}: MoonFlightOptions): MoonFlight {
  let cell = from;
  // `primed` marks that the start pose has actually been presented once:
  // timing only begins on the frame after that (see advance).
  let flight: { dir: "in" | "out"; start: number | null; primed: boolean } | null = cell
    ? { dir: "in", start: null, primed: false }
    : null;
  let viewWidth = 0;
  let viewHeight = 0;
  // Viewport the cell circle was measured in. A later resize relaid the grid
  // we'd fly back to, so the stored circle no longer points at that cell —
  // the return flight is dropped rather than aimed at the wrong day.
  let cellViewWidth = 0;
  let cellViewHeight = 0;

  // The world-space offset and scale that make the moon project onto exactly
  // the screen circle `origin` describes. Solved on the z = 0 plane the moon
  // already sits on, so the flight is a pure slide-and-grow within that
  // plane — no depth change, hence no lighting or perspective surprises.
  function startPose(origin: MoonOrigin): Pose | null {
    if (!viewWidth || !viewHeight) return null;
    const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAMERA_DEFAULT_DISTANCE;
    const halfWidth = halfHeight * camera.aspect;
    return {
      x: ((origin.x / viewWidth) * 2 - 1) * halfWidth,
      y: -((origin.y / viewHeight + MOON_RAISE) * 2 - 1) * halfHeight,
      scale: ((origin.radius / (viewHeight / 2)) * halfHeight) / MOON_RADIUS,
    };
  }

  function applyPose(pose: Pose, arrived: number) {
    moon.position.set(pose.x * (1 - arrived), pose.y * (1 - arrived), 0);
    moon.scale.setScalar(1 + (pose.scale - 1) * (1 - arrived));
    onProgress(arrived);
  }

  function land() {
    flight = null;
    moon.position.set(0, 0, 0);
    moon.scale.setScalar(1);
    onArrived();
  }

  // Deferred a task: this runs inside the animation loop's update(), and
  // onReturned() disposes the very view it belongs to — let the frame it's in
  // finish rendering the handover pose first.
  function handOver() {
    flight = null;
    queueMicrotask(onReturned);
  }

  return {
    get active() {
      return flight !== null;
    },

    // A flight starts on its first frame rather than when armed, because the
    // pose depends on the camera aspect/fov that resize() settles after mount.
    advance() {
      if (!flight || !cell) return 1;
      const { dir } = flight;
      const pose = startPose(cell);
      if (!pose) {
        // No laid-out viewport to solve against — never the case in practice,
        // since main.js resizes straight after mount. Treat the flight as
        // already over rather than parking the moon off-frame, or, on the way
        // out, swallowing the back press entirely.
        land();
        if (dir === "out") handOver();
        return 1;
      }
      if (!flight.primed) {
        // Present the start pose and begin timing on the *next* frame.
        // Mounting the view costs the first render a shader compile and a
        // texture upload — a couple of hundred milliseconds — and counting
        // that as elapsed animation time made the moon skip ~85% of the way in
        // its first visible step instead of flying there.
        flight.primed = true;
        const start = dir === "in" ? 0 : 1;
        applyPose(pose, start);
        return start;
      }
      flight.start ??= performance.now();
      const t = Math.min(1, (performance.now() - flight.start) / TRANSITION_MS);
      // Arriving eases out: it answers a click, so it starts at full tilt and
      // settles into place. Leaving eases in *and* out — the moon is at rest
      // on screen when "back" is pressed, and an ease-out there let it leap
      // away at maximum speed in the first frame, which read as a jolt.
      const arrived = dir === "in" ? easeOutCubic(t) : 1 - easeInOutCubic(t);
      applyPose(pose, arrived);
      if (t >= 1) {
        if (dir === "in") land();
        else handOver();
      }
      return arrived;
    },

    // Shrinks back onto the cell, then lets onReturned() mount the grid, where
    // that same cell is drawn exactly where the moon stopped (main.js restores
    // the grid's pan for that reason). Refused when there's no cell to return
    // to, a flight is already running, the viewport has been resized since
    // (the grid will have relaid out), or the user has orbited/zoomed, which
    // the pose math has no way to fly back from.
    startReturn() {
      if (!cell || flight) return false;
      if (viewWidth !== cellViewWidth || viewHeight !== cellViewHeight) return false;
      if (camera.position.distanceTo(DEFAULT_CAMERA_POSITION) > CAMERA_MOVED_EPSILON) return false;
      flight = { dir: "out", start: null, primed: false };
      return true;
    },

    abandon() {
      if (flight) land();
      cell = null;
    },

    resize(width, height) {
      viewWidth = width;
      viewHeight = height;
      // First layout after mount — the viewport the incoming cell circle was
      // measured in (main.js resizes straight after mount).
      if (!cellViewWidth) {
        cellViewWidth = width;
        cellViewHeight = height;
      }
    },
  };
}
