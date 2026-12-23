import type { PhaseName } from "../../astronomy.js";

// The app's own controls and readouts, as opposed to the page copy that
// search engines read.
export interface UiCopy {
  loading: string;
  webglUnavailable: string;
  today: string;
  month: string;
  year: string;
  previous: string;
  next: string;
  jumpToDate: string;
  chooseDate: string;
  detailTitle(date: string): string;
  backToToday: string;
  backToMonth(monthYear: string): string;
  backToYear(year: number): string;
  resetView: string;
  showRings: string;
  hideRings: string;
  ringsOn: string;
  ringsOff: string;
  toLineView: string;
  toCalendarView: string;
  lineView: string;
  calendarView: string;
  print: string;
  share: string;
  copyLink: string;
  linkCopied: string;
  copyFailed: string;
  dragHint: string;
  gridLabel: string;
  phaseNames: Record<PhaseName, string>;
  newMoon: string;
  fullMoon: string;
  illuminated(percent: number): string;
  at(time: string): string;
  now: string;
  tomorrow: string;
  inDays(days: number): string;
  // `km` is already formatted, unit included.
  distance(km: string): string;
  highest: string;
  timeOfDay: string;
  timeAtHighest(time: string): string;
  // `live` is today's view; otherwise the sentence is about another day.
  noRise(live: boolean): string;
  noSet(live: boolean): string;
  aboveHorizon(degrees: string, direction: string, when: string): string;
  belowHorizon(when: string): string;
  // Takes the English abbreviation ("WSW") to this language's.
  compassPoint(english: string): string;
  location: {
    use: string;
    retry: string;
    pending: string;
    blocked: string;
    blockedIOS: string;
    notFound: string;
    unsupported: string;
  };
  compass: {
    point: string;
    hide: string;
    starting: string;
    blocked: string;
    insecure: string;
    off: string;
    hold: string;
    findNorth: string;
    calibrate: string;
    left: string;
    right: string;
    up: string;
    down: string;
    aligned: string;
    thatWay: string;
    belowHorizon: string;
    announceAligned: string;
    announceAlignedBelow: string;
    announceAbove(direction: string, degrees: string): string;
    announceBelow(direction: string, degrees: string): string;
  };
}
