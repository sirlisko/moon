import type { AboutFullMoons } from "./types.js";

export const fr: AboutFullMoons = {
  byMonth: [
    "La pleine lune de janvier, nommée d'après le hurlement des loups au cœur de l'hiver. Le nom serait anglais et aurait été apporté en Amérique du Nord par les colons.",
    "La pleine lune de février, nommée d'après la neige qui tombe en abondance à cette période en Amérique du Nord.",
    "La pleine lune de mars. On dit souvent qu'elle doit son nom aux vers de terre qui sortent quand le sol dégèle, mais un récit des années 1760 parle de larves qui sortent de l'écorce des arbres.",
    "La pleine lune d'avril, qui doit son nom au phlox rose, une fleur sauvage qui fleurit en Amérique du Nord au début du printemps. La Lune, elle, ne devient pas rose.",
    "La pleine lune de mai, nommée d'après les fleurs qui éclosent au printemps en Amérique du Nord.",
    "La pleine lune de juin, qui doit son nom aux fraises qui mûrissent ce mois-ci en Amérique du Nord. Rien à voir avec la couleur de la Lune.",
    "La pleine lune de juillet, nommée d'après les nouveaux bois qui poussent aux cerfs mâles à cette période.",
    "La pleine lune d'août, qui doit son nom à l'esturgeon, un grand poisson autrefois abondant à cette période dans les Grands Lacs d'Amérique du Nord.",
    "La pleine lune la plus proche de l'équinoxe de septembre\u00a0; certaines années, elle tombe en octobre. À sa lumière, les agriculteurs pouvaient continuer à rentrer les récoltes.",
    "La pleine lune d'octobre, qui doit son nom à la saison de la chasse\u00a0: le gibier était bien nourri et on faisait des réserves de viande pour l'hiver.",
    "La pleine lune de novembre, qui doit son nom aux castors d'Amérique du Nord. Selon les uns, parce qu'ils finissent alors de préparer leurs huttes pour l'hiver\u00a0; selon les autres, parce que c'était la saison où on les piégeait.",
    "La pleine lune de décembre, nommée d'après le froid de l'hiver nord-américain. Le nom est attribué aux Mohawks, un peuple autochtone d'Amérique du Nord.",
  ],
  corn: "La pleine lune de septembre, les années où la Lune des moissons tombe en octobre. Elle doit son nom au maïs, qui mûrit ce mois-ci en Amérique du Nord.",
  blue: "La deuxième pleine lune d'un même mois, ce qui arrive tous les deux ou trois ans. Elle n'est pas vraiment bleue. Le nom désignait autrefois la troisième de quatre pleines lunes dans une saison\u00a0; le sens actuel vient de l'erreur d'un magazine en 1946.",
  origin: "Ces noms viennent de traditions amérindiennes, coloniales et européennes, et se sont répandus grâce aux almanachs américains. En français, ce sont surtout des traductions.",
  supermoon: "Une pleine lune qui a lieu quand la Lune est proche du point de son orbite le plus près de la Terre.",
  supermoonSize: (km, percent) =>
    `À ${km}, celle-ci paraît environ ${percent}\u00a0% plus grande qu'une pleine lune moyenne, une différence difficile à voir à l'œil nu.`,
  eclipse: {
    penumbral: "La Lune traverse la partie extérieure et la plus pâle de l'ombre de la Terre et s'assombrit si peu qu'on peut facilement ne rien remarquer.",
    partial: "Une partie de la Lune traverse la zone la plus sombre de l'ombre de la Terre, qui semble en croquer un morceau. L'éclipse est visible partout où la Lune est au-dessus de l'horizon à ce moment-là.",
    total: "La Lune entre tout entière dans l'ombre de la Terre et devient rougeâtre, éclairée seulement par la lumière du Soleil qui a traversé notre atmosphère. L'éclipse est visible partout où la Lune est au-dessus de l'horizon à ce moment-là.",
  },
};
