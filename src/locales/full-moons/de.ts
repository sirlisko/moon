import type { AboutFullMoons } from "./types.js";

export const de: AboutFullMoons = {
  byMonth: [
    "Der Vollmond im Januar, benannt nach dem Heulen der Wölfe mitten im Winter. Der Name stammt vermutlich aus England und kam mit Siedlern nach Nordamerika.",
    "Der Vollmond im Februar, benannt nach dem vielen Schnee, der um diese Zeit in Nordamerika fällt.",
    "Der Vollmond im März. Meist heißt es, er sei nach den Regenwürmern benannt, die beim Auftauen des Bodens hervorkommen; ein Bericht aus den 1760er-Jahren spricht dagegen von Larven, die aus der Baumrinde kommen.",
    "Der Vollmond im April, benannt nach dem rosa Phlox, einer Wildblume, die in Nordamerika im zeitigen Frühjahr blüht. Der Mond selbst wird nicht rosa.",
    "Der Vollmond im Mai, benannt nach den Blumen, die im Frühling in Nordamerika blühen.",
    "Der Vollmond im Juni, benannt nach den Erdbeeren, die in diesem Monat in Nordamerika reif werden. Mit der Farbe des Mondes hat das nichts zu tun.",
    "Der Vollmond im Juli, benannt nach den Böcken, den männlichen Hirschen, denen um diese Zeit ein neues Geweih wächst.",
    "Der Vollmond im August, benannt nach dem Stör, einem großen Fisch, den es früher um diese Zeit in den Großen Seen Nordamerikas reichlich gab.",
    "Der Vollmond, der der Tagundnachtgleiche im September am nächsten liegt; in manchen Jahren fällt er in den Oktober. In seinem Licht konnten die Bauern die Ernte weiter einbringen.",
    "Der Vollmond im Oktober, benannt nach der Jagdzeit: Das Wild war gut genährt, und man legte Fleischvorräte für den Winter an.",
    "Der Vollmond im November, benannt nach den Bibern Nordamerikas. Die einen sagen, weil sie um diese Zeit ihre Burgen winterfest machen, die anderen, weil man sie in dieser Zeit mit Fallen fing.",
    "Der Vollmond im Dezember, benannt nach der Kälte des nordamerikanischen Winters. Der Name wird den Mohawk zugeschrieben, einem indigenen Volk Nordamerikas.",
  ],
  corn: "Der Vollmond im September in den Jahren, in denen der Erntemond in den Oktober fällt. Benannt ist er nach dem Mais, der in diesem Monat in Nordamerika reif wird.",
  blue: "Der zweite Vollmond in einem Monat, was alle zwei bis drei Jahre vorkommt. Blau ist er nicht. Früher bezeichnete der Name den dritten von vier Vollmonden in einer Jahreszeit; die heutige Bedeutung geht auf den Fehler einer Zeitschrift von 1946 zurück.",
  origin: "Diese Namen stammen aus Traditionen der indigenen Völker Nordamerikas, der Kolonisten und Europas und wurden durch US-Almanache bekannt. Auf Deutsch sind es meist Übersetzungen.",
  supermoon: "Ein Vollmond, bei dem der Mond nahe dem erdnächsten Punkt seiner Bahn steht.",
  supermoonSize: (km, percent) =>
    `In ${km} Entfernung wirkt dieser etwa ${percent}\u00a0% größer als ein durchschnittlicher Vollmond; mit bloßem Auge ist das kaum zu erkennen.`,
  eclipse: {
    penumbral: "Der Mond wandert durch den schwachen äußeren Teil des Erdschattens und wird nur so wenig dunkler, dass man es leicht übersieht.",
    partial: "Ein Teil des Mondes wandert durch den dunklen inneren Teil des Erdschattens; es sieht aus, als wäre ein Stück abgebissen. Zu sehen ist das überall, wo der Mond in diesem Moment über dem Horizont steht.",
    total: "Der ganze Mond taucht in den Erdschatten ein und färbt sich rötlich, weil ihn nur noch Sonnenlicht erreicht, das durch unsere Atmosphäre gegangen ist. Zu sehen ist das überall, wo der Mond in diesem Moment über dem Horizont steht.",
  },
};
