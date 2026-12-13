import { capitalize } from "./text.js";
import type { Locale } from "./types.js";

export const fr: Locale = {
  code: "fr",
  lang: "fr",
  ogLocale: "fr_FR",
  homePath: "/phase-lune-aujourdhui/",
  section: "phases-de-la-lune",
  monthSlugs: [
    "janvier", "fevrier", "mars", "avril", "mai", "juin",
    "juillet", "aout", "septembre", "octobre", "novembre", "decembre",
  ],
  timeZone: "Europe/Paris",
  timeZoneNote: "Heures de Paris.",
  quarterNames: ["Nouvelle lune", "Premier quartier", "Pleine lune", "Dernier quartier"],
  datesLabel: "Dates des phases",
  closeLabel: "Fermer",
  availableIn: "Aussi en français",
  fullOn: (d) => `pleine lune le ${d}`,
  newOn: (d) => `nouvelle lune le ${d}`,
  home: {
    title: "Phase de la lune aujourd'hui — Lune 3D en direct et calendrier lunaire",
    description:
      "La phase de la lune de ce soir sur une Lune 3D en direct construite à partir d'images de la NASA, où la regarder depuis chez vous et un calendrier lunaire avec la phase de chaque jour.",
    heading: "La phase de la lune aujourd'hui et un calendrier avec la lune de chaque jour",
    intro:
      "Un modèle 3D de la Lune en direct avec la phase et la libration réelles de ce soir, construit à partir des images du Lunar Reconnaissance Orbiter de la NASA. Si vous partagez votre position, il indique aussi la hauteur de la Lune, la direction où regarder et les heures de lever et de coucher.",
  },
  year: (y) => ({
    title: `Calendrier lunaire ${y} — Phases de la lune, pleine lune et nouvelle lune`,
    description: `Toutes les pleines lunes, nouvelles lunes et quartiers de ${y} avec date et heure, à côté d'un calendrier 3D montrant la lune de chaque jour à partir d'images de la NASA.`,
    heading: `Phases de la lune ${y}`,
    intro: `Toutes les nouvelles lunes, premiers quartiers, pleines lunes et derniers quartiers de ${y}. Chaque jour de l'année est dessiné comme une lune 3D éclairée ; ouvrez un jour pour voir la Lune telle qu'elle apparaîtra depuis chez vous.`,
  }),
  month: (m, y, summary) => ({
    title: `Phases de la lune ${m} ${y} — Pleine lune et nouvelle lune`,
    description: `${capitalize(m)} ${y} : ${summary ? `${summary}. ` : ""}Toutes les phases avec l'heure et une Lune 3D pour chaque jour, à partir d'images de la NASA.`,
    heading: `Phases de la lune en ${m} ${y}`,
    intro: `La nouvelle lune, le premier quartier, la pleine lune et le dernier quartier en ${m} ${y}, avec chaque jour du mois dessiné comme une Lune 3D.`,
  }),
};
