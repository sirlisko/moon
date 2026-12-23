import { monthName, type Locale } from "./locales/index.js";
import type { AppState } from "./types.js";
import { viewPath } from "./url-state.js";

export interface TrackedView {
  url: string;
  title: string;
  tag: string;
}

function when(shown: number, current: number): string {
  if (shown === current) return "current";
  return shown < current ? "past" : "future";
}

const monthIndex = (year: number, month0: number) => year * 12 + month0;
const dayStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

function viewTag({ view, year, month, detailDate }: AppState, now: Date): string {
  if (view === "detail") return `day-${when(dayStart(detailDate!), dayStart(now))}`;
  if (view === "month") return `month-${when(monthIndex(year, month), monthIndex(now.getFullYear(), now.getMonth()))}`;
  if (view === "year") return `year-${when(year, now.getFullYear())}`;
  return "today";
}

// How analytics sees the view on screen: the page it belongs to, and what kind
// of view it is. A day counts under its month and never says which one it was:
// each would be a page of its own with a visit or two, and the day someone
// looks up can be a birthday.
export function trackedView(state: AppState, locale: Locale, now: Date): TrackedView {
  const tag = viewTag(state, now);
  if (state.view === "today") return { url: locale.homePath, title: locale.home.title, tag };
  const page: AppState =
    state.view === "detail"
      ? { ...state, view: "month", year: state.detailDate!.getFullYear(), month: state.detailDate!.getMonth() }
      : state;
  const { title } =
    page.view === "month" ? locale.month(monthName(locale, page.month), page.year, "") : locale.year(page.year);
  return { url: viewPath(page, locale), title, tag };
}
