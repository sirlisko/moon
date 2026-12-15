import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { LOCALES } from "../../src/locales/index.js";
import { DIALOGS } from "./dialogs/index.js";
import { translateDialogs } from "./html.js";

const template = readFileSync("index.html", "utf8");
const slots = [...template.matchAll(/data-i18n="(\w+)"/g)].map((m) => m[1]);

describe.each(Object.entries(DIALOGS))("%s dialogs", (code, copy) => {
  test("name the compass button as the app labels it", () => {
    expect(copy.howCompass).toContain(LOCALES.find((l) => l.code === code)!.ui.compass.point);
  });

  test("translate every slot in index.html", () => {
    expect(Object.keys(copy).sort()).toEqual([...slots].sort());
  });

  test("keep the links and the form intact", () => {
    const html = translateDialogs(template, copy);
    const structure = (page: string) => page.match(/<(a|input|form|button)\b[^>]*>/g);
    expect(structure(html)).toEqual(structure(template));
    expect(html).toContain(`>${copy.printTitle}</h2>`);
    expect(html).not.toContain("Moon images:");
  });
});
