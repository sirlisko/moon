import type { Locale } from "./types.js";

export const de: Locale = {
  code: "de",
  lang: "de",
  ogLocale: "de_DE",
  homePath: "/mondphase-heute/",
  section: "mondphasen",
  monthSlugs: [
    "januar", "februar", "maerz", "april", "mai", "juni",
    "juli", "august", "september", "oktober", "november", "dezember",
  ],
  timeZone: "Europe/Berlin",
  timeZoneNote: "Zeiten in deutscher Zeit (MEZ/MESZ).",
  quarterNames: ["Neumond", "Erstes Viertel", "Vollmond", "Letztes Viertel"],
  datesLabel: "Termine der Mondphasen",
  closeLabel: "Schließen",
  availableIn: "Auch auf Deutsch",
  fullOn: (d) => `Vollmond am ${d}`,
  newOn: (d) => `Neumond am ${d}`,
  home: {
    title: "Mondphase heute — Live-3D-Mond und Mondkalender",
    description:
      "Die Mondphase von heute auf einem live gerenderten 3D-Mond aus echten NASA-Bildern, dazu wo der Mond von deinem Standort aus steht und ein Mondkalender mit der Phase jedes Tages.",
    heading: "Mondphase heute und ein Mondkalender für jeden Tag",
    intro:
      "Ein live gerendertes 3D-Modell des Mondes mit der echten Phase und Libration von heute, erstellt aus Bildern des Lunar Reconnaissance Orbiter der NASA. Mit deinem Standort zeigt es auch, wie hoch der Mond steht, in welche Richtung du schauen musst und wann er auf- und untergeht.",
  },
  year: (y) => ({
    title: `Mondkalender ${y} — Vollmond, Neumond und alle Mondphasen`,
    description: `Alle Vollmonde, Neumonde und Viertel ${y} mit Datum und Uhrzeit, dazu ein 3D-Mondkalender mit dem Mond jedes Tages aus NASA-Bildern.`,
    heading: `Mondphasen ${y}`,
    intro: `Alle Neumonde, ersten Viertel, Vollmonde und letzten Viertel im Jahr ${y}. Jeder Tag des Jahres ist als eigener beleuchteter 3D-Mond gezeichnet; öffne einen Tag, um den Mond so zu sehen, wie er von deinem Standort aus aussehen wird.`,
  }),
  month: (m, y, summary) => ({
    title: `Mondkalender ${m} ${y} — Vollmond und Neumond`,
    description: `${m} ${y}: ${summary ? `${summary}. ` : ""}Alle Mondphasen mit Uhrzeit und ein 3D-Mond für jeden Tag, aus NASA-Bildern.`,
    heading: `Mondphasen im ${m} ${y}`,
    intro: `Neumond, erstes Viertel, Vollmond und letztes Viertel im ${m} ${y}, und jeder Tag des Monats als eigener 3D-Mond.`,
  }),
};
