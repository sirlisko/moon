import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { computeMoonState, computeMoonVisual, localNoon } from "./astronomy.js";
import type { MoonState, MoonVisual } from "./astronomy.js";
import {
  CAMERA_MOVED_EPSILON,
  DEFAULT_CAMERA_POSITION,
  DEFAULT_FOV,
  DISPLACEMENT_SCALE,
  MAX_ZOOM_DISTANCE,
  MIN_ZOOM_DISTANCE,
  MOON_RADIUS,
  computeFov,
} from "./detail-camera.js";
import { blendCycle, easeInOutCubic } from "./easing.js";
import { browserLang } from "./locales/browser-lang.js";
import type { Locale } from "./locales/index.js";
import { createMoonFlight } from "./moon-flight.js";
import { createMoonHud, type MoonHud } from "./moon-hud.js";
import { createMoonReadout, momentFor } from "./moon-readout.js";
import { sunDirFromPhase, earthshineFromPhase, earthshineColor, SUN_INTENSITY } from "./moon-shader.js";
import type { OrientationState } from "./orientation.js";
import { getStarPatches } from "./star-field.js";
import { getColorMap, getDisplacementMap } from "./textures.js";
import type { LocationState, MoonOrigin, ViewInstance } from "./types.js";

const BASE_ROTATION_Y = Math.PI * 1.54;
const BASE_ROTATION_X = Math.PI * 0.02;
const REFRESH_INTERVAL_MS = 30000;
// Stepping a day with the nav arrows keeps this view mounted and eases the
// sky from one day to the next (the terminator sweeps across, the tilt
// follows) rather than cutting — see setDate below.
const STEP_MS = 450;

// The parallactic angle rolls the Moon's whole appearance about the line of
// sight — the terminator turns with the surface — so it can't be a
// `moon.rotation.z`: three.js composes an XYZ Euler as Rx·Ry·Rz, which
// applies the z term in the *moon's* frame, and under BASE_ROTATION_Y (~277°)
// that axis lands within a couple of degrees of world -x. Setting rotation.z
// therefore pitched the sphere about the horizontal screen axis, spinning the
// surface north/south under a terminator that stayed put — 41° of it for a
// mid-latitude observer. The roll is applied in world space instead, to the
// moon's orientation and to the sun direction alike.
const VIEW_AXIS = new THREE.Vector3(0, 0, 1);

export interface MoonDetailViewOptions {
  locale: Locale;
  date: Date | null;
  // Minutes after local midnight to show `date` at, as picked on the time
  // slider; null picks for the user (see momentFor). Ignored when live.
  time?: number | null;
  onTimeChange?: (time: number) => void;
  location: LocationState;
  live: boolean;
  onBack: (() => void) | null;
  // Where this moon already is on screen (a grid cell the user just picked);
  // when set, the view flies it from there into place on mount. Absent for
  // any other route in (nav, URL restore, date picker), which just cut.
  from?: MoonOrigin | null;
  // Names where onBack actually goes (worded by main.js); unused without it.
  backLabel?: string;
  onRequestLocation?: () => void;
  // Live-only, like the compass it feeds (see MoonHudOptions).
  orientation?: OrientationState;
  onRequestOrientation?: () => void;
  onStopOrientation?: () => void;
  announce?: (text: string) => void;
  // Where the HUD can sit around the nav (see MoonHudOptions).
  getTopInset?: () => number;
  getIconRow?: () => DOMRect | null;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function createMoonMesh(): THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhongMaterial> {
  return new THREE.Mesh(
    new THREE.SphereGeometry(MOON_RADIUS, 60, 60),
    new THREE.MeshPhongMaterial({
      color: 0xffffff,
      map: getColorMap(),
      displacementMap: getDisplacementMap(),
      displacementScale: DISPLACEMENT_SCALE,
      bumpMap: getDisplacementMap(),
      bumpScale: 0.04,
      reflectivity: 0,
      shininess: 0,
    })
  );
}

// The single "moon as seen from here" 3D view. `live: true` (the "Today" nav
// entry) recomputes from the real clock every 30s; otherwise it's a static
// snapshot of `date` at a time of day the user can scrub, reached by
// clicking a calendar cell.
//
// `location` is a shared mutable ref ({ coords, status }) owned by main.js.
// Geolocation is never requested automatically; `onRequestLocation` (from
// main.js) is only called when the user clicks the "Use my location" button,
// and views read location.coords/status fresh on every refresh() call, so
// a later grant still takes effect via refreshLocation().
export function createMoonDetailView({
  locale,
  date,
  time = null,
  onTimeChange,
  location,
  live,
  onBack,
  from = null,
  backLabel = "",
  onRequestLocation,
  orientation,
  onRequestOrientation,
  onStopOrientation,
  announce,
  getTopInset,
  getIconRow,
}: MoonDetailViewOptions): ViewInstance {
  const readout = createMoonReadout(locale, live);
  const dateFormat = new Intl.DateTimeFormat(browserLang(locale), { year: "numeric", month: "long", day: "numeric" });

  const scene = new THREE.Scene();
  // Far plane clears the star sphere (radius 800) even at maximum zoom-out;
  // near plane is well inside the closest the camera can get.
  const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, 1, 1, 3000);
  camera.position.copy(DEFAULT_CAMERA_POSITION);

  const moon = createMoonMesh();
  scene.add(moon);

  // transparent purely so the star field can fade in behind the arriving
  // moon — the grid it came from has no stars of its own.
  const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.7,
    sizeAttenuation: true,
    transparent: true,
  });
  for (const patch of getStarPatches()) scene.add(new THREE.Points(patch, starsMaterial));

  const sunLight = new THREE.DirectionalLight(0xffffff, SUN_INTENSITY);
  scene.add(sunLight);

  // Earthshine, replacing what was a dim HemisphereLight: light from the
  // Earth, which from the Moon sits in the viewer's own direction — fixed at
  // +z rather than following the orbiting camera, since that's where Earth
  // is in this scene. Its intensity tracks the phase (earthshineFromPhase,
  // set per frame in update()), and the grid's cell shader applies the same
  // term, so the night side of a given day matches in both views.
  const earthLight = new THREE.DirectionalLight(earthshineColor(), 0);
  earthLight.position.set(0, 0, 100);
  scene.add(earthLight);

  let controls: OrbitControls | null = null;
  let hud: MoonHud | null = null;
  let moonState: MoonState | null = null;
  let intervalId: ReturnType<typeof setInterval> | null = null;
  let pickedTime = time;
  // Whether anything drawn has changed since update() last reported, beyond
  // what update() can see running itself (a flight, a step, the camera).
  let dirty = true;
  // Where the day currently on screen is coming *from* while a nav-arrow
  // step eases across; null whenever the sky is simply the state it says.
  let stepFrom: MoonState | null = null;
  let stepStart = 0;
  // Rebuilt every frame in update(); kept here so the loop allocates nothing.
  const roll = new THREE.Quaternion();
  const moonEuler = new THREE.Euler();

  const cell = from && !prefersReducedMotion() ? from : null;
  // The day as its grid cell drew it — at noon, while this view may be showing
  // it at night — so the flight can ease from one to the other.
  let cellVisual: MoonVisual | null =
    cell && date ? computeMoonVisual(localNoon(date.getFullYear(), date.getMonth(), date.getDate())) : null;

  function setFade(opacity: number | null) {
    starsMaterial.opacity = opacity ?? 1;
    hud?.setOpacity(opacity);
  }

  const flight = createMoonFlight({
    from: cell,
    moon,
    camera,
    onProgress: setFade,
    onArrived: () => {
      setFade(null);
      // Held off until now: a flight moves the moon, not the camera, so an
      // orbit mid-flight would fight it.
      if (controls) controls.enabled = true;
    },
    onReturned: () => onBack?.(),
  });

  function goBack() {
    if (flight.startReturn()) controls!.enabled = false;
    // The flight calls onBack itself once the moon is back on its cell; a
    // refusal means go straight back.
    else onBack?.();
  }

  // Nothing to recompute while the tab is hidden; the catch-up refresh on
  // the way back keeps the Moon from sitting at a stale time until the tick.
  function startTicking() {
    if (intervalId === null) intervalId = setInterval(refresh, REFRESH_INTERVAL_MS);
  }
  function stopTicking() {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }
  function handleVisibilityChange() {
    if (document.hidden) {
      stopTicking();
    } else {
      refresh();
      startTicking();
    }
  }

  function refresh({ announceDate = true }: { announceDate?: boolean } = {}) {
    const moment = live ? { at: new Date(), highest: false } : momentFor(date!, pickedTime, location.coords);
    moonState = computeMoonState(moment.at, location.coords);
    dirty = true;
    hud?.setTime(moment.at, readout.time(moment));
    hud?.setLines(readout.lines(moonState, moment, location.status));
    hud?.setLocation(location.status, moonState.horizon !== null);
    // Live re-refreshes every 30s — only announce on an actual date change
    // (static views) or a fresh location grant, not every routine tick.
    if (!live && announceDate) announce?.(`${dateFormat.format(date!)}. ${readout.phase(moonState)}.`);
  }

  function createControls(canvas: HTMLCanvasElement): OrbitControls {
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.25;
    orbit.minDistance = MIN_ZOOM_DISTANCE;
    orbit.maxDistance = MAX_ZOOM_DISTANCE;
    // Not update()'s return value: pointer handlers apply a drag inside
    // their own update() call, so the per-frame one can report no change.
    orbit.addEventListener("change", () => {
      dirty = true;
    });
    return orbit;
  }

  // Lights and turns the moon for this frame, somewhere between where it is
  // easing from and `current`.
  function pose(current: MoonState, arrived: number) {
    // Mid-step, the sky shown is somewhere between the day we were on and
    // the day stepped to; with no step running these are just `current`.
    const step = stepFrom ? easeInOutCubic(Math.min(1, (performance.now() - stepStart) / STEP_MS)) : 1;
    let phase = stepFrom ? blendCycle(stepFrom.phase, current.phase, step, 1) : current.phase;
    let libLon = stepFrom ? THREE.MathUtils.lerp(stepFrom.libLonRad, current.libLonRad, step) : current.libLonRad;
    let libLat = stepFrom ? THREE.MathUtils.lerp(stepFrom.libLatRad, current.libLatRad, step) : current.libLatRad;
    // Mid-flight, the moon is somewhere between its grid cell (that day at
    // noon) and this view's own moment, so it starts out lit and turned
    // exactly as the cell that was clicked, whatever the time shown here.
    if (cellVisual && arrived < 1) {
      phase = blendCycle(cellVisual.phase, phase, arrived, 1);
      libLon = THREE.MathUtils.lerp(cellVisual.libLonRad, libLon, arrived);
      libLat = THREE.MathUtils.lerp(cellVisual.libLatRad, libLat, arrived);
    }
    const tilt = stepFrom
      ? blendCycle(stepFrom.parallacticAngle, current.parallacticAngle, step, Math.PI * 2)
      : current.parallacticAngle;
    if (step >= 1) stepFrom = null;

    // Negated: the parallactic angle is the position angle of the zenith
    // measured from the celestial pole counter-clockwise, and the moon is
    // drawn pole-up, so putting the zenith upright turns the disc the other
    // way — a waxing crescent low in the west ends up smiling at a sun that
    // has already set, rather than lit from the side. The parallactic roll
    // has no counterpart in the grid — it depends on the observer's horizon,
    // which a calendar cell knows nothing about — so it eases in from zero
    // over the flight, and is simply 0 until location is granted.
    roll.setFromAxisAngle(VIEW_AXIS, -tilt * arrived);

    // The one place the lighting is applied, so a blended phase and a plain
    // one can't diverge. The sun is rolled with the moon so the terminator
    // turns with the surface; earthshine sits on the view axis itself and
    // the roll leaves it where it is.
    sunLight.position.copy(sunDirFromPhase(phase)).applyQuaternion(roll).multiplyScalar(100);
    earthLight.intensity = earthshineFromPhase(phase);

    moonEuler.set(BASE_ROTATION_X + libLat, BASE_ROTATION_Y + libLon, 0);
    moon.quaternion.setFromEuler(moonEuler).premultiply(roll);
  }

  return {
    mount(container, renderer) {
      hud = createMoonHud(container, {
        locale,
        onPickTime: live
          ? undefined
          : (minutes) => {
              pickedTime = minutes;
              // The date hasn't changed, and the slider announces its own value.
              refresh({ announceDate: false });
              onTimeChange?.(minutes);
            },
        compass:
          live && orientation
            ? {
                orientation,
                onRequest: () => onRequestOrientation?.(),
                onStop: () => onStopOrientation?.(),
              }
            : undefined,
        back: onBack ? { label: backLabel, onClick: goBack } : undefined,
        onRequestLocation: () => onRequestLocation?.(),
        onResetView: () => {
          camera.position.copy(DEFAULT_CAMERA_POSITION);
          controls!.update();
          dirty = true;
        },
        announce,
        getTopInset,
        getIconRow,
      });

      controls = createControls(renderer.domElement);
      if (flight.active) {
        controls.enabled = false;
        setFade(0);
      }

      refresh();
      if (live) {
        startTicking();
        document.addEventListener("visibilitychange", handleVisibilityChange);
      }
    },

    update() {
      const current = moonState!;
      // Read before advancing: the frame a flight or step ends still has to
      // draw its final pose.
      const animating = flight.active || stepFrom !== null;
      pose(current, flight.advance());
      controls!.update();

      // Covers rotation and zoom in one check — any real difference from
      // the default camera position (direction or distance) means there's
      // something for "Reset view" to reset.
      hud!.setResetVisible(camera.position.distanceTo(DEFAULT_CAMERA_POSITION) > CAMERA_MOVED_EPSILON);

      // Redrawn per frame; the Moon's own position moves about a quarter of
      // a degree per minute, which the 30s refresh covers.
      hud!.updateCompass(current.horizon);

      const changed = animating || dirty;
      dirty = false;
      return changed;
    },

    render(renderer) {
      renderer.render(scene, camera);
    },

    resize(width, height) {
      flight.resize(width, height);
      camera.aspect = width / height;
      camera.fov = computeFov(camera.aspect);
      camera.updateProjectionMatrix();
      hud?.layout();
    },

    // Called by main.js when the nav arrows step a day while this view stays
    // mounted: recompute for the new date and ease across to it (see STEP_MS)
    // instead of tearing the view down and building another one, which cut
    // between two skies — and rebuilt the star field underneath.
    setDate(next: Date, nextTime: number | null) {
      flight.abandon();
      cellVisual = null;
      date = next;
      pickedTime = nextTime;
      const previous = moonState;
      refresh();
      stepFrom = previous && !prefersReducedMotion() ? previous : null;
      stepStart = performance.now();
    },

    // Called by main.js when a day step moves where "back" would land — the
    // button names its destination, so the name has to follow it.
    setBackLabel: (text: string) => hud?.setBackLabel(text),

    // Called by main.js when geolocation resolves after this view already
    // mounted — recomputes with the now-available coordinates.
    refreshLocation: () => refresh(),

    // Called by main.js when the motion-permission prompt is answered.
    refreshOrientation: () => hud?.syncCompass(),

    dispose() {
      stopTicking();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      controls?.dispose();
      hud?.dispose();
      moon.geometry.dispose();
      moon.material.dispose();
      // The star geometry is shared across views (getStarPatches) — only
      // this view's material is ours to dispose.
      starsMaterial.dispose();
    },
  };
}
