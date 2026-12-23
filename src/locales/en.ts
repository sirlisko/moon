import { en as about } from "./full-moons/en.js";
import { joinList } from "./text.js";
import type { Locale } from "./types.js";
import { en as ui } from "./ui/en.js";

// "May 1 and May 31"
const onDays = (days: number[], month: string) => joinList("en", days.map((d) => `${month} ${d}`));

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
  localTimeNote: (city) => `Times in your time zone (${city}).`,
  quarterNames: ["New Moon", "First Quarter", "Full Moon", "Last Quarter"],
  fullMoons: {
    byMonth: [
      "Wolf Moon", "Snow Moon", "Worm Moon", "Pink Moon",
      "Flower Moon", "Strawberry Moon", "Buck Moon", "Sturgeon Moon",
      "Harvest Moon", "Hunter's Moon", "Beaver Moon", "Cold Moon",
    ],
    corn: "Corn Moon",
    blue: "Blue Moon",
    supermoon: "supermoon",
    eclipse: {
      penumbral: "penumbral lunar eclipse",
      partial: "partial lunar eclipse",
      total: "total lunar eclipse",
    },
    about,
  },
  calendarFile: (y) => `Add the ${y} phases to your calendar (.ics)`,
  firstWeekday: 0,
  phaseTime: (date, time) => `${date}, ${time}`,
  monthYear: (m, y) => `${m} ${y}`,
  datesLabel: "Phase dates & times",
  calendarsLabel: "Moon calendars by year",
  languagesLabel: "Languages",
  ui,
  closeLabel: "Close",
  printStatus: {
    sending: "Sending…",
    sent: "Thanks, you're on the list.",
    failed: "Couldn't send that. Please try again.",
  },
  availableIn: "Also in English",
  fullOn: (days, m) => `full moon on ${onDays(days, m)}`,
  blueMoon: "(a blue moon)",
  newOn: (days, m) => `new moon on ${onDays(days, m)}`,
  home: {
    title: "Moon Phase Today — Live 3D Moon & Lunar Calendar",
    description:
      "See tonight's moon phase on a live 3D Moon built from NASA imagery. Find where to look from your location and browse a daily lunar calendar.",
    heading: "Today's Moon Phase and Daily Lunar Calendar",
    intro:
      "A live 3D model of the Moon showing its real phase and libration right now, rendered from NASA Lunar Reconnaissance Orbiter imagery. Share your location and it also shows how high the Moon is, which way to look for it, and moonrise and moonset times.",
  },
  year: (y) => ({
    title: `Moon Phases ${y}: Full Moon Calendar & Dates`,
    description: `Every full moon, new moon, first and last quarter of ${y}, with dates and times, plus a 3D calendar of each day's Moon built from NASA imagery.`,
    heading: `Moon phases ${y}`,
    intro: `All the new moons, first quarters, full moons and last quarters of ${y}. Each day of the year is shown as its own 3D Moon; pick any day to see the Moon as it looks from where you are.`,
  }),
  month: (m, y, summary) => ({
    title: `Moon Phases ${m} ${y} — Full Moon & New Moon Dates`,
    description: `${m} ${y}: ${summary ? `${summary}. ` : ""}All four phases with exact times, and a 3D Moon for each day, built from NASA imagery.`,
    heading: `Moon phases in ${m} ${y}`,
    intro: `The new moon, first quarter, full moon and last quarter of ${m} ${y}, with each day of the month shown as its own 3D Moon.`,
  }),
};
