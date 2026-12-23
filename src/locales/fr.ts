import { fr as about } from "./full-moons/fr.js";
import { capitalize, joinList } from "./text.js";
import type { Locale } from "./types.js";
import { fr as ui } from "./ui/fr.js";

// Before ":" and ";", as French typography wants.
const NBSP = "\u00a0";

// "le 1er et le 31 mai"
const onDays = (days: number[], month: string) =>
  `${joinList("fr", days.map((d) => (d === 1 ? "le 1er" : `le ${d}`)))} ${month}`;

export const fr: Locale = {
  code: "fr",
  lang: "fr",
  ogLocale: "fr_FR",
  homePath: "/phase-lune-aujourdhui/",
  section: "calendrier-lunaire",
  monthSlugs: [
    "janvier", "fevrier", "mars", "avril", "mai", "juin",
    "juillet", "aout", "septembre", "octobre", "novembre", "decembre",
  ],
  timeZone: "Europe/Paris",
  timeZoneNote: "Heure de Paris.",
  localTimeNote: (city) => `Heures dans votre fuseau horaire (${city}).`,
  quarterNames: ["Nouvelle lune", "Premier quartier", "Pleine lune", "Dernier quartier"],
  fullMoons: {
    byMonth: [
      "Lune du loup", "Lune des neiges", "Lune du ver", "Lune rose",
      "Lune des fleurs", "Lune des fraises", "Lune du cerf", "Lune de l'esturgeon",
      "Lune des moissons", "Lune du chasseur", "Lune du castor", "Lune froide",
    ],
    corn: "Lune du maïs",
    blue: "Lune bleue",
    supermoon: "super lune",
    eclipse: {
      penumbral: "éclipse de Lune par la pénombre",
      partial: "éclipse partielle de Lune",
      total: "éclipse totale de Lune",
    },
    about,
  },
  calendarFile: (y) => `Ajouter les phases de ${y} à votre agenda (.ics)`,
  firstWeekday: 1,
  firstDay: "1er",
  phaseTime: (date, time) => `${date} à ${time}`,
  monthYear: (m, y) => `${m} ${y}`,
  datesLabel: "Dates des phases lunaires",
  calendarsLabel: "Calendriers lunaires par année",
  languagesLabel: "Langues",
  ui,
  closeLabel: "Fermer",
  printStatus: {
    sending: "Envoi en cours…",
    sent: "Merci, vous êtes sur la liste.",
    failed: "L'envoi a échoué. Veuillez réessayer.",
  },
  availableIn: "Disponible en français",
  fullOn: (days, m) => `pleine lune ${onDays(days, m)}`,
  blueMoon: "(lune bleue)",
  newOn: (days, m) => `nouvelle lune ${onDays(days, m)}`,
  home: {
    title: "Phase de la lune aujourd'hui et ce soir — Lune 3D et calendrier lunaire",
    description:
      "La phase de la Lune en ce moment sur une Lune 3D en temps réel réalisée à partir d'images de la NASA, où la regarder depuis chez vous et un calendrier lunaire avec la phase de chaque jour.",
    heading: "Phase de la Lune aujourd'hui et calendrier lunaire jour par jour",
    intro:
      "Un modèle 3D de la Lune en temps réel avec la phase et la libration actuelles, réalisé à partir des images du Lunar Reconnaissance Orbiter de la NASA. Si vous partagez votre position, il indique aussi la hauteur de la Lune, dans quelle direction regarder et les heures de lever et de coucher.",
  },
  year: (y) => ({
    title: `Calendrier lunaire ${y} — Phases de la lune, pleine lune et nouvelle lune`,
    description: `Toutes les pleines lunes, nouvelles lunes et quartiers de ${y} avec date et heure, et un calendrier montrant la Lune 3D de chaque jour, à partir d'images de la NASA.`,
    heading: `Calendrier lunaire ${y}${NBSP}: phases de la Lune`,
    intro: `Toutes les nouvelles lunes, premiers quartiers, pleines lunes et derniers quartiers de ${y}. Chaque jour de l'année est représenté par une Lune 3D éclairée${NBSP}; sélectionnez un jour pour voir la Lune telle qu'elle apparaît depuis chez vous.`,
  }),
  month: (m, y, summary) => ({
    title: `Calendrier lunaire ${m} ${y}${NBSP}: phases, pleine lune et nouvelle lune`,
    description: `${capitalize(m)} ${y}${NBSP}: ${summary ? `${summary}. ` : ""}Toutes les phases avec l'heure et une Lune 3D pour chaque jour, à partir d'images de la NASA.`,
    heading: `Phases de la lune en ${m} ${y}`,
    intro: `La nouvelle lune, le premier quartier, la pleine lune et le dernier quartier en ${m} ${y}, avec chaque jour du mois représenté par une Lune 3D.`,
  }),
};
