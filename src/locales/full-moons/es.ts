import type { AboutFullMoons } from "./types.js";

export const es: AboutFullMoons = {
  byMonth: [
    "La luna llena de enero, llamada así por el aullido de los lobos en pleno invierno del hemisferio norte. Se cree que el nombre es inglés y que lo llevaron a Norteamérica los colonos.",
    "La luna llena de febrero, llamada así por la mucha nieve que cae en Norteamérica en esta época.",
    "La luna llena de marzo. Suele decirse que debe su nombre a las lombrices que salen cuando el suelo se deshiela, pero un relato de la década de 1760 habla de larvas que salen de la corteza de los árboles.",
    "La luna llena de abril, que debe su nombre al flox rosa, una flor silvestre que florece en Norteamérica a principios de la primavera. La Luna no se vuelve rosa.",
    "La luna llena de mayo, llamada así por las flores que se abren en Norteamérica en primavera.",
    "La luna llena de junio, que debe su nombre a las fresas que maduran en Norteamérica este mes. No tiene nada que ver con el color de la Luna.",
    "La luna llena de julio, llamada así por las astas nuevas que les crecen a los ciervos machos en esta época.",
    "La luna llena de agosto, que debe su nombre al esturión, un pez grande que antes abundaba en esta época en los Grandes Lagos de Norteamérica.",
    "La luna llena más cercana al equinoccio de septiembre; algunos años cae en octubre. Con su luz, los agricultores podían seguir recogiendo la cosecha.",
    "La luna llena de octubre, que debe su nombre a la temporada de caza: los animales estaban bien alimentados y se hacía acopio de carne para el invierno del hemisferio norte.",
    "La luna llena de noviembre, que debe su nombre a los castores de Norteamérica. Unos dicen que es porque en esta época terminan de preparar sus madrigueras para el invierno; otros, porque era la temporada de cazarlos con trampas.",
    "La luna llena de diciembre, llamada así por el frío del invierno norteamericano. El nombre se atribuye a los mohawk, un pueblo indígena de Norteamérica.",
  ],
  corn: "La luna llena de septiembre en los años en que la Luna de la Cosecha cae en octubre. Debe su nombre al maíz, que en Norteamérica madura este mes.",
  blue: "La segunda luna llena de un mismo mes, algo que ocurre cada dos o tres años. No es azul de verdad. Antes el nombre designaba la tercera de cuatro lunas llenas en una estación; el significado actual viene del error de una revista en 1946.",
  origin: "Estos nombres vienen de tradiciones de los pueblos indígenas de Norteamérica, de los colonos y de Europa, y se hicieron populares gracias a los almanaques estadounidenses. En español son traducciones.",
  supermoon: "Una luna llena que se produce cuando la Luna está cerca del punto de su órbita más próximo a la Tierra.",
  supermoonSize: (km, percent) =>
    `A ${km}, esta se ve alrededor de un ${percent}\u00a0% más grande que una luna llena media, algo difícil de notar a simple vista.`,
  eclipse: {
    penumbral: "La Luna atraviesa la parte exterior y más tenue de la sombra de la Tierra y se oscurece tan poco que es fácil no darse cuenta.",
    partial: "Una parte de la Luna atraviesa la zona más oscura de la sombra de la Tierra, que parece darle un mordisco. Se ve en cualquier lugar donde la Luna esté sobre el horizonte en ese momento.",
    total: "Toda la Luna entra en la sombra de la Tierra y se vuelve rojiza, iluminada solo por la luz del Sol que ha atravesado nuestra atmósfera. Se ve en cualquier lugar donde la Luna esté sobre el horizonte en ese momento.",
  },
};
