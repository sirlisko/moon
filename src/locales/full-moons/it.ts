import type { AboutFullMoons } from "./types.js";

export const it: AboutFullMoons = {
  byMonth: [
    "La luna piena di gennaio, chiamata così per l'ululato dei lupi nel cuore dell'inverno. Si pensa che il nome sia inglese e che siano stati i coloni a portarlo in Nord America.",
    "La luna piena di febbraio, chiamata così per le abbondanti nevicate di questo periodo in Nord America.",
    "La luna piena di marzo. Di solito si dice che prenda il nome dai lombrichi che escono quando il terreno disgela, ma un resoconto degli anni Sessanta del Settecento parla di larve che spuntano dalla corteccia degli alberi.",
    "La luna piena di aprile, che prende il nome dal phlox rosa, un fiore selvatico che sboccia in Nord America a inizio primavera. La Luna non diventa rosa.",
    "La luna piena di maggio, chiamata così per i fiori che sbocciano in Nord America in primavera.",
    "La luna piena di giugno, che prende il nome dalle fragole che maturano in Nord America in questo mese. Il colore della Luna non c'entra.",
    "La luna piena di luglio, chiamata così per i nuovi palchi che crescono ai cervi maschi in questo periodo.",
    "La luna piena di agosto, che prende il nome dallo storione, un grande pesce un tempo abbondante in questo periodo nei Grandi Laghi del Nord America.",
    "La luna piena più vicina all'equinozio di settembre; in alcuni anni cade a ottobre. Alla sua luce i contadini potevano continuare il raccolto.",
    "La luna piena di ottobre, che prende il nome dalla stagione della caccia: la selvaggina era ben nutrita e si faceva scorta di carne per l'inverno.",
    "La luna piena di novembre, che prende il nome dai castori del Nord America. Secondo alcuni perché in questo periodo finiscono di preparare le tane per l'inverno, secondo altri perché era la stagione in cui si catturavano con le trappole.",
    "La luna piena di dicembre, chiamata così per il freddo dell'inverno nordamericano. Il nome è attribuito ai Mohawk, un popolo nativo americano.",
  ],
  corn: "La luna piena di settembre negli anni in cui la Luna del Raccolto cade a ottobre. Prende il nome dal mais, che in Nord America matura in questo mese.",
  blue: "La seconda luna piena nello stesso mese, che capita ogni due o tre anni. Non è davvero blu. Un tempo il nome indicava la terza di quattro lune piene in una stagione: il significato di oggi nasce dall'errore di una rivista nel 1946.",
  origin: "Questi nomi vengono dalle tradizioni dei nativi americani, dei coloni e dell'Europa, e sono diventati popolari grazie agli almanacchi statunitensi. In italiano sono traduzioni.",
  supermoon: "Una luna piena che capita quando la Luna è vicina al punto della sua orbita più prossimo alla Terra.",
  supermoonSize: (km, percent) =>
    `A ${km} di distanza, questa appare circa il ${percent}% più grande di una luna piena media: a occhio è difficile accorgersene.`,
  eclipse: {
    penumbral: "La Luna attraversa la parte esterna e più tenue dell'ombra della Terra e si scurisce così poco che è facile non accorgersene.",
    partial: "Una parte della Luna attraversa la zona più scura dell'ombra della Terra, che sembra darle un morso. Si vede ovunque la Luna sia sopra l'orizzonte in quel momento.",
    total: "Tutta la Luna entra nell'ombra della Terra e diventa rossastra, illuminata solo dalla luce del Sole che ha attraversato la nostra atmosfera. Si vede ovunque la Luna sia sopra l'orizzonte in quel momento.",
  },
};
