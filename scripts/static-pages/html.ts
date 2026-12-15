import { escapeHtml } from "../../src/dates-content.js";
import type { DialogCopy } from "./dialogs/index.js";
import type { PageCopy } from "../../src/locales/index.js";

export const ORIGIN = "https://moon.sirlisko.com";

export interface Alternate {
  lang: string;
  path: string;
}

export interface PageSpec {
  path: string;
  lang: string;
  ogLocale: string;
  copy: PageCopy;
  // Every language's version of this page, this one included.
  alternates: Alternate[];
  datesContent?: { key: string; html: string };
  siteLinks: string;
  // Absent in English, which index.html already holds.
  dialogs?: DialogCopy;
  noindex?: boolean;
}

// The built index.html is the template; each rewrite must match exactly
// once, so a change to index.html fails the build instead of quietly
// shipping pages with the English home page's metadata.
function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  const count = html.match(new RegExp(pattern.source, "g"))?.length ?? 0;
  if (count !== 1) throw new Error(`static pages: expected one match for ${pattern}, found ${count}`);
  return html.replace(pattern, () => replacement);
}

function setMeta(html: string, attr: "name" | "property", key: string, value: string): string {
  return replaceOnce(
    html,
    new RegExp(`<meta ${attr}="${key}" content="[^"]*" />`),
    `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`
  );
}

export function translateDialogs(html: string, copy: DialogCopy): string {
  return Object.entries(copy).reduce((page, [slot, text]) => {
    const element = new RegExp(`(<(\\w+)[^>]* data-i18n="${slot}"[^>]*>)[\\s\\S]*?(</\\2>)`);
    const [, open, , close] = page.match(element) ?? [];
    return replaceOnce(page, element, `${open}${escapeHtml(text)}${close}`);
  }, html);
}

export function renderPage(template: string, page: PageSpec): string {
  const url = ORIGIN + page.path;
  const { title, description, heading, intro } = page.copy;
  const alternates = page.alternates
    .map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${ORIGIN}${a.path}" />`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${ORIGIN}${page.alternates[0]!.path}" />`);

  let html = replaceOnce(template, /<html lang="[^"]*">/, `<html lang="${page.lang}">`);
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, "name", "description", description);
  if (page.noindex) {
    html = replaceOnce(html, /(<meta name="description"[^>]*>)/, `$1\n  <meta name="robots" content="noindex" />`);
  }
  html = replaceOnce(
    html,
    /<link rel="canonical" href="[^"]*" \/>/,
    [`<link rel="canonical" href="${url}" />`, ...alternates].join("\n  ")
  );
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:locale", page.ogLocale);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", description);
  html = replaceOnce(
    html,
    /<div id="page-intro">[\s\S]*?<\/div>/,
    `<div id="page-intro">\n    <h1>${escapeHtml(heading)}</h1>\n    <p>${escapeHtml(intro)}</p>\n  </div>`
  );
  html = replaceOnce(html, /<div id="site-links"><\/div>/, `<div id="site-links">${page.siteLinks}</div>`);
  if (page.dialogs) html = translateDialogs(html, page.dialogs);
  if (page.datesContent) {
    const { key, html: content } = page.datesContent;
    html = replaceOnce(html, /<div id="dates-content"><\/div>/, `<div id="dates-content" data-route="${key}">${content}</div>`);
  }
  return html;
}
