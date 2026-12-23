import { de as about } from "./full-moons/de.js";
import { joinList } from "./text.js";
import type { Locale } from "./types.js";
import { de as ui } from "./ui/de.js";

// "am 1. und 31. Mai"
const onDays = (days: number[], month: string) => `am ${joinList("de", days.map((d) => `${d}.`))} ${month}`;

export const de: Locale = {
  code: "de",
  lang: "de",
  ogLocale: "de_DE",
  homePath: "/mondphase-heute/",
  section: "mondkalender",
  monthSlugs: [
    "januar", "februar", "maerz", "april", "mai", "juni",
    "juli", "august", "september", "oktober", "november", "dezember",
  ],
  timeZone: "Europe/Berlin",
  timeZoneNote: "Alle Zeiten in MEZ/MESZ.",
  localTimeNote: (city) => `Zeiten in deiner Zeitzone (${city}).`,
  quarterNames: ["Neumond", "Erstes Viertel", "Vollmond", "Letztes Viertel"],
  fullMoons: {
    byMonth: [
      "Wolfsmond", "Schneemond", "Wurmmond", "Rosa Mond",
      "Blumenmond", "Erdbeermond", "Bockmond", "Störmond",
      "Erntemond", "Jägermond", "Bibermond", "Kalter Mond",
    ],
    corn: "Maismond",
    blue: "Blue Moon",
    supermoon: "Supermond",
    eclipse: {
      penumbral: "Halbschattenfinsternis",
      partial: "partielle Mondfinsternis",
      total: "totale Mondfinsternis",
    },
    about,
  },
  calendarFile: (y) => `Mondphasen ${y} in deinen Kalender übernehmen (.ics)`,
  firstWeekday: 1,
  phaseTime: (date, time) => `${date} um ${time} Uhr`,
  monthYear: (m, y) => `${m} ${y}`,
  datesLabel: "Mondphasen: Datum & Uhrzeit",
  calendarsLabel: "Mondkalender nach Jahr",
  languagesLabel: "Sprachen",
  ui,
  closeLabel: "Schließen",
  printStatus: {
    sending: "Wird gesendet…",
    sent: "Danke, du stehst auf der Liste.",
    failed: "Das konnte nicht gesendet werden. Bitte versuche es noch einmal.",
  },
  availableIn: "Auch auf Deutsch",
  fullOn: (days, m) => `Vollmond ${onDays(days, m)}`,
  blueMoon: "(Blue Moon)",
  newOn: (days, m) => `Neumond ${onDays(days, m)}`,
  home: {
    title: "Mondphase heute – 3D-Mond in Echtzeit und Mondkalender",
    description:
      "Die Mondphase von heute auf einem 3D-Mond in Echtzeit aus echten NASA-Bildern, mit der Mondposition für deinen Standort und einem Mondkalender für jeden Tag.",
    heading: "Mondphase heute & Mondkalender für jeden Tag",
    intro:
      "Ein 3D-Modell des Mondes in Echtzeit mit der echten Phase und Libration von heute, erstellt aus Bildern des Lunar Reconnaissance Orbiters der NASA. Gibst du deinen Standort frei, zeigt es außerdem, wie hoch der Mond steht, in welche Richtung du schauen musst und wann er auf- und untergeht.",
  },
  year: (y) => ({
    title: `Mondkalender ${y} – Vollmond, Neumond und alle Mondphasen`,
    description: `Alle Vollmond- und Neumond-Termine ${y} und die Viertel mit Datum und Uhrzeit, dazu ein Mondkalender mit einem 3D-Mond aus NASA-Bildern für jeden Tag.`,
    heading: `Mondkalender ${y}: alle Mondphasen`,
    intro: `Alle Neumonde, ersten Viertel, Vollmonde und letzten Viertel im Jahr ${y}. Jeder Tag des Jahres ist als eigener beleuchteter 3D-Mond dargestellt; wähle einen Tag, um den Mond so zu sehen, wie er von deinem Standort aus aussieht.`,
  }),
  month: (m, y, summary) => ({
    title: `Mondkalender ${m} ${y} – Vollmond und Neumond`,
    description: `${m} ${y}: ${summary ? `${summary}. ` : ""}Alle Mondphasen mit Uhrzeit und ein 3D-Mond aus NASA-Bildern für jeden Tag.`,
    heading: `Mondphasen im ${m} ${y}`,
    intro: `Neumond, erstes Viertel, Vollmond und letztes Viertel im ${m} ${y} – dazu jeder Tag des Monats als eigener 3D-Mond.`,
  }),
};
