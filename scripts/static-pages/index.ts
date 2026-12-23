import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Plugin } from "vite";
import { renderDatesContent } from "../../src/dates-content.js";
import { DEFAULT_LOCALE, LOCALES, gridPageCopy, type Locale } from "../../src/locales/index.js";
import { FIRST_PAGE_YEAR, LAST_PAGE_YEAR, calendarFilePath, gridPath, hasPage, parsePath, routeKey, type GridRoute } from "../../src/routes.js";
import { renderCalendarFile } from "./calendar-file.js";
import { dialogCopy } from "./dialogs/index.js";
import { ORIGIN, renderPage, type PageSpec } from "./html.js";
import { renderSiteLinks } from "./site-links.js";

function gridRoutes(): GridRoute[] {
  const routes: GridRoute[] = [];
  for (let year = FIRST_PAGE_YEAR; year <= LAST_PAGE_YEAR; year++) {
    routes.push({ year, month0: null });
    for (let month0 = 0; month0 < 12; month0++) routes.push({ year, month0 });
  }
  return routes;
}

function homePage(locale: Locale): PageSpec {
  return {
    path: locale.homePath,
    lang: locale.lang,
    ogLocale: locale.ogLocale,
    siteLinks: renderSiteLinks(locale),
    dialogs: dialogCopy(locale.code),
    copy: locale.home,
    alternates: LOCALES.map((l) => ({ lang: l.lang, path: l.homePath })),
  };
}

function gridPage(locale: Locale, route: GridRoute): PageSpec {
  return {
    path: gridPath(locale, route),
    lang: locale.lang,
    ogLocale: locale.ogLocale,
    siteLinks: renderSiteLinks(locale),
    dialogs: dialogCopy(locale.code),
    copy: gridPageCopy(locale, route.year, route.month0),
    alternates: LOCALES.map((l) => ({ lang: l.lang, path: gridPath(l, route) })),
    datesContent: { key: routeKey(route), html: renderDatesContent(locale, route) },
  };
}

function notFoundPage(locale: Locale): PageSpec {
  return { ...homePage(locale), noindex: true };
}

function calendarFiles(): { path: string; render: () => string }[] {
  const years = gridRoutes().filter((route) => route.month0 === null);
  return LOCALES.flatMap((locale) =>
    years.map(({ year }) => ({
      path: calendarFilePath(locale, year),
      render: () => renderCalendarFile(locale, year),
    }))
  );
}

// Netlify serves an existing file before looking at these, so they only catch
// paths without a page, such as a year out of range.
function notFoundRules(locales: Locale[]): string {
  return locales.map((l) => `/${l.section}/* /404-${l.code}.html 404\n`).join("");
}

function pageAt(pathname: string): PageSpec {
  const { locale, grid } = parsePath(pathname);
  if (!grid) return homePage(locale);
  return hasPage(grid.year) ? gridPage(locale, grid) : notFoundPage(locale);
}

function sitemap(paths: string[]): string {
  const urls = paths.map((p) => `  <url><loc>${ORIGIN}${p}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// After the build, rewrites dist/index.html into one page per language for
// the home page and for every year and month in range, each with its own
// title, description, canonical, hreflang alternates and phase dates. Netlify
// serves a 404 page in the path's language for anything else; it loads the same
// app, which reads the path itself, so an out-of-range year still opens.
export function staticPages(): Plugin {
  let outDir = "dist";
  let building = false;
  return {
    name: "static-pages",
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
      building = config.command === "build";
    },
    // The dev server has no prerendered files, so it renders each page as asked.
    transformIndexHtml: {
      order: "pre",
      handler(html, { server, originalUrl }) {
        if (!server) return html;
        return renderPage(html, pageAt(new URL(originalUrl ?? "/", ORIGIN).pathname));
      },
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?")[0];
        const file = path?.endsWith(".ics") && calendarFiles().find((f) => f.path === path);
        if (!file) return next();
        response.setHeader("Content-Type", "text/calendar; charset=utf-8");
        response.end(file.render());
      });
    },
    closeBundle() {
      if (!building) return;
      const template = readFileSync(join(outDir, "index.html"), "utf8");
      const pages = LOCALES.flatMap((locale) => [
        homePage(locale),
        ...gridRoutes().map((route) => gridPage(locale, route)),
      ]);
      for (const page of pages) {
        const file = join(outDir, page.path, "index.html");
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, renderPage(template, page));
      }
      for (const { path, render } of calendarFiles()) writeFileSync(join(outDir, path), render());
      writeFileSync(join(outDir, "404.html"), renderPage(template, notFoundPage(DEFAULT_LOCALE)));
      const localized = LOCALES.filter((l) => l !== DEFAULT_LOCALE);
      for (const locale of localized) {
        writeFileSync(join(outDir, `404-${locale.code}.html`), renderPage(template, notFoundPage(locale)));
      }
      writeFileSync(join(outDir, "_redirects"), notFoundRules(localized));
      writeFileSync(join(outDir, "sitemap.xml"), sitemap(pages.map((p) => p.path)));
      this.info?.(`static-pages: wrote ${pages.length} pages`);
    },
  };
}
