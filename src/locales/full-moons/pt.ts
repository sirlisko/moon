import type { AboutFullMoons } from "./types.js";

export const pt: AboutFullMoons = {
  byMonth: [
    "A lua cheia de janeiro, assim chamada por causa do uivo dos lobos no auge do inverno do hemisfério norte. Acredita-se que o nome seja inglês e tenha sido levado para a América do Norte pelos colonos.",
    "A lua cheia de fevereiro, assim chamada por causa da muita neve que cai na América do Norte nessa época.",
    "A lua cheia de março. Costuma-se dizer que o nome vem das minhocas que aparecem quando o solo descongela, mas um relato da década de 1760 fala de larvas que saem da casca das árvores.",
    "A lua cheia de abril, que deve seu nome ao flox rosa, uma flor silvestre que floresce na América do Norte no início da primavera. A Lua não fica rosa.",
    "A lua cheia de maio, assim chamada por causa das flores que se abrem na primavera da América do Norte.",
    "A lua cheia de junho, que deve seu nome aos morangos que amadurecem na América do Norte nesse mês. Não tem nada a ver com a cor da Lua.",
    "A lua cheia de julho, assim chamada por causa das novas galhadas que crescem nos cervos machos nessa época.",
    "A lua cheia de agosto, que deve seu nome ao esturjão, um peixe grande que antes era abundante nessa época nos Grandes Lagos da América do Norte.",
    "A lua cheia mais próxima do equinócio de setembro; em alguns anos, cai em outubro. À sua luz, os agricultores podiam continuar a colheita.",
    "A lua cheia de outubro, que deve seu nome à temporada de caça: os animais estavam bem alimentados e as pessoas estocavam carne para o inverno do hemisfério norte.",
    "A lua cheia de novembro, que deve seu nome aos castores da América do Norte. Uns dizem que é porque nessa época eles terminam de preparar as tocas para o inverno; outros, porque era a temporada de capturá-los com armadilhas.",
    "A lua cheia de dezembro, assim chamada por causa do frio do inverno norte-americano. O nome é atribuído aos mohawks, um povo indígena da América do Norte.",
  ],
  corn: "A lua cheia de setembro nos anos em que a Lua da Colheita cai em outubro. Deve seu nome ao milho, que amadurece nesse mês na América do Norte.",
  blue: "A segunda lua cheia de um mesmo mês, o que acontece a cada dois ou três anos. Ela não é azul de verdade. Antes, o nome indicava a terceira de quatro luas cheias em uma estação; o significado atual vem do erro de uma revista em 1946.",
  origin: "Esses nomes vêm de tradições indígenas norte-americanas, coloniais e europeias, e ficaram populares graças aos almanaques dos Estados Unidos. Em português, são traduções.",
  supermoon: "Uma lua cheia que acontece quando a Lua está perto do ponto da sua órbita mais próximo da Terra.",
  supermoonSize: (km, percent) =>
    `A ${km}, esta parece cerca de ${percent}% maior do que uma lua cheia média, uma diferença difícil de notar a olho nu.`,
  eclipse: {
    penumbral: "A Lua atravessa a parte externa e mais tênue da sombra da Terra e escurece tão pouco que é fácil não perceber.",
    partial: "Parte da Lua atravessa a região mais escura da sombra da Terra, que parece tirar uma mordida dela. É visível em qualquer lugar onde a Lua esteja acima do horizonte nesse momento.",
    total: "A Lua inteira entra na sombra da Terra e fica avermelhada, iluminada apenas pela luz do Sol que atravessou a nossa atmosfera. É visível em qualquer lugar onde a Lua esteja acima do horizonte nesse momento.",
  },
};
