import { capitalize } from "./text.js";
import type { Locale } from "./types.js";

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
  timeZoneNote: "Horário de Brasília.",
  quarterNames: ["Lua nova", "Quarto crescente", "Lua cheia", "Quarto minguante"],
  datesLabel: "Datas das fases",
  closeLabel: "Fechar",
  availableIn: "Disponível em português",
  fullOn: (d) => `lua cheia em ${d}`,
  newOn: (d) => `lua nova em ${d}`,
  home: {
    title: "Fase da lua hoje — Lua 3D ao vivo e calendário lunar",
    description:
      "A fase da lua de hoje em uma Lua 3D ao vivo feita com imagens da NASA, para onde olhar a partir de onde você está e um calendário lunar com a fase de cada dia.",
    heading: "A fase da lua de hoje e um calendário com a lua de cada dia",
    intro:
      "Um modelo 3D da Lua ao vivo com a fase e a libração reais desta noite, feito com imagens do Lunar Reconnaissance Orbiter da NASA. Se você compartilhar sua localização, ele também mostra a altura da Lua, para onde olhar e os horários em que a Lua nasce e se põe.",
  },
  year: (y) => ({
    title: `Calendário lunar ${y} — Fases da lua, lua cheia e lua nova`,
    description: `Todas as luas cheias, luas novas e quartos de ${y} com data e hora, ao lado de um calendário 3D com a lua de cada dia feito com imagens da NASA.`,
    heading: `Fases da lua ${y}`,
    intro: `Todas as luas novas, quartos crescentes, luas cheias e quartos minguantes de ${y}. Cada dia do ano aparece como uma lua 3D iluminada; abra qualquer dia para ver a Lua como ela vai aparecer de onde você está.`,
  }),
  month: (m, y, summary) => ({
    title: `Fases da lua ${m} ${y} — Lua cheia e lua nova`,
    description: `${capitalize(m)} de ${y}: ${summary ? `${summary}. ` : ""}Todas as fases com horário e uma Lua 3D para cada dia, com imagens da NASA.`,
    heading: `Fases da lua em ${m} de ${y}`,
    intro: `Lua nova, quarto crescente, lua cheia e quarto minguante em ${m} de ${y}, com cada dia do mês como uma Lua 3D.`,
  }),
};
