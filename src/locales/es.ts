import { capitalize } from "./text.js";
import type { Locale } from "./types.js";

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
  timeZoneNote: "Horas en horario peninsular español.",
  quarterNames: ["Luna nueva", "Cuarto creciente", "Luna llena", "Cuarto menguante"],
  datesLabel: "Fechas de las fases",
  closeLabel: "Cerrar",
  availableIn: "Disponible en español",
  fullOn: (d) => `luna llena el ${d}`,
  newOn: (d) => `luna nueva el ${d}`,
  home: {
    title: "Fase lunar hoy — Luna 3D en directo y calendario lunar",
    description:
      "La fase de la luna de hoy en una Luna 3D en directo creada con imágenes de la NASA, hacia dónde mirar desde tu ubicación y un calendario lunar con la fase de cada día.",
    heading: "La fase lunar de hoy y un calendario con la luna de cada día",
    intro:
      "Un modelo 3D de la Luna en directo con la fase y la libración reales de esta noche, creado con imágenes del Lunar Reconnaissance Orbiter de la NASA. Si compartes tu ubicación, también muestra a qué altura está la Luna, hacia dónde mirar y las horas de salida y puesta.",
  },
  year: (y) => ({
    title: `Calendario lunar ${y} — Fases de la luna, luna llena y luna nueva`,
    description: `Todas las lunas llenas, lunas nuevas y cuartos de ${y} con fecha y hora, junto a un calendario 3D con la luna de cada día creada con imágenes de la NASA.`,
    heading: `Fases de la luna ${y}`,
    intro: `Todas las lunas nuevas, cuartos crecientes, lunas llenas y cuartos menguantes de ${y}. Cada día del año aparece como su propia luna 3D iluminada; abre cualquier día para ver la Luna tal como se verá desde donde estás.`,
  }),
  month: (m, y, summary) => ({
    title: `Fases de la luna ${m} ${y} — Luna llena y luna nueva`,
    description: `${capitalize(m)} de ${y}: ${summary ? `${summary}. ` : ""}Todas las fases con su hora y una Luna 3D para cada día, con imágenes de la NASA.`,
    heading: `Fases de la luna en ${m} de ${y}`,
    intro: `Luna nueva, cuarto creciente, luna llena y cuarto menguante de ${m} de ${y}, con cada día del mes como su propia Luna 3D.`,
  }),
};
