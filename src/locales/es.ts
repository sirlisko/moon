import { es as about } from "./full-moons/es.js";
import { capitalize, joinList } from "./text.js";
import type { Locale } from "./types.js";
import { es as ui } from "./ui/es.js";

// "el 1 y el 31 de mayo"
const onDays = (days: number[], month: string) => `${joinList("es", days.map((d) => `el ${d}`))} de ${month}`;

export const es: Locale = {
  code: "es",
  lang: "es",
  ogLocale: "es_ES",
  homePath: "/fase-lunar-hoy/",
  section: "fases-de-la-luna",
  monthSlugs: [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
  ],
  timeZone: "Europe/Madrid",
  timeZoneNote: "Horas en hora peninsular española.",
  localTimeNote: (city) => `Horas en tu zona horaria (${city}).`,
  quarterNames: ["Luna nueva", "Cuarto creciente", "Luna llena", "Cuarto menguante"],
  fullMoons: {
    byMonth: [
      "Luna del Lobo", "Luna de Nieve", "Luna del Gusano", "Luna Rosa",
      "Luna de las Flores", "Luna de Fresa", "Luna del Ciervo", "Luna del Esturión",
      "Luna de la Cosecha", "Luna del Cazador", "Luna del Castor", "Luna Fría",
    ],
    corn: "Luna del Maíz",
    blue: "Luna Azul",
    supermoon: "superluna",
    eclipse: {
      penumbral: "eclipse lunar penumbral",
      partial: "eclipse lunar parcial",
      total: "eclipse lunar total",
    },
    about,
  },
  calendarFile: (y) => `Añadir las fases de ${y} a tu calendario (.ics)`,
  firstWeekday: 1,
  // Intl writes "jue, 7 de enero"; the comma after the weekday reads wrong.
  phaseTime: (date, time) => `${date.replace(",", "")}, ${time} h`,
  monthYear: (m, y) => `${m} de ${y}`,
  datesLabel: "Fechas de las fases",
  calendarsLabel: "Calendarios lunares por año",
  languagesLabel: "Idiomas",
  ui,
  closeLabel: "Cerrar",
  printStatus: {
    sending: "Enviando…",
    sent: "Gracias, ya estás en la lista.",
    failed: "No se ha podido enviar. Inténtalo de nuevo.",
  },
  availableIn: "Disponible en español",
  fullOn: (days, m) => `luna llena ${onDays(days, m)}`,
  blueMoon: "(luna azul)",
  newOn: (days, m) => `luna nueva ${onDays(days, m)}`,
  home: {
    title: "Fase lunar hoy — Luna 3D en tiempo real y calendario lunar",
    description:
      "La fase de la Luna de hoy en una Luna 3D en tiempo real creada con imágenes de la NASA, hacia dónde mirar desde tu ubicación y un calendario lunar con la fase de cada día.",
    heading: "La fase lunar de hoy y un calendario lunar día a día",
    intro:
      "Un modelo 3D de la Luna en tiempo real con la fase y la libración reales de este momento, creado con imágenes del Lunar Reconnaissance Orbiter de la NASA. Si compartes tu ubicación, también muestra a qué altura está la Luna, hacia dónde mirar y las horas de salida y puesta.",
  },
  year: (y) => ({
    title: `Calendario lunar ${y} — Fases de la luna, luna llena y luna nueva`,
    description: `Todas las lunas llenas, lunas nuevas y cuartos de ${y} con fecha y hora, y un calendario con una Luna 3D para cada día, creada con imágenes de la NASA.`,
    heading: `Fases de la luna ${y}`,
    intro: `Todas las lunas nuevas, cuartos crecientes, lunas llenas y cuartos menguantes de ${y}. Cada día del año tiene su propia Luna 3D iluminada; elige cualquier día para ver la Luna tal como se ve desde tu ubicación.`,
  }),
  month: (m, y, summary) => ({
    title: `Calendario lunar ${m} ${y}: fases de la luna y luna llena`,
    description: `${capitalize(m)} de ${y}: ${summary ? `${summary}. ` : ""}Todas las fases con su hora y una Luna 3D para cada día, con imágenes de la NASA.`,
    heading: `Fases de la luna en ${m} de ${y}`,
    intro: `Luna nueva, cuarto creciente, luna llena y cuarto menguante de ${m} de ${y}, y una Luna 3D para cada día del mes.`,
  }),
};
