import * as THREE from "three";
import { computeMoonVisual, daysInMonth, getPhaseName, localNoon } from "./astronomy.js";
import { createTextSprite, createTextTexture, getRingMaterial, markToday, type TextTexture } from "./grid-labels.js";
import { CELL_RADIUS, type GridShape } from "./grid-layout.js";
import { monthName, shortMonthName, weekdayNames, type Locale } from "./locales/index.js";
import { capitalize } from "./locales/text.js";
import { createMoonCellMaterial } from "./moon-shader.js";
import { getColorMap } from "./textures.js";

const BASE_ROTATION_Y = Math.PI * 1.54;
const BASE_ROTATION_X = Math.PI * 0.02;

export interface CellRef {
  day: number;
  row: number;
}

export interface Cell extends CellRef {
  mesh: THREE.Mesh;
}

export interface MonthLabel {
  sprite: THREE.Sprite;
  row: number;
  long: TextTexture;
  short: TextTexture;
}

export interface GridContents {
  cells: Cell[];
  monthLabels: MonthLabel[];
  dayLabels: { sprite: THREE.Sprite; day: number }[];
  weekdayLabels: { sprite: THREE.Sprite; col: number }[];
  rings: (CellRef & { sprite: THREE.Sprite })[];
  disposables: { dispose(): void }[];
}

export interface GridContentsOptions {
  locale: Locale;
  year: number;
  months: number[];
  shape: GridShape;
  showRings: boolean;
  print: boolean;
}

// Shared across every grid mount — a year view and a month view both reuse
// the same low-poly sphere; never disposed, only per-cell materials are.
let sharedCellGeometry: THREE.SphereGeometry | null = null;
function getCellGeometry(): THREE.SphereGeometry {
  if (!sharedCellGeometry) {
    sharedCellGeometry = new THREE.SphereGeometry(CELL_RADIUS, 20, 14);
  }
  return sharedCellGeometry;
}

// Distance from a 0..1 phase fraction to the nearest new moon (0 or 1) / full
// moon (0.5) — used to find each lunar cycle's single closest calendar day.
function distToNew(phase: number): number {
  return Math.min(phase, 1 - phase);
}
function distToFull(phase: number): number {
  return Math.abs(phase - 0.5);
}

// Creates every moon, ring and label of a grid, unpositioned: where they go
// depends on the viewport, so that's layOutGrid's job on each resize.
export function buildGridContents(scene: THREE.Scene, options: GridContentsOptions): GridContents {
  const contents: GridContents = {
    cells: [],
    monthLabels: [],
    dayLabels: [],
    weekdayLabels: [],
    rings: [],
    disposables: [],
  };
  options.months.forEach((month0, row) => {
    if (!options.shape.isCalendar) addMonthLabel(scene, contents, options.locale, month0, row);
    addMonthCells(scene, contents, options, month0, row);
  });
  addDayLabels(scene, contents, options);
  if (options.print) hideLabels(contents);
  markTodayLabels(contents, options.shape);
  return contents;
}

function addLabel(scene: THREE.Scene, contents: GridContents, text: string, fontPx: number): THREE.Sprite {
  const sprite = createTextSprite(text, { fontPx });
  scene.add(sprite);
  contents.disposables.push(sprite.material.map!, sprite.material);
  return sprite;
}

function addMonthLabel(scene: THREE.Scene, contents: GridContents, locale: Locale, month0: number, row: number) {
  const sprite = addLabel(scene, contents, capitalize(monthName(locale, month0)), 56);
  const short = createTextTexture(shortMonthName(locale, month0), 56);
  contents.disposables.push(short.texture);
  contents.monthLabels.push({
    sprite,
    row,
    long: { texture: sprite.material.map as THREE.CanvasTexture, baseScale: sprite.userData.baseScale },
    short,
  });
}

function addMonthCells(
  scene: THREE.Scene,
  contents: GridContents,
  { locale, year, showRings, print }: GridContentsOptions,
  month0: number,
  row: number
) {
  const today = new Date();
  const n = daysInMonth(year, month0);
  for (let day = 1; day <= n; day++) {
    const date = localNoon(year, month0, day);
    const visual = computeMoonVisual(date);
    const prevPhase = computeMoonVisual(localNoon(year, month0, day - 1)).phase;
    const nextPhase = computeMoonVisual(localNoon(year, month0, day + 1)).phase;
    const isNewMoon = distToNew(visual.phase) < distToNew(prevPhase) && distToNew(visual.phase) < distToNew(nextPhase);
    const isFullMoon =
      distToFull(visual.phase) < distToFull(prevPhase) && distToFull(visual.phase) < distToFull(nextPhase);

    const material = createMoonCellMaterial(getColorMap(), visual.phase);
    const mesh = new THREE.Mesh(getCellGeometry(), material);
    // The date's real libration (the Moon's ±7° nod), the same as the
    // detail view applies — without it, opening a day tipped the moon
    // slightly as the flight handed over.
    mesh.rotation.x = BASE_ROTATION_X + visual.libLatRad;
    mesh.rotation.y = BASE_ROTATION_Y + visual.libLonRad;
    mesh.userData = {
      date,
      day,
      row,
      phaseName: locale.ui.phaseNames[getPhaseName(visual.phase)],
      illuminatedPercent: visual.illuminatedPercent,
      isNewMoon,
      isFullMoon,
      isToday: !print && date.toDateString() === today.toDateString(),
    };
    scene.add(mesh);
    contents.cells.push({ mesh, day, row });
    contents.disposables.push(material);

    if (isNewMoon || isFullMoon) {
      const ring = new THREE.Sprite(getRingMaterial());
      ring.visible = showRings;
      scene.add(ring);
      contents.rings.push({ sprite: ring, day, row });
    }
  }
}

function addDayLabels(
  scene: THREE.Scene,
  contents: GridContents,
  { locale, year, months, shape }: GridContentsOptions
) {
  // The full 1..31 axis only makes sense when rows share it (year view);
  // a single month labels just the days it has.
  const days = months.length === 1 ? daysInMonth(year, months[0]!) : 31;
  if (shape.isCalendar) {
    weekdayNames(locale).forEach((name, col) => {
      contents.weekdayLabels.push({ sprite: addLabel(scene, contents, name, 40), col });
    });
  }
  // In calendar mode these sit one per cell rather than in a header row, but
  // stay in dayLabels so the hover/focus highlight picks them up for free.
  const fontPx = shape.isCalendar ? 32 : 40;
  for (let day = 1; day <= days; day++) {
    contents.dayLabels.push({ sprite: addLabel(scene, contents, String(day), fontPx), day });
  }
}

function hideLabels({ monthLabels, dayLabels, weekdayLabels }: GridContents) {
  for (const { sprite } of [...monthLabels, ...dayLabels, ...weekdayLabels]) sprite.visible = false;
}

// Today lives on the labels, never on the moons. A ring around the cell
// competed with the one thing the grid is for — a page of phases read at a
// glance — and in calendar mode it circled (and struck through) the day
// number already sitting in the corner. In line mode that number is a
// column header shared by every month, so the month name is tinted too and
// today is where the two meet.
function markTodayLabels({ cells, dayLabels, monthLabels }: GridContents, shape: GridShape) {
  const today = cells.find((c) => c.mesh.userData.isToday);
  if (!today) return;
  markToday(dayLabels.find((l) => l.day === today.day)?.sprite);
  if (!shape.isCalendar) markToday(monthLabels.find((l) => l.row === today.row)?.sprite);
}
