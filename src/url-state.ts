import { localNoon } from "./astronomy.js";
import type { Locale } from "./locales/index.js";
import { dayPath, gridPath, hasPage, parsePath } from "./routes.js";
import type { AppState, AppView } from "./types.js";

function formatTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

// "HH:MM" → minutes after midnight, or null for anything else.
function parseTime(value: string | null): number | null {
  const match = value?.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? h * 60 + m : null;
}

// "push" for a change of view, which the browser's Back should undo; "replace"
// for moving around within one (stepping days, scrubbing the time), where it
// would otherwise take forty presses to get out again.
export type HistoryMode = "push" | "replace";

interface HistoryEntry {
  returnTo: AppState["returnTo"];
}

function writeUrl(url: string, mode: HistoryMode, entry: HistoryEntry | null = null): void {
  const unchanged = url === window.location.pathname + window.location.search;
  if (mode === "push" && !unchanged) window.history.pushState(entry, "", url);
  else window.history.replaceState(entry, "", url);
}

// The address of what `state` shows, in any language: a path wherever there's
// a page to serve there, else a query on the locale's home page.
export function viewPath(state: AppState, locale: Locale): string {
  const { view, year, month, detailDate, detailTime } = state;
  if (view === "detail" && detailDate) {
    const path = dayPath(locale, {
      year: detailDate.getFullYear(),
      month0: detailDate.getMonth(),
      day: detailDate.getDate(),
    });
    if (detailTime === null) return path;
    return `${path}${path.includes("?") ? "&" : "?"}time=${formatTime(detailTime)}`;
  }
  if (view !== "month" && view !== "year") return locale.homePath;
  if (hasPage(year)) return gridPath(locale, { year, month0: view === "month" ? month : null });
  return `${locale.homePath}?view=${view}&year=${year}${view === "month" ? `&month=${month + 1}` : ""}`;
}

// Keeps the URL a shareable/bookmarkable reflection of `state`.
export function syncUrl(state: AppState, locale: Locale, mode: HistoryMode): void {
  writeUrl(viewPath(state, locale), mode, state.view === "detail" ? { returnTo: state.returnTo } : null);
}

// Restores state from the URL, on load or on the browser's Back, mutating `state` in
// place and calling `setView` for whichever view it resolves to, falling
// back to "today" for anything missing or malformed.
export function setViewFromUrl(state: AppState, setView: (view: AppView) => void): void {
  const { grid, day } = parsePath(window.location.pathname);
  const params = new URLSearchParams(window.location.search);

  function openDay(year: number, month0: number, dayOfMonth: number) {
    state.detailDate = localNoon(year, month0, dayOfMonth);
    state.detailTime = parseTime(params.get("time"));
    // A direct link has no "came from" grid — send it to that date's month
    // view, unless this history entry remembers one. onBack only reads state.returnTo.view and
    // relies on state.year/month already being right (true for normal
    // in-app navigation, since they're otherwise untouched while in
    // "detail" — so they must be set explicitly here too).
    state.year = year;
    state.month = month0;
    const entry = window.history.state as HistoryEntry | null;
    state.returnTo = entry?.returnTo ?? { view: "month", year, month: month0 };
    setView("detail");
  }

  if (grid) {
    if (grid.month0 !== null && day !== null) return openDay(grid.year, grid.month0, day);
    state.year = grid.year;
    if (grid.month0 !== null) state.month = grid.month0;
    setView(grid.month0 === null ? "year" : "month");
    return;
  }

  // What links from before days had a path look like, and years without pages.
  const view = params.get("view");
  const dateParam = params.get("date");
  if (view === "detail" && dateParam) {
    const [y, m, d] = dateParam.split("-").map(Number);
    if (y && m && d && m >= 1 && m <= 12 && d >= 1) return openDay(y, m - 1, d);
  } else if (view === "month") {
    const y = Number(params.get("year"));
    const m = Number(params.get("month"));
    if (y && m >= 1 && m <= 12) {
      state.year = y;
      state.month = m - 1;
      setView("month");
      return;
    }
  } else if (view === "year") {
    const y = Number(params.get("year"));
    if (y) {
      state.year = y;
      setView("year");
      return;
    }
  }
  setView("today");
}
