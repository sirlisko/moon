// A pointer has to move this many CSS pixels before a gesture counts as a
// pan/drag instead of a tap-to-select.
const DRAG_THRESHOLD_PX = 6;

export interface GridInputHandlers {
  // Pointer positions are in client coordinates.
  onHover(x: number, y: number): void;
  onLeave(): void;
  onTap(x: number, y: number): void;
  onDragStart(): void;
  // Offsets are from where the drag started; `past` is whether it has gone
  // far enough to no longer be a tap.
  onDrag(dx: number, dy: number, past: boolean): void;
  // Screen-space steps: right and down are +1.
  onMoveFocus(columns: number, rows: number): void;
  onActivate(): void;
  onFocus(): void;
  onBlur(): void;
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

// Keyboard navigation exists because the canvas is a plain <canvas>,
// invisible to screen readers and unreachable by Tab without an explicit
// tabIndex/role, so arrow-key focus movement plus an aria-live announcement
// stand in for what would otherwise be a focusable grid of real elements.
// Returns the function that detaches everything again.
export function bindGridInput(canvas: HTMLCanvasElement, label: string, handlers: GridInputHandlers): () => void {
  let drag: { id: number; x: number; y: number; moved: number } | null = null;
  const bound = new AbortController();
  const listen = <K extends keyof HTMLElementEventMap>(type: K, handler: (event: HTMLElementEventMap[K]) => void) =>
    canvas.addEventListener(type, handler, { signal: bound.signal });

  listen("pointerdown", (event) => {
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 };
    handlers.onDragStart();
    canvas.setPointerCapture(event.pointerId);
  });
  listen("pointermove", (event) => {
    // No pointer captured — this is a hover move (mouse only; touch never
    // fires pointermove without an active/dragging pointer).
    if (!drag) return handlers.onHover(event.clientX, event.clientY);
    if (event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    handlers.onDrag(dx, dy, drag.moved >= DRAG_THRESHOLD_PX);
  });
  listen("pointerup", (event) => {
    if (event.pointerId !== drag?.id) return;
    const tapped = drag.moved < DRAG_THRESHOLD_PX;
    drag = null;
    if (tapped) handlers.onTap(event.clientX, event.clientY);
  });
  listen("pointerleave", () => handlers.onLeave());

  listen("keydown", (event) => {
    const arrow = ARROWS[event.key];
    if (arrow) handlers.onMoveFocus(...arrow);
    else if (event.key === "Enter" || event.key === " ") handlers.onActivate();
    else return;
    event.preventDefault();
  });
  listen("focus", () => handlers.onFocus());
  listen("blur", () => handlers.onBlur());

  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", label);

  return () => {
    bound.abort();
    canvas.style.cursor = "";
    for (const name of ["tabindex", "role", "aria-label"]) canvas.removeAttribute(name);
  };
}
