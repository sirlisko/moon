import type * as THREE from "three";
import { CELL_RADIUS, SPACING, type GridLayout, type Point } from "./grid-layout.js";
import type { GridPan, MoonOrigin } from "./types.js";

const FRUSTUM_PADDING = 1.04;
// Smallest on-screen moon diameter we'll ever render — below this, rather
// than keep shrinking to fit the whole grid on screen (unusable on a narrow
// phone), we hold cells at this size and let the view become pannable. Kept
// low enough that ordinary desktop/laptop windows still show the whole grid
// at once (fingers need a bigger target than a mouse cursor does, but this
// still comfortably fits a touch tap).
const MIN_CELL_PX = 26;

export interface GridCameraOptions {
  camera: THREE.OrthographicCamera;
  getTopInset: () => number;
  // Always the whole grid, centred, with no panning.
  print: boolean;
  initialPan: GridPan | null;
  onChange: () => void;
}

export interface GridCamera {
  // Refits to a new viewport or layout. `relaid` means the old pan no longer
  // points at anything, so a starting one is derived again.
  fit(layout: GridLayout, width: number, height: number, relaid: boolean): void;
  // Null when the whole grid fits and there's nothing to pan.
  getPan(): GridPan | null;
  // Content follows the pointer, like scrolling a map.
  dragFrom(start: GridPan, dxPx: number, dyPx: number): void;
  // Pans just enough to bring a cell (plus a small margin) back within the
  // viewport — used when keyboard focus moves outside the pan window.
  ensureVisible(point: Point): void;
  // Screen circle a cell occupies, in CSS pixels.
  circleAt(point: Point): MoonOrigin;
}

// "Contain" fit — the whole grid visible, no cropping, letterboxed to match
// the container's aspect ratio exactly (so spheres stay circular).
function fitFrustum(contentWidth: number, contentHeight: number, aspect: number): { width: number; height: number } {
  const widthBound = aspect <= contentWidth / contentHeight;
  const width = widthBound ? contentWidth : contentHeight * aspect;
  const height = widthBound ? contentWidth / aspect : contentHeight;
  return { width: width * FRUSTUM_PADDING, height: height * FRUSTUM_PADDING };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function createGridCamera({ camera, getTopInset, print, initialPan, onChange }: GridCameraOptions): GridCamera {
  let layout: GridLayout | null = null;
  let panEnabled = false;
  // The world units visible at the current zoom, and the frustum's center.
  let frustumW = 1;
  let frustumH = 1;
  let panX = 0;
  let panY = 0;
  let pxPerWorldUnit = 1;
  // How much world space, at the current zoom, corresponds to the fixed
  // nav/icon cluster floating over the canvas — recomputed on every fit from
  // getTopInset() (a live pixel measurement owned by main.js). Baked into
  // the pan bounds so panning can never scroll content underneath that
  // overlay, on any screen size or zoom level.
  let topInset = 0;
  // Consumed by the first pan-mode fit only: a later one (an actual window
  // resize, or a transpose) has relaid the grid, so the remembered offset no
  // longer means what it did and the default applies again.
  let pendingInitialPan = initialPan;

  function setZoom(width: number, height: number, pxPerUnit: number) {
    frustumW = width;
    frustumH = height;
    pxPerWorldUnit = pxPerUnit;
    topInset = getTopInset() / pxPerUnit;
  }

  function apply() {
    camera.left = panX - frustumW / 2;
    camera.right = panX + frustumW / 2;
    camera.top = panY + frustumH / 2;
    camera.bottom = panY - frustumH / 2;
    camera.updateProjectionMatrix();
    onChange();
  }

  function panBounds({ contentWidth, contentHeight, contentTop }: GridLayout) {
    const fitsX = frustumW >= contentWidth;
    const fitsY = frustumH >= contentHeight;
    const centerY = contentTop - contentHeight / 2;
    return {
      minX: fitsX ? contentWidth / 2 : frustumW / 2,
      maxX: fitsX ? contentWidth / 2 : contentWidth - frustumW / 2,
      maxY: fitsY ? centerY : contentTop + topInset - frustumH / 2,
      minY: fitsY ? centerY : contentTop - contentHeight + frustumH / 2,
    };
  }

  function panTo(x: number, y: number) {
    const b = panBounds(layout!);
    panX = clamp(x, b.minX, b.maxX);
    panY = clamp(y, b.minY, b.maxY);
    apply();
  }

  function fitWhole({ contentWidth, contentHeight, contentTop, topAligned }: GridLayout, width: number, height: number) {
    const aspect = width / height;
    const fitTo = (contentH: number) => {
      const fit = fitFrustum(contentWidth, contentH, aspect);
      setZoom(fit.width, fit.height, width / fit.width);
      return (fit.height - contentHeight) / 2;
    };
    // Fit mode already centers content with an even top/bottom margin —
    // usually more than enough to clear the nav on its own. Only nudge
    // content down by whatever's left over after that existing margin, rather
    // than the full inset, so desktop/wide screens (which already have plenty
    // of headroom) don't get an oversized, oddly-placed gap under the nav.
    let topMargin = fitTo(contentHeight);
    if (topInset > topMargin) {
      // Near-square content (e.g. the calendar grid) doesn't have wide
      // layouts' huge incidental vertical letterboxing to hide the inset in —
      // without this, nudging content down to clear the nav would push its
      // bottom rows off the bottom of the frustum, with no pan available in
      // fit mode to recover them. Pad the height the fit aims for by the
      // shortfall (doubled, since it splits the pad evenly top/bottom) so the
      // frustum actually has the room.
      topMargin = fitTo(contentHeight + (topInset - topMargin) * 2);
    }
    panX = contentWidth / 2;
    // Math.min takes whichever puts content higher, which only picks the
    // top-aligned value when the frustum is taller than the content plus
    // twice the inset — so it can never push the bottom rows out of a view
    // with no pan.
    const topAlignedPanY = contentTop + topInset - frustumH / 2;
    const centredPanY = contentTop - contentHeight / 2 + Math.max(0, topInset - topMargin);
    panY = topAligned && !print ? Math.min(centredPanY, topAlignedPanY) : centredPanY;
    apply();
  }

  function fitPannable(next: GridLayout, width: number, height: number, relaid: boolean) {
    const pxPerUnit = MIN_CELL_PX / (2 * CELL_RADIUS * next.cellScale);
    setZoom(width / pxPerUnit, height / pxPerUnit, pxPerUnit);
    if (relaid) {
      // Start where we were told to (coming back from a detail view), or else
      // at the top-left (day 1 / first month), the natural reading start,
      // rather than centered on the whole grid.
      const b = panBounds(next);
      panX = pendingInitialPan ? pendingInitialPan.x : b.minX;
      panY = pendingInitialPan ? pendingInitialPan.y : b.maxY;
      pendingInitialPan = null;
    }
    panTo(panX, panY);
  }

  return {
    fit(next, width, height, relaid) {
      layout = next;
      const fitted = fitFrustum(next.contentWidth, next.contentHeight, width / height);
      const cellPx = ((2 * CELL_RADIUS * next.cellScale) / fitted.width) * width;
      panEnabled = !print && cellPx < MIN_CELL_PX;
      if (panEnabled) fitPannable(next, width, height, relaid);
      else fitWhole(next, width, height);
    },

    getPan: () => (panEnabled ? { x: panX, y: panY } : null),

    dragFrom(start, dxPx, dyPx) {
      if (panEnabled) panTo(start.x - dxPx / pxPerWorldUnit, start.y + dyPx / pxPerWorldUnit);
    },

    ensureVisible({ x, y }) {
      if (!panEnabled) return;
      const margin = SPACING * 0.6;
      const nextX = clamp(panX, x + margin - frustumW / 2, x - margin + frustumW / 2);
      const nextY = clamp(panY, y + margin - frustumH / 2, y - margin + frustumH / 2);
      if (nextX !== panX || nextY !== panY) panTo(nextX, nextY);
    },

    // Derived from the pan/zoom state rather than camera.project() because
    // those values are already the world→pixel mapping the rest of the view
    // runs on. The radius is the layout one, deliberately not the mesh's live
    // highlight-boosted scale: it's also the circle the detail view flies
    // *back* to, and the cell it lands on then is drawn unhighlighted.
    circleAt: ({ x, y }) => ({
      x: (x - (panX - frustumW / 2)) * pxPerWorldUnit,
      y: (panY + frustumH / 2 - y) * pxPerWorldUnit,
      radius: CELL_RADIUS * layout!.cellScale * pxPerWorldUnit,
    }),
  };
}
