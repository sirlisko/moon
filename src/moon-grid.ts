import * as THREE from "three";
import { daysInMonth } from "./astronomy.js";
import { fullMoonNotes } from "./full-moons.js";
import { createGridCamera } from "./grid-pan.js";
import { buildGridContents, type CellRef } from "./grid-cells.js";
import { createPanHint } from "./grid-hint.js";
import { bindGridInput } from "./grid-input.js";
import { setLabelHighlighted } from "./grid-labels.js";
import { CELL_ACTIVE_SCALE, gridShape, layOutGrid, type GridLayout } from "./grid-layout.js";
import { createGridTooltip, type GridTooltip } from "./grid-tooltip.js";
import { browserLang } from "./locales/browser-lang.js";
import type { Locale } from "./locales/index.js";
import { firstWeekday } from "./locales/week.js";
import type { PhaseMarker } from "./phase-markers.js";
import type { GridPan, MoonOrigin, ViewInstance } from "./types.js";

export interface MoonGridViewOptions {
  locale: Locale;
  year: number;
  months: number[];
  // `origin` is where the selected cell sits on screen right now, so the
  // detail view can fly that same moon into place instead of cutting to it.
  onSelectDate: (date: Date, origin?: MoonOrigin) => void;
  announce?: (text: string) => void;
  showRings?: boolean;
  getTopInset?: () => number;
  // Lays the single month out as a traditional week grid instead of one
  // continuous day-of-month strip. Only meaningful for a single month
  // (months.length === 1) — the year view always uses the strip layout.
  calendarMode?: boolean;
  // Pan offset to open at (from a previous mount of the same grid, via
  // main.js) instead of the top-left default — how coming back from a detail
  // view returns to the part of the calendar the user was actually looking
  // at. Ignored when the grid fits on screen without panning.
  initialPan?: GridPan | null;
  // Lays the grid out for a poster rather than a screen: always the whole
  // grid with no panning, no today highlight, and no label sprites, since
  // canvas-texture text blurs at print resolution and gets drawn in 2D over
  // the render instead.
  print?: boolean;
}

function cellKey(c: CellRef | null): string | null {
  return c ? `${c.day}-${c.row}` : null;
}

// months: array of 0-based month indices — [m] for a single month, [0..11]
// for a full year. Same grid builder either way; year view is just "more
// months." On a portrait/narrow viewport the grid transposes — days run
// vertically and months become columns — since scrolling vertically is the
// natural mobile gesture, vs. the horizontal "poster" layout on desktop.
export function createMoonGridView({
  locale,
  year,
  months,
  onSelectDate,
  announce,
  showRings = false,
  getTopInset = () => 0,
  calendarMode = false,
  initialPan = null,
  print = false,
}: MoonGridViewOptions): ViewInstance {
  const { ui } = locale;
  const dateFormat = new Intl.DateTimeFormat(browserLang(locale), { year: "numeric", month: "long", day: "numeric" });
  const timeFormat = new Intl.DateTimeFormat(browserLang(locale), { hour: "numeric", minute: "2-digit" });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.z = 10;

  const shape = gridShape(year, months, calendarMode, firstWeekday(locale));
  const contents = buildGridContents(scene, { locale, year, months, shape, showRings, print });
  const cellMeshes = contents.cells.map((c) => c.mesh);
  const cellMeshByKey = new Map(contents.cells.map((c) => [cellKey(c), c.mesh]));
  const monthLabelByRow = new Map(contents.monthLabels.map((m) => [m.row, m.sprite]));
  const dayLabelByDay = new Map(contents.dayLabels.map((d) => [d.day, d.sprite]));

  // Whether anything drawn has changed since update() last reported — the
  // grid is otherwise a still image, so frames are only drawn on a change.
  let dirty = true;
  const markDirty = () => {
    dirty = true;
  };
  const view = createGridCamera({ camera, getTopInset, print, initialPan, onChange: markDirty });
  const hint = createPanHint(ui.dragHint);

  let canvas: HTMLCanvasElement | null = null;
  let hintRoot: HTMLElement | null = null;
  let tooltip: GridTooltip | null = null;
  let unbindInput: (() => void) | null = null;
  // Both only known once resize() has seen a viewport.
  let transposed = false;
  let layout: GridLayout | null = null;

  // The single "active cell" concept driving the visual crosshair — set by
  // mouse hover OR keyboard focus, whichever last moved. Highlights the
  // month/day labels (setLabelHighlighted) and scales the cell mesh itself,
  // so sighted keyboard users can see where they are too, not just via
  // screen-reader announcements.
  let activeCell: CellRef | null = null;
  function highlight(cell: CellRef | null, on: boolean) {
    if (!cell) return;
    setLabelHighlighted(monthLabelByRow.get(cell.row), on);
    setLabelHighlighted(dayLabelByDay.get(cell.day), on);
    cellMeshByKey.get(cellKey(cell))?.scale.setScalar(layout!.cellScale * (on ? CELL_ACTIVE_SCALE : 1));
  }
  function setActiveCell(cell: CellRef | null) {
    if (cellKey(cell) === cellKey(activeCell)) return;
    markDirty();
    highlight(activeCell, false);
    highlight(cell, true);
    activeCell = cell;
    if (canvas) canvas.style.cursor = cell ? "pointer" : "";
  }

  function describeMarker({ kind, time }: PhaseMarker): string[] {
    const at = ui.at(timeFormat.format(time));
    if (kind === "new") return [`${ui.newMoon} ${at}`];
    const { timeZone } = timeFormat.resolvedOptions();
    return [`${ui.fullMoon} ${at}`, fullMoonNotes(locale, time, timeZone).join(" · ")];
  }

  function placeTooltip() {
    const mesh = cellMeshByKey.get(cellKey(activeCell));
    const marker: PhaseMarker | undefined = mesh?.userData.marker;
    if (marker) tooltip?.show(describeMarker(marker), view.circleAt(mesh!.position));
    else tooltip?.hide();
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function meshAt(clientX: number, clientY: number): THREE.Mesh | null {
    const rect = canvas!.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    return (raycaster.intersectObjects(cellMeshes, false)[0]?.object as THREE.Mesh) ?? null;
  }

  function select(mesh: THREE.Mesh | null | undefined) {
    if (mesh) onSelectDate(mesh.userData.date, view.circleAt(mesh.position));
  }

  let focusedCell: CellRef | null = null;

  function defaultFocusCell(): CellRef {
    const now = new Date();
    if (year === now.getFullYear()) {
      const row = months.indexOf(now.getMonth());
      if (row !== -1) return { day: now.getDate(), row };
    }
    return { day: 1, row: 0 };
  }

  function announceFocused() {
    const mesh = cellMeshByKey.get(cellKey(focusedCell));
    if (!mesh) return;
    const { date, phaseName, illuminatedPercent, marker, isToday } = mesh.userData;
    let text = `${dateFormat.format(date)}. ${phaseName}. ${ui.illuminated(illuminatedPercent)}.`;
    if (marker) text += ` ${describeMarker(marker).join(". ")}.`;
    if (isToday) text += ` ${ui.today}.`;
    announce?.(text);
  }

  function moveFocus(columns: number, lines: number) {
    const current = focusedCell || defaultFocusCell();
    let { day, row } = current;
    if (shape.isCalendar) {
      // The week grid is just the day-of-month axis wrapped every 7 — moving
      // down a row is +7 days, so screen deltas translate straight to it.
      day += columns + lines * 7;
    } else {
      // Translate through the current orientation so arrow keys match what's
      // on screen.
      day += transposed ? lines : columns;
      row = Math.min(months.length - 1, Math.max(0, row + (transposed ? columns : lines)));
    }
    day = Math.min(daysInMonth(year, months[row]!), Math.max(1, day));
    focusedCell = { day, row };
    setActiveCell(focusedCell);
    view.ensureVisible(layout!.positionOf(focusedCell));
    announceFocused();
  }

  let dragStart: GridPan | null = null;

  return {
    mount(container, renderer) {
      hintRoot = container;
      tooltip = createGridTooltip(container);
      canvas = renderer.domElement;
      unbindInput = bindGridInput(canvas, ui.gridLabel, {
        onHover: (x, y) => setActiveCell((meshAt(x, y)?.userData as CellRef | undefined) ?? null),
        onLeave: () => setActiveCell(null),
        onTap: (x, y) => select(meshAt(x, y)),
        onDragStart: () => {
          dragStart = view.getPan();
        },
        onDrag: (dx, dy, past) => {
          if (!dragStart) return;
          if (past) hint.dismiss();
          view.dragFrom(dragStart, dx, dy);
        },
        onMoveFocus: moveFocus,
        onActivate: () => select(cellMeshByKey.get(cellKey(focusedCell))),
        onFocus: () => {
          focusedCell ??= defaultFocusCell();
          setActiveCell(focusedCell);
          announceFocused();
        },
        // focusedCell stays remembered so tabbing back returns to the same
        // spot; it just stops showing as active (unless the mouse is now
        // hovering it).
        onBlur: () => setActiveCell(null),
      });
    },

    update() {
      const changed = dirty;
      dirty = false;
      // After any change, since panning and resizing move the cell too.
      if (changed) placeTooltip();
      return changed;
    },

    render(renderer) {
      renderer.render(scene, camera);
    },

    resize(width, height) {
      // Calendar mode is a fixed 7-column week grid — it never transposes;
      // narrow screens fall back to the same min-cell-size + pan system as
      // any other layout that doesn't fit at full size.
      const nextTransposed = !shape.isCalendar && height > width;
      const relaid = layout === null || nextTransposed !== transposed;
      transposed = nextTransposed;
      layout = layOutGrid(contents, shape, transposed, activeCell);
      view.fit(layout, width, height, relaid);
      if (view.getPan() && hintRoot) hint.show(hintRoot);
    },

    getPan: view.getPan,

    // Called by main.js when the user flips the rings toggle while this
    // grid is already mounted — updates in place, no rebuild needed.
    setRingsVisible(visible: boolean) {
      for (const { sprite } of contents.rings) sprite.visible = visible;
      markDirty();
    },

    dispose() {
      unbindInput?.();
      hint.dismiss();
      hintRoot = null;
      tooltip = null;
      // Marker sprites use shared materials; only `disposables` is ours.
      contents.disposables.forEach((d) => d.dispose());
    },
  };
}
