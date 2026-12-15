import type { Locale } from "./types.js";

// Dates follow the page's language, in the visitor's regional flavour of it
// when they have one: a British reader gets "15 Dec" on the English page.
export function browserLang(locale: Locale): string {
  const regional = (navigator.languages ?? [navigator.language]).find(
    (tag) => tag.toLowerCase().split("-")[0] === locale.code
  );
  return regional ?? locale.lang;
}
