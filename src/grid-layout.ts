import type * as THREE from "three";
import { daysInMonth, localNoon } from "./astronomy.js";
import type { CellRef, GridContents } from "./grid-cells.js";
import type { SpriteScale } from "./grid-labels.js";

export const SPACING = 2.4;
export const CELL_RADIUS = 0.85;
const TOP_GUTTER = 1.4; // world units reserved for the column-header axis (day numbers or month names)

// How a day-of-month strip is dressed, in world units and multiples of the
// labels' own size.
interface StripStyle {
  cellScale: number;
  labelScale: number;
  // Room for the row labels (month names or day numbers), and their center.
  leftGutter: number;
  rowLabelX: number;
  headerY: number;
}
const MONTH_STRIP: StripStyle = {
  // Its extent is pinned by the 31 columns, so the cells pack closer instead.
  cellScale: 1.3,
  labelScale: 1.3,
  leftGutter: 3.2,
  rowLabelX: 1.344,
  headerY: SPACING * 0.15,
};
// Thirty-one columns across leave few pixels per unit on a laptop: at their
// own size the labels came out as ~8px type, next to plenty of empty screen.
const YEAR_STRIPS: StripStyle = {
  cellScale: 1.2,
  labelScale: 1.6,
  leftGutter: 5.4,
  rowLabelX: 2.4,
  headerY: SPACING * 0.15,
};
// Transposed (portrait) grids run at the minimum cell size on a phone, where
// full month names in a 2.4-unit column shrank to ~7px type. Abbreviated
// names and a gutter sized for two-digit day numbers leave room to scale the
// labels up to something readable.
const TRANSPOSED_STRIPS: StripStyle = {
  cellScale: 1,
  labelScale: 1.4,
  leftGutter: 1.8,
  rowLabelX: 0.9,
  // Month headers sit just above the first row rather than at the top of the
  // gutter, so they read as labels for their column instead of floating free.
  headerY: -TOP_GUTTER * 0.55,
};
// Calendar mode has no row labels (weeks aren't named) — just a small
// symmetric margin either side of the 7-day-wide grid.
const CAL_LEFT_GUTTER = 0.4;
// Calendar mode's per-cell day number sits smaller and in the corner, clear
// of the sphere — a fraction of the header labels' normal world-space size.
const CAL_DAY_NUMBER_SCALE = 0.5;
const CAL_DAY_NUMBER_OFFSET = CELL_RADIUS * 0.95;
// The weekday header is a single row, not a whole column/row label like
// month names — full label size reads oversized next to it.
const CAL_WEEKDAY_SCALE = 0.55;
// Calendar mode is width-bound (7 fixed columns), so the grid can't grow to
// fill a phone screen; the cells grow inside the same pitch instead.
const CAL_CELL_SCALE = 1.15;
export const CELL_ACTIVE_SCALE = 1.15;
// New/full moon ring halo, relative to the cell's own diameter. Kept small
// and faint — a quiet hint, not a badge competing with the moon itself.
const RING_SCALE = 1.22;
const DAYS = 31;

export interface Point {
  x: number;
  y: number;
}

// What the grid is made of, independent of the viewport.
export interface GridShape {
  // One month as a week grid, instead of a continuous day-of-month strip.
  isCalendar: boolean;
  // Blank cells before the 1st, and rows needed, in calendar mode.
  leadDays: number;
  weeks: number;
  // Months, one per strip.
  rows: number;
}

export interface GridLayout {
  cellScale: number;
  contentWidth: number;
  // Content hangs downward from y = contentTop, which is above y = 0 in
  // line mode (its header labels poke up) — the fit math has to allow for it.
  contentTop: number;
  contentHeight: number;
  // Vertical layouts hang under the nav; horizontal "poster" layouts stay
  // centred in their letterbox.
  topAligned: boolean;
  positionOf(cell: CellRef): Point;
}

export function gridShape(year: number, months: number[], calendarMode: boolean, firstWeekday: number): GridShape {
  const isCalendar = calendarMode && months.length === 1;
  const leadDays = isCalendar ? (localNoon(year, months[0]!, 1).getDay() - firstWeekday + 7) % 7 : 0;
  const weeks = isCalendar ? Math.ceil((leadDays + daysInMonth(year, months[0]!)) / 7) : 0;
  return { isCalendar, leadDays, weeks, rows: months.length };
}

// Positions everything for one orientation and reports the extents the pan
// and zoom are fitted to.
export function layOutGrid(
  contents: GridContents,
  shape: GridShape,
  transposed: boolean,
  activeCell: CellRef | null
): GridLayout {
  const layout = shape.isCalendar ? calendarLayout(shape) : stripLayout(shape, transposed);
  const { cellScale } = layout;

  for (const { mesh, day, row } of contents.cells) {
    const { x, y } = layout.positionOf({ day, row });
    mesh.position.set(x, y, 0);
    const isActive = activeCell !== null && activeCell.day === day && activeCell.row === row;
    mesh.scale.setScalar(cellScale * (isActive ? CELL_ACTIVE_SCALE : 1));
  }
  for (const { sprite, day, row } of contents.rings) {
    const { x, y } = layout.positionOf({ day, row });
    sprite.position.set(x, y, -0.05);
    sprite.scale.setScalar(CELL_RADIUS * 2 * RING_SCALE * cellScale);
  }
  if (shape.isCalendar) placeCalendarLabels(contents, layout);
  else placeStripLabels(contents, layout, shape.rows, transposed);
  return layout;
}

function calendarLayout({ leadDays, weeks }: GridShape): GridLayout {
  return {
    cellScale: CAL_CELL_SCALE,
    contentWidth: CAL_LEFT_GUTTER * 2 + 7 * SPACING,
    contentTop: 0,
    contentHeight: TOP_GUTTER + weeks * SPACING,
    topAligned: true,
    positionOf({ day }) {
      const index = leadDays + day - 1;
      return {
        x: CAL_LEFT_GUTTER + (index % 7) * SPACING + SPACING / 2,
        y: -TOP_GUTTER - Math.floor(index / 7) * SPACING - SPACING / 2,
      };
    },
  };
}

// Days run along the long axis — X normally, Y once transposed — and months
// along the other.
function stripLayout({ rows }: GridShape, transposed: boolean): GridLayout {
  const { cellScale, labelScale, leftGutter, headerY } = stripStyle(rows, transposed);
  // Half a label's height clears the tops of the header labels.
  const contentTop = headerY + 0.35 * labelScale;
  return {
    cellScale,
    contentWidth: leftGutter + (transposed ? rows : DAYS) * SPACING,
    contentTop,
    contentHeight: contentTop + TOP_GUTTER + (transposed ? DAYS : rows) * SPACING,
    topAligned: transposed,
    positionOf({ day, row }) {
      const [col, line] = transposed ? [row, day - 1] : [day - 1, row];
      return {
        x: leftGutter + col * SPACING + SPACING / 2,
        y: -TOP_GUTTER - line * SPACING - SPACING / 2,
      };
    },
  };
}

function stripStyle(rows: number, transposed: boolean): StripStyle {
  if (transposed) return TRANSPOSED_STRIPS;
  return rows === 1 ? MONTH_STRIP : YEAR_STRIPS;
}

function placeLabel(sprite: THREE.Sprite, x: number, y: number, z: number, scale: number) {
  const base: SpriteScale = sprite.userData.baseScale;
  sprite.position.set(x, y, z);
  // Kept for the hover highlight, which scales up from it and back.
  sprite.userData.currentScale = { x: base.x * scale, y: base.y * scale } satisfies SpriteScale;
  sprite.scale.set(base.x * scale, base.y * scale, 1);
}

function placeCalendarLabels({ weekdayLabels, dayLabels }: GridContents, { cellScale, positionOf }: GridLayout) {
  for (const { sprite, col } of weekdayLabels) {
    // Kept within [-contentHeight, 0] (unlike the line-mode headers, which
    // poke slightly above y=0) — the fit-margin math assumes content tops
    // out at y=0, and calendar mode's near-square aspect ratio has much less
    // spare letterboxing slack to hide that gap in than the very wide
    // day-strip layouts do.
    const x = CAL_LEFT_GUTTER + col * SPACING + SPACING / 2;
    placeLabel(sprite, x, -TOP_GUTTER * 0.35, 0, cellScale * CAL_WEEKDAY_SCALE);
  }
  // Day number in each cell's top-left corner — offset far enough from
  // center to clear the sphere (radius CELL_RADIUS) without crowding the
  // neighboring cell (half-spacing SPACING/2).
  for (const { sprite, day } of dayLabels) {
    const { x, y } = positionOf({ day, row: 0 });
    const offset = CAL_DAY_NUMBER_OFFSET * cellScale;
    placeLabel(sprite, x - offset, y + offset, 0.01, cellScale * CAL_DAY_NUMBER_SCALE);
  }
}

function placeStripLabels(
  { monthLabels, dayLabels }: GridContents,
  layout: GridLayout,
  rows: number,
  transposed: boolean
) {
  const { labelScale, rowLabelX, headerY } = stripStyle(rows, transposed);
  // Month labels sit in the secondary-axis gutter: a left-hand row label
  // normally, a top column header once transposed.
  for (const { sprite, row, long, short } of monthLabels) {
    const text = transposed ? short : long;
    sprite.material.map = text.texture;
    sprite.userData.baseScale = text.baseScale;
    const cell = layout.positionOf({ day: 1, row });
    if (transposed) placeLabel(sprite, cell.x, headerY, 0, labelScale);
    else placeLabel(sprite, rowLabelX, cell.y, 0, labelScale);
  }
  // Day labels sit in the primary-axis header: a top header normally,
  // a left-hand row label once transposed.
  for (const { sprite, day } of dayLabels) {
    const cell = layout.positionOf({ day, row: 0 });
    if (transposed) placeLabel(sprite, rowLabelX, cell.y, 0, labelScale);
    else placeLabel(sprite, cell.x, headerY, 0, labelScale);
  }
}
