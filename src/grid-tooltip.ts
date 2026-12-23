import type { MoonOrigin } from "./types.js";

const GAP_PX = 14;
const EDGE_PX = 8;

export interface GridTooltip {
  // `cell` is the circle it belongs to, in CSS pixels.
  show(lines: string[], cell: MoonOrigin): void;
  hide(): void;
}

// Hidden from screen readers: the grid announces the same words.
export function createGridTooltip(root: HTMLElement): GridTooltip {
  const element = document.createElement("div");
  element.className = "grid-tooltip";
  element.setAttribute("aria-hidden", "true");
  element.hidden = true;
  root.append(element);

  return {
    show(lines, cell) {
      element.replaceChildren(
        ...lines.map((text) => {
          const line = document.createElement("div");
          line.textContent = text;
          return line;
        })
      );
      element.hidden = false;
      const { offsetWidth: width, offsetHeight: height } = element;
      const left = Math.min(window.innerWidth - width - EDGE_PX, Math.max(EDGE_PX, cell.x - width / 2));
      const below = cell.y + cell.radius + GAP_PX;
      const fitsBelow = below + height + EDGE_PX <= window.innerHeight;
      element.style.left = `${left}px`;
      element.style.top = `${fitsBelow ? below : cell.y - cell.radius - GAP_PX - height}px`;
    },
    hide() {
      element.hidden = true;
    },
  };
}
