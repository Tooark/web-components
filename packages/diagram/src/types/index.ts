// Tipos públicos do @tooark/diagram: o modelo do desenho (`spec`), o destaque (`highlight`), os rótulos e as opções
// do engine.

import type { ArkThemeSelected } from "@tooark/tokens";

/** Tema do diagrama: `auto` segue o `color-scheme` da página. */
export type ArkDiagramTheme = "auto" | "light" | "dark";

/** Idiomas com dicionário próprio; `custom` usa só o `locale-json`, por cima do inglês. */
export type ArkDiagramLang = "en" | "pt" | "es" | "custom";

/** Sentido da seta de uma aresta. */
export type ArkDiagramEdgeDirection = "forward" | "both" | "none";

/** Traçado de uma aresta: reto (direto, ou em linha reta entre os pontos da rota) ou só com trechos horizontais e verticais, de quina em ângulo reto. */
export type ArkDiagramEdgeRouting = "straight" | "orthogonal";

/** O que se seleciona, foca e recebe o ponteiro: um nó ou uma aresta. */
export type ArkDiagramItemKind = "node" | "edge";

/** Zona: um retângulo que agrupa nós e outras zonas (conta, região, rede, sub-rede...). */
export type ArkDiagramZone = {
  /** Identificador único entre as zonas. */
  id: string;
  /** Rótulo no canto superior esquerdo. */
  label: string;
  /** Canto superior esquerdo, nas unidades do `viewBox`. */
  x: number;
  /** Canto superior esquerdo, nas unidades do `viewBox`. */
  y: number;
  /** Largura, nas unidades do `viewBox`. */
  width: number;
  /** Altura, nas unidades do `viewBox`. */
  height: number;
  /** Id da zona que contém esta; dá a hierarquia ao texto acessível e põe esta zona por cima dela no desenho. */
  parent?: string;
  /** Categoria livre do app (letras, números e hífen), colorida por `--ark-diagram-category-<categoria>`. */
  category?: string;
  /** Texto extra para quem usa leitor de tela. */
  description?: string;
};

/** Nó: um retângulo com rótulo, sublinha opcional e ícone opcional. */
export type ArkDiagramNode = {
  /** Identificador único entre os nós; é o `id` de `selected` e dos eventos. */
  id: string;
  /** Rótulo principal; cortado com reticências quando não cabe, inteiro no nome acessível. */
  label: string;
  /** Segunda linha, menor. */
  sublabel?: string;
  /** Canto superior esquerdo, nas unidades do `viewBox`. A partir do centro: `cx - width / 2` (`DIAGRAM_NODE_SIZE` num nó sem tamanho). */
  x: number;
  /** Canto superior esquerdo, nas unidades do `viewBox`. A partir do centro: `cy - height / 2`. */
  y: number;
  /** Largura. Padrão: 128. */
  width?: number;
  /** Altura. Padrão: 56. */
  height?: number;
  /** Id da zona onde o nó está. */
  zone?: string;
  /** Categoria livre do app, como a da zona. */
  category?: string;
  /** URL de imagem do ícone: http(s), caminho relativo ou `data:image/*`; qualquer outra é ignorada. */
  icon?: string;
  /** Até 4 caracteres ("ALB", "ECS") num selo na cor da categoria, no lugar do ícone. É enfeite: o leitor de tela não o lê. */
  tag?: string;
  /** Texto extra para quem usa leitor de tela. */
  description?: string;
};

/** Aresta: liga dois nós, com rótulo e rota opcionais. */
export type ArkDiagramEdge = {
  /** Identificador único entre as arestas. */
  id: string;
  /** Id do nó de origem. */
  from: string;
  /** Id do nó de destino. */
  to: string;
  /** Rótulo no meio do trajeto, com fundo. */
  label?: string;
  /** Rota: pontos intermediários, em ordem, nas unidades do `viewBox`. Retos, a linha vai direto de um ao outro; ortogonais, com uma quina entre dois pontos desalinhados. */
  points?: Array<[number, number]>;
  /** Traçado desta aresta; sem ele, o `edge-routing` do diagrama. */
  routing?: ArkDiagramEdgeRouting;
  /** Clique e foco desta aresta (com `interactive`); sem ele, o `selectable-edges` do diagrama. */
  selectable?: boolean;
  /** Texto extra para quem usa leitor de tela. */
  description?: string;
  /** Seta. Padrão: "forward". */
  direction?: ArkDiagramEdgeDirection;
  /** Traço tracejado. Padrão: false. */
  dashed?: boolean;
  /** Categoria livre do app, como a do nó. */
  category?: string;
};

/** O desenho inteiro. Coordenadas absolutas, nas unidades do `viewBox` (`0 0 width height`). */
export type ArkDiagramSpec = {
  /** Largura do `viewBox`. */
  width: number;
  /** Altura do `viewBox`. */
  height: number;
  /** Zonas. A que declara o `parent` fica por cima dele; entre as outras vale a ordem da lista (ver `inferDiagramZones`). */
  zones?: ArkDiagramZone[];
  /** Nós. */
  nodes: ArkDiagramNode[];
  /** Arestas. */
  edges?: ArkDiagramEdge[];
};

/** Destaque de um passo: ids acesos e ids com falha. Com algum id, o resto esmaece. */
export type ArkDiagramHighlight = {
  /** Nós acesos. */
  nodes?: string[];
  /** Arestas acesas, com o ponto animado. */
  edges?: string[];
  /** Zonas acesas; com alguma, as outras zonas esmaecem. */
  zones?: string[];
  /** Nós com falha: cor de perigo e um ícone, nunca só a cor. */
  failedNodes?: string[];
  /** Arestas com falha: tracejadas, na cor de perigo, sem animação. */
  failedEdges?: string[];
};

/** `detail` do `ark-select`: o item selecionado, ou `id: null` quando a seleção foi limpa (com o `kind` do que saiu). */
export type ArkDiagramSelectDetail = { id: string | null; kind: ArkDiagramItemKind | null };

/** `detail` do `ark-hover`: o item sob o ponteiro ou com o foco, ou `id` e `kind` nulos quando nenhum. */
export type ArkDiagramHoverDetail = { id: string | null; kind: ArkDiagramItemKind | null };

/** Textos do diagrama (nome padrão, descrição gerada, estados). `{from}`, `{to}`, `{zone}` e `{list}` são trocados. */
export type ArkDiagramLabels = {
  /** Nome do diagrama quando o app não dá um. */
  diagram: string;
  /** Título da lista de zonas na descrição. */
  zones: string;
  /** Título da lista de nós na descrição. */
  nodes: string;
  /** Título da lista de conexões na descrição. */
  connections: string;
  /** Onde está um nó ou uma zona: "em {zone}". */
  inside: string;
  /** Conexão com seta: "{from} para {to}". */
  connection: string;
  /** Conexão nos dois sentidos. */
  connectionBoth: string;
  /** Conexão sem seta. */
  connectionNone: string;
  /** Conexões que saem de um nó interativo: "Envia para {list}". */
  sendsTo: string;
  /** Conexões que chegam a um nó interativo: "Recebe de {list}". */
  receivesFrom: string;
  /** Conexões sem seta de um nó interativo: "Conecta a {list}". */
  connectsTo: string;
  /** Estado aceso. */
  active: string;
  /** Estado com falha. */
  failed: string;
  /** Nó selecionado, na descrição gerada sem `interactive`. */
  selected: string;
};

/** Opções do engine imperativo (`createDiagram`). */
export type ArkDiagramOptions = {
  /** O desenho. Sem ele, nada é desenhado. */
  spec?: ArkDiagramSpec | null;
  /** Ids acesos e com falha. */
  highlight?: ArkDiagramHighlight | null;
  /** Id do nó selecionado. */
  selected?: string | null;
  /** Id da aresta selecionada (vence o `selected`: a seleção é uma só). */
  selectedEdge?: string | null;
  /** Traçado das arestas que não dizem o próprio. Padrão: "straight". */
  edgeRouting?: ArkDiagramEdgeRouting;
  /** Arestas clicáveis e focáveis (com `interactive`), salvo as que dizem o contrário. Padrão: false. */
  selectableEdges?: boolean;
  /** Nós focáveis e selecionáveis por mouse e teclado. Padrão: false. */
  interactive?: boolean;
  /** Com `interactive`, clique, Enter ou Espaço no item selecionado limpa a seleção, e o clique na área vazia também. Padrão: false. */
  clearable?: boolean;
  /** Em quantas linhas o rótulo de um nó pode quebrar antes de ser cortado, até onde a altura do nó dá. Padrão: 1. */
  labelLines?: number;
  /** Menor escala do desenho: `0.8` não deixa o SVG com menos de 80% da largura do `spec`, e o contêiner rola quando ele não cabe. Sem ele, o desenho encolhe até caber. */
  minScale?: number | null;
  /** Ao trocar o `highlight`, rola o contêiner até os nós acesos (com `minScale`). Padrão: false. */
  followHighlight?: boolean;
  /** Ponto animado nas arestas acesas (nada com movimento reduzido). Padrão: true. */
  flow?: boolean;
  /** Padrão: "auto". */
  theme?: ArkDiagramTheme;
  /** Textos; os que faltam vêm do inglês. */
  labels?: Partial<ArkDiagramLabels>;
  /** `data-testid` do SVG; as partes recebem o mesmo valor com sufixo. */
  testid?: string | null;
  /** Seleção feita pelo usuário (clique, Enter, Espaço, Esc), de um nó ou de uma aresta. */
  onSelect?: (detail: ArkDiagramSelectDetail) => void;
  /** O item sob o ponteiro ou com o foco mudou. */
  onHover?: (detail: ArkDiagramHoverDetail) => void;
};

/** Instância devolvida por `createDiagram`. */
export type ArkDiagramInstance = {
  /** O `<svg>` desenhado. */
  readonly svg: SVGSVGElement;
  /**
   * Id do nó com a descrição gerada, para o `aria-describedby` do contêiner. Com `interactive` ela só traz as zonas
   * acesas ou com texto extra (o resto está nos botões), e fica vazia sem nenhuma.
   */
  readonly descriptionId: string;
  /** Troca o desenho (redesenha tudo e devolve o foco ao mesmo nó). */
  setSpec(spec: ArkDiagramSpec | null): void;
  /** Troca o destaque (só os estados mudam). */
  setHighlight(highlight: ArkDiagramHighlight | null): void;
  /** Troca o nó selecionado, sem chamar `onSelect`; `null` só limpa se o selecionado é um nó. */
  setSelected(id: string | null): void;
  /** Troca a aresta selecionada, sem chamar `onSelect`; `null` só limpa se a selecionada é uma aresta. */
  setSelectedEdge(id: string | null): void;
  /** Troca o traçado das arestas que não dizem o próprio. */
  setEdgeRouting(routing: ArkDiagramEdgeRouting): void;
  /** Liga ou desliga o clique das arestas que não dizem o próprio. */
  setSelectableEdges(selectable: boolean): void;
  /** Liga ou desliga a interação. */
  setInteractive(interactive: boolean): void;
  /** Liga ou desliga limpar a seleção pelo item selecionado e pela área vazia. */
  setClearable(clearable: boolean): void;
  /** Troca em quantas linhas o rótulo de um nó pode quebrar. */
  setLabelLines(lines: number): void;
  /** Troca a menor escala do desenho; `null` volta a encolher até caber. */
  setMinScale(scale: number | null): void;
  /** Liga ou desliga rolar até os nós acesos. */
  setFollowHighlight(follow: boolean): void;
  /** Liga ou desliga o ponto animado. */
  setFlow(flow: boolean): void;
  /** Troca o tema. */
  setTheme(theme: ArkDiagramTheme): void;
  /** Troca os textos. */
  setLabels(labels: Partial<ArkDiagramLabels>): void;
  /** Troca o `data-testid`. */
  setTestId(testid: string | null): void;
  /** Tema aplicado, depois de resolver `auto`. */
  resolvedTheme(): ArkThemeSelected;
  /** Foca o nó (só com `interactive`); `false` se ele não existe. */
  focusNode(id: string): boolean;
  /** Foca a aresta (só se ela é clicável); `false` se ela não existe ou não é. */
  focusEdge(id: string): boolean;
  /** Remove o desenho e os listeners. */
  destroy(): void;
};
