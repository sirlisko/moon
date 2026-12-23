import { it as about } from "./full-moons/it.js";
import { capitalize, joinList } from "./text.js";
import type { Locale } from "./types.js";
import { it as ui } from "./ui/it.js";

// "il 1° e il 31 maggio", "l'8 maggio"
const day = (d: number) => (d === 1 ? "il 1°" : d === 8 || d === 11 ? `l'${d}` : `il ${d}`);
const onDays = (days: number[], month: string) => `${joinList("it", days.map(day))} ${month}`;

export const it: Locale = {
  code: "it",
  lang: "it",
  ogLocale: "it_IT",
  homePath: "/fase-lunare-oggi/",
  section: "calendario-lunare",
  monthSlugs: [
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
    "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
  ],
  timeZone: "Europe/Rome",
  timeZoneNote: "Orari espressi in ora italiana.",
  localTimeNote: (city) => `Orari nel tuo fuso orario (${city}).`,
  quarterNames: ["Luna nuova", "Primo quarto", "Luna piena", "Ultimo quarto"],
  fullMoons: {
    byMonth: [
      "Luna del Lupo", "Luna della Neve", "Luna del Verme", "Luna Rosa",
      "Luna dei Fiori", "Luna delle Fragole", "Luna del Cervo", "Luna dello Storione",
      "Luna del Raccolto", "Luna del Cacciatore", "Luna del Castoro", "Luna Fredda",
    ],
    corn: "Luna del Mais",
    blue: "Luna Blu",
    supermoon: "superluna",
    eclipse: {
      penumbral: "eclissi lunare penombrale",
      partial: "eclissi lunare parziale",
      total: "eclissi lunare totale",
    },
    about,
  },
  calendarFile: (y) => `Aggiungi le fasi del ${y} al tuo calendario (.ics)`,
  firstWeekday: 1,
  firstDay: "1°",
  phaseTime: (date, time) => `${date} alle ${time}`,
  monthYear: (m, y) => `${m} ${y}`,
  datesLabel: "Date delle fasi lunari",
  calendarsLabel: "Calendari lunari per anno",
  languagesLabel: "Lingue",
  ui,
  closeLabel: "Chiudi",
  printStatus: {
    sending: "Invio in corso…",
    sent: "Grazie, sei nella lista.",
    failed: "Invio non riuscito. Riprova.",
  },
  availableIn: "Disponibile in italiano",
  fullOn: (days, m) => `luna piena ${onDays(days, m)}`,
  blueMoon: "(luna blu)",
  newOn: (days, m) => `luna nuova ${onDays(days, m)}`,
  home: {
    title: "Luna oggi: fase lunare in 3D in tempo reale e calendario lunare",
    description:
      "La fase della Luna di oggi su una Luna 3D in tempo reale realizzata con immagini NASA, dove trovarla in cielo dalla tua posizione e un calendario lunare con la fase di ogni giorno.",
    heading: "Che luna c'è oggi? La fase lunare e il calendario lunare giorno per giorno",
    intro:
      "Un modello 3D della Luna in tempo reale, con la fase e la librazione reali di questo momento, realizzato con le immagini del Lunar Reconnaissance Orbiter della NASA. Se condividi la tua posizione, mostra anche quanto è alta la Luna, in che direzione guardare e gli orari in cui sorge e tramonta.",
  },
  year: (y) => ({
    title: `Calendario lunare ${y} — Fasi lunari, luna piena e luna nuova`,
    description: `Tutte le lune piene, le lune nuove e i quarti del ${y} con data e ora, e un calendario con una Luna 3D per ogni giorno, realizzata con immagini NASA.`,
    heading: `Calendario lunare ${y}: le fasi lunari`,
    intro: `Tutte le lune nuove, i primi quarti, le lune piene e gli ultimi quarti del ${y}. Ogni giorno dell'anno è rappresentato da una Luna 3D illuminata: clicca su un giorno per vedere la Luna come appare dalla tua posizione.`,
  }),
  month: (m, y, summary) => ({
    title: `Calendario lunare ${m} ${y}: fasi lunari e luna piena`,
    description: `${capitalize(m)} ${y}: ${summary ? `${summary}. ` : ""}Tutte le fasi con gli orari e una Luna 3D per ogni giorno, realizzata con immagini NASA.`,
    heading: `Fasi lunari di ${m} ${y}`,
    intro: `Luna nuova, primo quarto, luna piena e ultimo quarto di ${m} ${y}, con ogni giorno del mese rappresentato da una Luna 3D.`,
  }),
};
