import { capitalize } from "./text.js";
import type { Locale } from "./types.js";

export const it: Locale = {
  code: "it",
  lang: "it",
  ogLocale: "it_IT",
  homePath: "/fase-lunare-oggi/",
  section: "fasi-lunari",
  monthSlugs: [
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
    "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
  ],
  timeZone: "Europe/Rome",
  timeZoneNote: "Orari in ora italiana.",
  quarterNames: ["Luna nuova", "Primo quarto", "Luna piena", "Ultimo quarto"],
  datesLabel: "Date delle fasi lunari",
  closeLabel: "Chiudi",
  availableIn: "Disponibile in italiano",
  fullOn: (d) => `luna piena il ${d}`,
  newOn: (d) => `luna nuova il ${d}`,
  home: {
    title: "Fase lunare oggi — Luna 3D in tempo reale e calendario lunare",
    description:
      "La fase della luna di stasera su una Luna 3D in tempo reale costruita con immagini NASA, dove guardarla dalla tua posizione e un calendario lunare con la fase di ogni giorno.",
    heading: "La fase lunare di oggi e un calendario con la luna di ogni giorno",
    intro:
      "Un modello 3D della Luna in tempo reale con la fase e la librazione vere di stasera, ricostruito dalle immagini del Lunar Reconnaissance Orbiter della NASA. Se condividi la tua posizione mostra anche quanto è alta la Luna, in che direzione guardare e gli orari in cui sorge e tramonta.",
  },
  year: (y) => ({
    title: `Calendario lunare ${y} — Fasi lunari, luna piena e luna nuova`,
    description: `Tutte le lune piene, le lune nuove e i quarti del ${y} con data e ora, accanto a un calendario 3D con la luna di ogni giorno costruita da immagini NASA.`,
    heading: `Fasi lunari ${y}`,
    intro: `Tutte le lune nuove, i primi quarti, le lune piene e gli ultimi quarti del ${y}. Ogni giorno dell'anno è disegnato come una luna 3D illuminata; apri un giorno per vedere la Luna come apparirà dalla tua posizione.`,
  }),
  month: (m, y, summary) => ({
    title: `Fasi lunari ${m} ${y} — Luna piena e luna nuova`,
    description: `${capitalize(m)} ${y}: ${summary ? `${summary}. ` : ""}Tutte le fasi con l'orario e una Luna 3D per ogni giorno, da immagini NASA.`,
    heading: `Fasi lunari di ${m} ${y}`,
    intro: `Luna nuova, primo quarto, luna piena e ultimo quarto di ${m} ${y}, con ogni giorno del mese disegnato come una Luna 3D.`,
  }),
};
