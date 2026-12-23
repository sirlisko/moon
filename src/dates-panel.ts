import { icon } from "./icons.js";
import { renderDatesContent } from "./dates-content.js";
import type { Locale } from "./locales/index.js";
import { routeKey, type GridRoute } from "./routes.js";

export interface DatesPanel {
  // The grid on screen, or null outside the grid views (which closes it).
  setRoute(route: GridRoute | null): void;
}

interface DatesPanelOptions {
  locale: Locale;
  button: HTMLButtonElement;
  getTopInset: () => number;
  onOpen: () => void;
  onNavigate: (route: GridRoute) => void;
  onOpenDay: (date: Date) => void;
  onCalendarFile: (year: number) => void;
}

// The markup lives in index.html, and on a prerendered page it already holds
// that page's dates in the locale's zone: that copy is what search engines
// read, so it is left alone until the panel opens onto a different grid or
// for a visitor in another zone.
export function createDatesPanel({
  locale,
  button,
  getTopInset,
  onOpen,
  onNavigate,
  onOpenDay,
  onCalendarFile,
}: DatesPanelOptions): DatesPanel {
  const panel = document.querySelector<HTMLElement>("#dates-panel")!;
  const content = panel.querySelector<HTMLElement>("#dates-content")!;
  const closeButton = panel.querySelector<HTMLButtonElement>("#dates-close")!;
  closeButton.innerHTML = icon("close");
  closeButton.setAttribute("aria-label", locale.closeLabel);
  button.title = locale.datesLabel;
  button.setAttribute("aria-label", locale.datesLabel);
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "dates-panel");

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const keyOf = (r: GridRoute, zone: string) => `${routeKey(r)}@${zone}`;
  let route: GridRoute | null = null;
  let renderedKey = content.dataset.route ? `${content.dataset.route}@${locale.timeZone}` : "";

  function render() {
    if (!route || keyOf(route, timeZone) === renderedKey) return;
    // Replacing the markup drops focus from a link that was just followed;
    // the panel takes it back so the keyboard (and Escape) stay in here.
    const hadFocus = panel.contains(document.activeElement);
    content.innerHTML = renderDatesContent(locale, route, timeZone);
    renderedKey = keyOf(route, timeZone);
    panel.scrollTop = 0;
    if (hadFocus || document.activeElement === document.body) panel.focus();
  }

  function place() {
    const top = getTopInset();
    panel.style.top = `${top}px`;
    panel.style.maxHeight = `calc(100dvh - ${top}px - 20px)`;
  }

  function open() {
    render();
    place();
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    button.classList.add("active");
    panel.focus();
    onOpen();
  }

  function close(returnFocus = false) {
    if (panel.hidden) return;
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    button.classList.remove("active");
    if (returnFocus) button.focus();
  }

  button.addEventListener("click", () => (panel.hidden ? open() : close()));
  closeButton.addEventListener("click", () => close(true));
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close(true);
  });
  window.addEventListener("resize", () => {
    if (!panel.hidden) place();
  });

  // Links stay real links for crawlers and new tabs; a plain click moves the
  // app instead of reloading it.
  content.addEventListener("click", (e) => {
    const file = (e.target as Element).closest<HTMLAnchorElement>("a[data-calendar-file]");
    if (file) return onCalendarFile(Number(file.dataset.calendarFile));
    const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-year], a[data-day]");
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (link.dataset.day) {
      const [year, month, day] = link.dataset.day.split("-").map(Number);
      return onOpenDay(new Date(year!, month! - 1, day));
    }
    const month = link.dataset.month;
    onNavigate({ year: Number(link.dataset.year), month0: month === undefined ? null : Number(month) });
  });

  return {
    setRoute(next) {
      route = next;
      if (!next) close();
      else if (!panel.hidden) render();
    },
  };
}
