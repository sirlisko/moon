import { pt as about } from "./full-moons/pt.js";
import { capitalize, joinList } from "./text.js";
import type { Locale } from "./types.js";
import { pt as ui } from "./ui/pt.js";

// "em 1º e 31 de maio"
const onDays = (days: number[], month: string) =>
  `em ${joinList("pt-BR", days.map((d) => (d === 1 ? "1º" : String(d))))} de ${month}`;

export const pt: Locale = {
  code: "pt",
  lang: "pt-BR",
  ogLocale: "pt_BR",
  homePath: "/fase-da-lua-hoje/",
  section: "fases-da-lua",
  monthSlugs: [
    "janeiro", "fevereiro", "marco", "abril", "maio", "junho",
    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
  ],
  timeZone: "America/Sao_Paulo",
  timeZoneNote: "Horário de Brasília (BRT).",
  localTimeNote: (city) => `Horários no seu fuso horário (${city}).`,
  quarterNames: ["Lua nova", "Quarto crescente", "Lua cheia", "Quarto minguante"],
  fullMoons: {
    byMonth: [
      "Lua do Lobo", "Lua da Neve", "Lua da Minhoca", "Lua Rosa",
      "Lua das Flores", "Lua de Morango", "Lua dos Cervos", "Lua do Esturjão",
      "Lua da Colheita", "Lua do Caçador", "Lua do Castor", "Lua Fria",
    ],
    corn: "Lua do Milho",
    blue: "Lua Azul",
    supermoon: "superlua",
    eclipse: {
      penumbral: "eclipse lunar penumbral",
      partial: "eclipse lunar parcial",
      total: "eclipse lunar total",
    },
    about,
  },
  calendarFile: (y) => `Adicionar as fases de ${y} à sua agenda (.ics)`,
  firstWeekday: 0,
  firstDay: "1º",
  phaseTime: (date, time) => `${date} às ${time}`,
  monthYear: (m, y) => `${m} de ${y}`,
  datesLabel: "Datas e horários das fases",
  calendarsLabel: "Calendários lunares por ano",
  languagesLabel: "Idiomas",
  ui,
  closeLabel: "Fechar",
  printStatus: {
    sending: "Enviando…",
    sent: "Obrigado! Seu e-mail está na lista.",
    failed: "Não foi possível enviar. Tente novamente.",
  },
  availableIn: "Disponível em português",
  fullOn: (days, m) => `lua cheia ${onDays(days, m)}`,
  blueMoon: "(lua azul)",
  newOn: (days, m) => `lua nova ${onDays(days, m)}`,
  home: {
    title: "Fase da lua hoje: qual é a lua de hoje? Lua 3D e calendário lunar",
    description:
      "A fase da Lua de hoje em uma Lua 3D em tempo real feita com imagens da NASA, onde encontrar a Lua no céu da sua cidade e um calendário lunar com a fase de cada dia.",
    heading: "A fase da lua de hoje e um calendário lunar dia a dia",
    intro:
      "Um modelo 3D da Lua em tempo real com a fase e a libração reais deste momento, feito com imagens do Lunar Reconnaissance Orbiter da NASA. Se você compartilhar sua localização, ele também mostra a altura da Lua no céu, para onde olhar e o horário do nascer e do pôr da Lua.",
  },
  year: (y) => ({
    title: `Calendário lunar ${y} — Fases da lua, lua cheia e lua nova`,
    description: `Todas as luas cheias, luas novas, quartos crescentes e minguantes de ${y} com data e hora, e um calendário com a Lua 3D de cada dia, feito com imagens da NASA.`,
    heading: `Fases da lua em ${y}`,
    intro: `Todas as luas novas, quartos crescentes, luas cheias e quartos minguantes de ${y}. Cada dia do ano aparece como uma Lua 3D iluminada; toque em qualquer dia para ver como a Lua aparece no seu céu.`,
  }),
  month: (m, y, summary) => ({
    title: `Fases da lua ${m} ${y}: lua cheia, lua nova e calendário lunar`,
    description: `${capitalize(m)} de ${y}: ${summary ? `${summary}. ` : ""}Todas as fases com horário e uma Lua 3D para cada dia, com imagens da NASA.`,
    heading: `Fases da lua em ${m} de ${y}`,
    intro: `Lua nova, quarto crescente, lua cheia e quarto minguante em ${m} de ${y}, com uma Lua 3D para cada dia do mês.`,
  }),
};
