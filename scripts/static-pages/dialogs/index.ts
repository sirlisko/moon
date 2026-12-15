import type { LocaleCode } from "../../../src/locales/index.js";
import { de } from "./de.js";
import { es } from "./es.js";
import { fr } from "./fr.js";
import { it } from "./it.js";
import { pt } from "./pt.js";
import type { DialogCopy } from "./types.js";

export type { DialogCopy } from "./types.js";

// Kept out of src/locales so the app doesn't download every language's copy.
export const DIALOGS: Record<Exclude<LocaleCode, "en">, DialogCopy> = { de, es, fr, it, pt };

export function dialogCopy(code: LocaleCode): DialogCopy | undefined {
  return code === "en" ? undefined : DIALOGS[code];
}
