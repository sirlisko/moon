import { setIconLabel } from "./icons.js";
import type { Locale } from "./locales/index.js";
import { TIME_STEP, type ReadoutLines } from "./moon-readout.js";
import type { OrientationState } from "./orientation.js";
import { createSkyCompass, type SkyTarget } from "./sky-compass.js";
import type { LocationStatus } from "./types.js";

// Least room left between the back button and the icon cluster when the two
// share a row.
const BACK_ICON_GAP_PX = 12;

export interface MoonHudOptions {
  locale: Locale;
  // Absent on the live view, whose time is the clock's.
  onPickTime?: (minutes: number) => void;
  // Live-only: aiming a phone at where the Moon stood at noon on some other
  // date would be pointing at nothing.
  compass?: { orientation: OrientationState; onRequest: () => void; onStop: () => void };
  back?: { label: string; onClick: () => void };
  onRequestLocation: () => void;
  onResetView: () => void;
  onExplainFullMoon: (time: Date) => void;
  announce?: (text: string) => void;
  // Live pixel measurement (from chrome-buttons.js) of the safe top offset
  // below the nav pill and icon cluster — both back-button and reset-button
  // sit top-right/top-left and were previously pinned to a fixed CSS `top`
  // that assumed the icon cluster never moves, so a narrow screen wide
  // enough to push the icon cluster below the nav (see chrome-buttons.js's
  // own layoutChromeButtons) made "Reset view" collide with it.
  getTopInset?: () => number;
  // The icon cluster's own row, when it has one (see chrome-buttons.js).
  getIconRow?: () => DOMRect | null;
}

export interface MoonHud {
  setLines(lines: ReadoutLines): void;
  setTime(at: Date, text: string): void;
  setLocation(status: LocationStatus, hasPosition: boolean): void;
  setBackLabel(text: string): void;
  setResetVisible(visible: boolean): void;
  // For the parts the grid has no counterpart for; null hands them back to
  // the stylesheet.
  setOpacity(opacity: number | null): void;
  updateCompass(target: SkyTarget | null): void;
  syncCompass(): void;
  layout(): void;
  dispose(): void;
}

function createButton(className: string, text: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
}

function createTimeSlider(label: string, onPick: (minutes: number) => void) {
  const control = document.createElement("label");
  control.className = "time-control";
  const input = document.createElement("input");
  input.type = "range";
  input.min = "0";
  input.max = String(24 * 60 - TIME_STEP);
  input.step = String(TIME_STEP);
  input.setAttribute("aria-label", label);
  input.addEventListener("input", () => onPick(Number(input.value)));
  control.append(input);
  return { control, input };
}

// The button outlives each update instead of being written with the lines
// around it: a live view's refresh would otherwise take the focus from it.
function createReadoutLabel(onExplainFullMoon: (time: Date) => void) {
  const label = document.createElement("div");
  label.className = "moon-label";
  const above = document.createElement("div");
  const below = document.createElement("div");
  let time: Date | null = null;
  const button = createButton("full-moon-button", "", () => time && onExplainFullMoon(time));
  button.setAttribute("aria-haspopup", "dialog");
  label.append(above, button, below);

  function setLines({ above: before, fullMoon, below: after }: ReadoutLines) {
    above.innerHTML = before.join("<br>");
    below.innerHTML = after.join("<br>");
    time = fullMoon?.time ?? null;
    button.hidden = !fullMoon;
    button.textContent = fullMoon?.text ?? "";
  }
  return { label, setLines };
}

// Everything drawn in HTML around the Moon. The readout is stacked in a
// bottom-anchored flex column so the buttons and label never overlap
// regardless of how many lines the label wraps to.
export function createMoonHud(root: HTMLElement, options: MoonHudOptions): MoonHud {
  const { locale, getTopInset, getIconRow } = options;
  const { ui } = locale;

  const hud = document.createElement("div");
  hud.className = "moon-hud";
  const locationButton = createButton("location-button", "", options.onRequestLocation);
  locationButton.hidden = true;
  hud.append(locationButton);

  const compass = options.compass
    ? createSkyCompass({ locale, announce: options.announce, ...options.compass })
    : null;
  if (compass) hud.append(compass.panel, compass.button);

  const { label, setLines } = createReadoutLabel(options.onExplainFullMoon);
  hud.append(label);

  const slider = options.onPickTime ? createTimeSlider(ui.timeOfDay, options.onPickTime) : null;
  if (slider) hud.append(slider.control);
  root.append(hud);

  const backButton = options.back ? createButton("back-button", options.back.label, options.back.onClick) : null;
  if (backButton) root.append(backButton);
  const resetButton = createButton("reset-button", ui.resetView, options.onResetView);
  resetButton.hidden = true;
  root.append(resetButton);

  // Keeps back/reset from colliding with the icon cluster when it's been
  // pushed below the nav (see the comment on getTopInset above) — a no-op
  // when getTopInset isn't supplied, leaving the CSS default `top`.
  function layout() {
    if (!getTopInset) return;
    const top = `${getTopInset()}px`;
    resetButton.style.top = top;
    if (!backButton) return;
    backButton.style.top = top;
    // On a phone the icons drop to a row of their own; back shares it, level
    // with them, rather than stacking a third row — unless its label is long
    // enough to run into them.
    const row = getIconRow?.();
    if (!row) return;
    const back = backButton.getBoundingClientRect();
    if (back.right + BACK_ICON_GAP_PX <= row.left) {
      backButton.style.top = `${row.top + (row.height - back.height) / 2}px`;
    }
  }
  layout();

  return {
    setLines,

    setTime(at, text) {
      if (!slider) return;
      slider.input.value = String(at.getHours() * 60 + at.getMinutes());
      slider.input.setAttribute("aria-valuetext", text);
    },

    // "denied" still offers a retry for after the user changes their
    // settings; "unsupported" is the one state with nothing left to try.
    setLocation(status, hasPosition) {
      locationButton.hidden = hasPosition || status === "granted" || status === "unsupported";
      if (!locationButton.hidden) {
        const pending = status === "pending";
        locationButton.disabled = pending;
        if (pending) setIconLabel(locationButton, null, ui.location.pending);
        else setIconLabel(locationButton, "pin", status === "idle" ? ui.location.use : ui.location.retry);
      }
      // The compass needs a sky position to aim at.
      compass?.setAvailable(hasPosition);
    },

    setBackLabel(text) {
      if (backButton) backButton.textContent = text;
    },

    setResetVisible(visible) {
      resetButton.hidden = !visible;
    },

    setOpacity(opacity) {
      const value = opacity === null ? "" : `${opacity}`;
      hud.style.opacity = value;
      if (backButton) backButton.style.opacity = value;
    },

    updateCompass: (target) => compass?.update(target),
    syncCompass: () => compass?.syncStatus(),
    layout,

    dispose() {
      compass?.dispose();
      hud.remove();
      backButton?.remove();
      resetButton.remove();
    },
  };
}
