import { icon } from "./icons.js";
import { LOCALES, type Locale } from "./locales/index.js";
import { gridPath, hasPage, type GridRoute } from "./routes.js";

export interface LanguageHint {
  update(route: GridRoute | null): void;
}

const SEEN_KEY = "moon:languageHintSeen";
const VISIBLE_MS = 10_000;

function preferredLocale(): Locale | null {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag.toLowerCase().split("-")[0];
    const match = LOCALES.find((l) => l.code === code);
    if (match) return match;
  }
  return null;
}

function alreadySeen(): boolean {
  try {
    if (sessionStorage.getItem(SEEN_KEY)) return true;
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {}
  return false;
}

// Offers the same page in the browser's language, once per visit. A link and
// never a redirect: each language has to stay on its own URL for search
// engines, which crawl without saying which language they want.
export function createLanguageHint(
  locale: Locale,
  getTopInset: () => number,
  onFollow: (to: Locale) => void
): LanguageHint {
  const target = preferredLocale();
  if (!target || target === locale || alreadySeen()) return { update() {} };

  const hint = document.createElement("div");
  hint.id = "language-hint";
  hint.lang = target.lang;
  const link = document.createElement("a");
  link.textContent = target.availableIn;
  link.addEventListener("click", () => onFollow(target));
  const close = document.createElement("button");
  close.innerHTML = icon("close");
  close.setAttribute("aria-label", target.closeLabel);
  close.addEventListener("click", () => hint.remove());
  hint.append(link, close);
  document.body.appendChild(hint);
  setTimeout(() => hint.remove(), VISIBLE_MS);

  return {
    update(route) {
      link.href = route && hasPage(route.year) ? gridPath(target, route) : target.homePath;
      hint.style.top = `${getTopInset()}px`;
    },
  };
}
