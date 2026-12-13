import type { Locale } from "./types.js";

export const en: Locale = {
  code: "en",
  lang: "en",
  ogLocale: "en_US",
  homePath: "/",
  section: "moon-phases",
  monthSlugs: [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ],
  timeZone: "UTC",
  timeZoneNote: "Times in UTC.",
  quarterNames: ["New Moon", "First Quarter", "Full Moon", "Last Quarter"],
  datesLabel: "Phase dates",
  closeLabel: "Close",
  availableIn: "Also in English",
  fullOn: (d) => `full moon on ${d}`,
  newOn: (d) => `new moon on ${d}`,
  home: {
    title: "Moon Phase Today — Live 3D Moon & Lunar Calendar",
    description:
      "See tonight's moon phase on a live 3D Moon built from real NASA imagery, plus where to look for it from your location and a calendar of every day's phase.",
    heading: "Moon phase today, and a calendar of every day's moon",
    intro:
      "A live 3D model of the Moon showing tonight's real phase and libration, rendered from NASA Lunar Reconnaissance Orbiter imagery. Share your location and it also shows how high the Moon is, which way to look for it, and moonrise and moonset times.",
  },
  year: (y) => ({
    title: `Moon Phases ${y} — Full Moon & New Moon Calendar`,
    description: `Every full moon, new moon and quarter of ${y}, with dates and times, beside a live 3D calendar of each day's moon built from NASA imagery.`,
    heading: `Moon phases ${y}`,
    intro: `All the new moons, first quarters, full moons and last quarters of ${y}. Each day of the year is drawn as its own lit 3D moon; open any day to see the Moon as it will look from where you are.`,
  }),
  month: (m, y, summary) => ({
    title: `Moon Phases ${m} ${y} — Full Moon & New Moon Dates`,
    description: `${m} ${y}: ${summary ? `${summary}. ` : ""}Every phase with its time, and a live 3D moon for each day, built from NASA imagery.`,
    heading: `Moon phases in ${m} ${y}`,
    intro: `The new moon, first quarter, full moon and last quarter of ${m} ${y}, with each day of the month drawn as its own 3D moon.`,
  }),
};
