export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Phase is a 0..1 cycle fraction, so a step across new moon (0.99 → 0.01)
// has to take the short way round rather than sweeping back over the whole
// cycle; the same goes for an angle in radians.
export function blendCycle(from: number, to: number, t: number, period: number): number {
  let delta = (to - from) % period;
  if (delta > period / 2) delta -= period;
  if (delta < -period / 2) delta += period;
  return from + delta * t;
}
