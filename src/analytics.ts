// Umami is injected by Netlify (with data-auto-track="false": its own history
// tracking would log a pageview per time-slider tick), so it's absent in dev,
// tests and behind ad blockers — every call is a silent no-op there.
// Never put location or compass data in here; the About text promises it
// stays in the browser.

import { gridPath, parsePath } from "./routes.js";
import type { TrackedView } from "./tracked-view.js";

type EventData = Record<string, string | number | boolean>;

type PageOfView = Omit<TrackedView, "tag"> & Partial<TrackedView>;

interface UmamiPayload extends PageOfView {
  name?: string;
  data?: EventData;
}

declare global {
  interface Window {
    umami?: { track(build: (props: { referrer?: string }) => object): void };
  }
}

// What a campaign link carried. Read as the page loads, because the app
// rewrites the address before its first pageview, which is what Umami reads
// these from.
let campaign = new URLSearchParams(
  [...new URLSearchParams(window.location.search)].filter(([key]) => key.startsWith("utm_"))
).toString();

// The injected script can run after this module, so anything sent before the
// page has loaded waits for it. The payload is captured now: by the time it's
// sent, the URL may already belong to another view.
function send(payload: UmamiPayload) {
  // A page of our own that led here can be a day's, so it's left out.
  const flush = () =>
    window.umami?.track(({ referrer, ...props }) => ({
      ...props,
      ...(referrer?.startsWith("/") ? {} : { referrer }),
      ...payload,
    }));
  if (document.readyState === "complete") flush();
  else window.addEventListener("load", flush, { once: true });
}

// Until the app has a view: the page that was served.
let describeView = (): PageOfView => {
  const { locale, grid } = parsePath(window.location.pathname);
  return { url: grid ? gridPath(locale, grid) : locale.homePath, title: document.title };
};

export function trackViewsAs(describe: () => TrackedView): void {
  describeView = describe;
}

// Typed, bookmarked or followed from elsewhere, as opposed to a reload or a
// page of our own (another language's, a day opened in a new tab).
export function arrivedByLink(): boolean {
  const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return navigation?.type === "navigate" && !document.referrer.startsWith(window.location.origin);
}

export function trackPageview(): void {
  const view = describeView();
  if (campaign) view.url += (view.url.includes("?") ? "&" : "?") + campaign;
  campaign = "";
  send(view);
}

export function track(name: string, data?: EventData): void {
  send({ ...describeView(), name, data });
}
