const VISIBLE_MS = 4000;
const FADE_MS = 400;

export interface PanHint {
  show(root: HTMLElement): void;
  dismiss(): void;
}

// One-shot hint, shown the first time the grid overflows the viewport and
// dismissed on the first drag.
export function createPanHint(text: string): PanHint {
  let shown = false;
  let element: HTMLDivElement | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function dismiss() {
    clearTimeout(timer);
    const el = element;
    if (!el) return;
    element = null;
    el.classList.add("grid-hint-hidden");
    setTimeout(() => el.remove(), FADE_MS);
  }

  return {
    show(root) {
      if (shown) return;
      shown = true;
      element = document.createElement("div");
      element.className = "grid-hint";
      element.textContent = text;
      root.appendChild(element);
      timer = setTimeout(dismiss, VISIBLE_MS);
    },
    dismiss,
  };
}
