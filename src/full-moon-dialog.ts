import { renderFullMoonGuide } from "./full-moon-guide.js";
import { icon } from "./icons.js";
import type { Locale } from "./locales/index.js";

export interface FullMoonDialog {
  // `time` is the exact instant of a full moon.
  open(time: Date): void;
  close(): void;
}

export function createFullMoonDialog(locale: Locale): FullMoonDialog {
  const dialog = document.createElement("dialog");
  dialog.id = "full-moon-dialog";
  dialog.setAttribute("aria-labelledby", "full-moon-title");
  dialog.innerHTML = `
    <button id="full-moon-close" aria-label="${locale.closeLabel}">${icon("close")}</button>
    <h2 id="full-moon-title">${locale.quarterNames[2]}</h2>
    <div></div>
  `;
  const content = dialog.querySelector("div")!;
  const { timeZone } = Intl.DateTimeFormat().resolvedOptions();

  dialog.querySelector("button")!.addEventListener("click", () => dialog.close());
  // A click on the dialog element itself, rather than its contents, landed
  // on the backdrop.
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  document.body.appendChild(dialog);

  return {
    open(time) {
      content.innerHTML = renderFullMoonGuide(locale, [time], timeZone);
      dialog.showModal();
    },
    close: () => dialog.close(),
  };
}
