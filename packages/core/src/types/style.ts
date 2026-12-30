// Primitivas de design vêm de @tooark/tokens (reexportadas para compatibilidade).
import type {
  ArkCodeHighlighter,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkStyleVariant,
  ArkTheme,
  ArkThemeSelected
} from "@tooark/tokens";

// Reexporta tipos primitivos de design do pacote @tooark/tokens.
export type { ArkIntent, ArkRounded, ArkSize, ArkStyleVariant, ArkTheme, ArkThemeSelected };

// Exports types globais (específicos de comportamento de componente)

/** Rigidez do encaixe do carrossel: "mandatory" sempre encaixa, "proximity" só quando o slide está perto. */
export type ArkCarouselSnap = "mandatory" | "proximity";

/** Tipo do toast, que define o ícone e a cor do card. */
export type ArkToastType = "default" | "success" | "info" | "warning" | "error" | "loading";

/** Canto da tela onde a pilha de toasts é ancorada. */
export type ArkToastPosition =
  "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

// Exports types específicos do componente button

/** Papel do botão no formulário, como o type do <button> nativo. */
export type ArkButtonType = "button" | "submit" | "reset";

/** Aparência do botão: uma variante de estilo ou um intent semântico. */
export type ArkButtonVariant = ArkIntent | ArkStyleVariant;

/** Feedback do resultado no botão: nada, check de sucesso ou alerta de erro. */
export type ArkButtonStatus = "idle" | "success" | "error";

/** `detail` de `ark-navigate` do ark-button com `href`: o destino do link, repetido em `value` como no ark-nav-item. */
export type ArkButtonNavigateDetail = { href: string; value: string };

// Exports types específicos do componente datepicker

/**
 * Idioma dos rótulos dos componentes; "custom" usa as strings fornecidas em locale-json. Um componente sem `lang`
 * usa o de `setArkLocale()`, senão "en".
 */
export type ArkLang = "en" | "pt" | "es" | "custom";

/** Nome anterior de ArkLang, mantido por compatibilidade. */
export type ArkDatepickerLang = ArkLang;

/** Nível (h1 a h6) do título próprio de ark-card, ark-dialog, ark-drawer e ark-empty. */
export type ArkHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

// Exports types específicos do componente avatar

/** Forma do ark-avatar. */
export type ArkAvatarShape = "circle" | "square";

/** Preenchimento do ark-avatar: fundo suave com texto na cor, ou fundo na cor com texto claro ou escuro. */
export type ArkAvatarVariant = "soft" | "solid";

/** Props de estilo do ark-avatar. */
export type ArkAvatarStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Diâmetro na escala de espaçamento (1.5 a 4 rem). Padrão: "md" (2.5 rem). */
  size?: ArkSize;
  /** Círculo ou quadrado de cantos arredondados. Padrão: "circle". */
  shape?: ArkAvatarShape;
  /** Cor CSS própria: texto e fundo suave (em `solid`, fundo e texto preto ou branco). Padrão: a do intent primary. */
  color?: string;
  /** Preenchimento. Padrão: "soft". */
  variant?: ArkAvatarVariant;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

// Exports types específicos do componente badge

/** Preenchimento do badge: fundo suave, sólido ou só contorno. */
export type ArkBadgeVariant = "soft" | "solid" | "outline";

/** Tamanho do badge; é um rótulo inline, por isso só os três menores. */
export type ArkBadgeSize = "xs" | "sm" | "md";

/** Props de estilo do ark-badge. */
export type ArkBadgeStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Intenção semântica de cor. Padrão: "neutral". */
  intent?: ArkIntent;
  /** Preenchimento. Padrão: "soft". */
  variant?: ArkBadgeVariant;
  /** Tamanho; a altura vem da fonte e do padding, não do token de controle. Padrão: "md". */
  size?: ArkBadgeSize;
  /** Raio dos cantos. Padrão: "full". */
  rounded?: ArkRounded;
  /** Qualquer cor CSS no lugar do intent: texto, fundo suave e contorno (em `solid`, fundo e texto preto ou branco). */
  color?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Botão de remover no fim ("Remover {texto}"), que emite `ark-remove`; tirar o badge é do app. */
  removable?: boolean;
  /** Idioma do rótulo do botão de remover. Padrão: o de setArkLocale(), ou "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos de estilo do componente button

/** Props de estilo e comportamento do ark-button. */
export type ArkButtonStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Aparência: variante de estilo ou intent. Padrão: "primary". */
  variant?: ArkButtonVariant;
  /** Intenção semântica de cor. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Altura do controle via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da borda. Padrão: "md" ("full" com iconOnly gera um botão circular). */
  rounded?: ArkRounded;
  /** Mostra o spinner, marca aria-busy e bloqueia o clique. */
  loading?: boolean;
  /** Feedback do resultado: "success" ou "error" trocam o glifo (loading vence). Padrão: "idle". */
  status?: ArkButtonStatus;
  /** Texto anunciado ao leitor de tela (announce do core) quando status vira success ou error. Sem ele, nada é dito. */
  statusLabel?: string;
  /** Botão quadrado, com min-width igual ao token de tamanho. */
  iconOnly?: boolean;
  /** Ocupa toda a largura disponível. */
  fullWidth?: boolean;
  /** Vira link: um <a> esticado cobre o host e recebe o foco. */
  href?: string;
  /** Alvo do link; "_blank" ganha rel="noopener noreferrer" automaticamente. */
  target?: string;
  /** Com href, baixa em vez de navegar: true (ou "") usa o nome da URL, uma string define o nome do arquivo. */
  download?: boolean | string;
  /** Cor de fundo CSS custom, com precedência sobre variant/intent. */
  color?: string;
  /** Cor do texto CSS custom, usada junto de color. */
  textColor?: string;
};

// Exports types específicos do componente command-palette

/** Props de estilo do ark-command-palette. */
export type ArkCommandPaletteStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /**
   * Idioma do placeholder padrão (`search`) e da mensagem de vazio (`noResults`).
   * Padrão: o de `setArkLocale()`, senão "en".
   */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo do ark-command-item. */
export type ArkCommandItemStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
};

// Exports types específicos do componente copy-button

/** Props de estilo do ark-copy-button: o subconjunto do ark-button que faz sentido num botão de copiar. */
export type ArkCopyButtonStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Aparência: variante de estilo ou intent. Padrão: "primary". */
  variant?: ArkButtonVariant;
  /** Intenção semântica de cor. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Altura do controle via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da borda. Padrão: "md". */
  rounded?: ArkRounded;
  /** Mostra o spinner, marca aria-busy e bloqueia o clique. */
  loading?: boolean;
  /** Só o ícone, quadrado; o rótulo copiar/copiado vai para aria-label e title. */
  iconOnly?: boolean;
  /** Ocupa toda a largura disponível. */
  fullWidth?: boolean;
  /** Cor de fundo CSS custom, com precedência sobre variant/intent. */
  color?: string;
  /** Cor do texto CSS custom, usada junto de color. */
  textColor?: string;
  /** Idioma das strings copy/copied. Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente checkbox

/** Aparência do ark-checkbox e do ark-radio: o controle com o rótulo, ou um cartão com borda. */
export type ArkChoiceVariant = "default" | "card";

/** Props de estilo e comportamento do ark-checkbox. */
export type ArkCheckboxStyleOptions = {
  /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. `null` volta a esse. */
  defaultChecked?: boolean | null;
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Intenção semântica de cor da caixa marcada. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Tamanho da caixa e do rótulo, na escala de espaçamento (a caixa é um glifo, não um controle de altura). Padrão: "md". */
  size?: ArkSize;
  /** Marcado. */
  checked?: boolean;
  /** Estado misto (aria-checked="mixed", traço no lugar do check); o próximo clique o limpa. */
  indeterminate?: boolean;
  /** `card` faz do host um cartão com borda, marcado pelo intent, com o `helper` como descrição. Padrão: "default". */
  variant?: ArkChoiceVariant;
  /** Marcar é obrigatório: o envio do formulário para na caixa desmarcada. Padrão: desligado. */
  required?: boolean;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Estado de erro (cores de danger e aria-invalid), com ou sem mensagem. */
  error?: boolean;
  /** Mensagem de erro, no lugar do helper. */
  errorMessage?: string;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

// Exports types específicos do componente radio

/** Props de estilo e comportamento do ark-radio. */
export type ArkRadioStyleOptions = {
  /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. `null` volta a esse. */
  defaultChecked?: boolean | null;
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Intenção semântica de cor da opção marcada. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Tamanho da opção e do rótulo, na escala de espaçamento. Padrão: "md". */
  size?: ArkSize;
  /** Marcado; marcar um desmarca os outros do mesmo `name`. */
  checked?: boolean;
  /** `card` faz do host um cartão com borda, marcado pelo intent, com o `helper` como descrição. Padrão: "default". */
  variant?: ArkChoiceVariant;
};

// Exports types específicos dos componentes de marca de escopo (mark, color-swatches, shape-picker)

/** Formas do ark-mark. */
export type ArkMarkShape =
  "circle" | "square" | "triangle" | "diamond" | "star" | "hexagon" | "cross" | "pentagon" | "moon" | "asterisk";

/** Props de estilo do ark-mark. */
export type ArkMarkStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Forma desenhada. Padrão: "circle". */
  shape?: ArkMarkShape;
  /** Cor CSS da forma. Padrão: a cor do texto ao redor (currentColor). */
  color?: string;
  /** Lado do SVG: número em px ou comprimento CSS. Padrão: 16. */
  size?: number | string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Uma amostra de cor do ark-color-swatches. */
export type ArkColorSwatch = {
  /** Nome acessível da amostra. */
  name: string;
  /** Cor CSS da amostra e valor publicado em `change`. */
  value: string;
};

/** Props de estilo do ark-color-swatches. */
export type ArkColorSwatchesStyleOptions = {
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. `null` volta a esse. */
  defaultValue?: string | null;
  /** Propagado como data-testid ao host e sufixado nas amostras. */
  testid?: string;
  /** Nome com que a cor selecionada vai ao `FormData` do formulário; no `reset` volta o valor inicial. Padrão: fora do formulário. */
  name?: string;
  /** Diâmetro das amostras na escala de espaçamento (1 a 2.5 rem). Padrão: "md" (1.5 rem). */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Props de estilo do ark-shape-picker. */
export type ArkShapePickerStyleOptions = {
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. `null` volta a esse. */
  defaultValue?: string | null;
  /** Propagado como data-testid ao host e sufixado nas opções. */
  testid?: string;
  /** Nome com que a forma selecionada vai ao `FormData` do formulário; no `reset` volta o valor inicial. Padrão: fora do formulário. */
  name?: string;
  /** Cor CSS em que as formas são desenhadas. Padrão: a cor do texto ao redor. */
  color?: string;
  /** Tamanho das opções na escala de espaçamento. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma dos nomes das formas (rótulos acessíveis). Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente kv-editor

/** Formato do modo em massa do ark-kv-editor: `chave:valor` por linha ou um array JSON com todos os campos. */
export type ArkKvBulkFormat = "lines" | "json";

/** Uma linha do ark-kv-editor. */
export type ArkKvRow = {
  /** Identidade estável da linha (o componente gera uma quando falta). */
  id: string;
  key: string;
  value: string;
  /** Linha ativa; desativada continua na lista, apagada e prefixada por `#` no modo em massa (lines). */
  enabled: boolean;
  /** Descrição, editável na coluna que o atributo `description` liga. */
  description?: string;
  /** Tipo do valor, escolhido na coluna que o atributo `types` liga; define o `type` do campo de valor. */
  type?: string;
  /** Segredo (cadeado fechado, coluna que o atributo `secret` liga): o valor fica mascarado como senha. */
  secret?: boolean;
};

/** O que o ark-kv-editor entrega a `valueField` ao criar a célula de valor de uma linha. */
export type ArkKvValueFieldContext = {
  /** A linha (cópia), com o valor atual. */
  row: ArkKvRow;
  /** Tipo efetivo do valor (o da coluna de tipos, ou o da linha); vazio é texto. */
  type: string;
  /** Tamanho do editor, para a célula acompanhar a altura dos outros campos. */
  size: ArkSize;
};

/**
 * Cria a célula de valor de uma linha no lugar do ark-input (um campo com autocomplete de variáveis, por exemplo).
 * O elemento expõe `value` (texto) e emite `input` ou `change` a cada edição; `null` mantém o ark-input na linha.
 */
export type ArkKvValueField = (context: ArkKvValueFieldContext) => HTMLElement | null | undefined;

/** Props de estilo do ark-kv-editor. */
export type ArkKvEditorStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Formato do modo em massa: "lines" (`chave:valor` por linha) ou "json" (array com todos os campos). Padrão: "lines". */
  bulkFormat?: ArkKvBulkFormat;
  /** Tamanho dos controles compostos (checkbox, inputs, botões). Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /**
   * Idioma dos rótulos (add, bulkEdit, tableEdit, entries, noEntries, deleteRow, type, secret).
   * Padrão: o de `setArkLocale()`, senão "en".
   */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente pagination

/** O que o ark-pagination publica em `ark-page-change`. */
export type ArkPageChangeDetail = {
  /** Página atual, a partir de 1. */
  page: number;
  /** Itens por página. */
  pageSize: number;
  /** Total de páginas. */
  pageCount: number;
};

/** Props de estilo do ark-pagination. */
export type ArkPaginationStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Altura dos botões via token --ark-size-* e tamanho do texto. Padrão: "md". */
  size?: ArkSize;
  /** Intenção semântica de cor da página atual e do anel de foco. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /**
   * Idioma dos rótulos (pagination, previousPage, nextPage, pageNumber, pageOf, perPage, rangeOf).
   * Padrão: o de `setArkLocale()`, senão "en".
   */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente data-view

/**
 * Um registro do ark-data-view: qualquer objeto. O índice é `any` para uma `interface` do app ser aceita sem cast (um
 * índice `unknown` só aceita type aliases).
 */
// biome-ignore lint/suspicious/noExplicitAny: só um índice `any` aceita interfaces do app como registro
export type ArkDataViewRow = Record<string, any>;

/** Identidade de um registro: o valor do campo `row-key`, ou a posição em `rows` quando o campo falta. */
export type ArkDataViewKey = string | number;

/** Apresentação dos registros: tabela ou cards. */
export type ArkDataViewLayout = "table" | "cards";

/** Valor do atributo `view`: uma apresentação fixa, ou "auto" (cards quando o componente fica estreito). */
export type ArkDataViewView = ArkDataViewLayout | "auto";

/** Quem ordena, filtra e pagina: o componente ("client") ou o app, a cada `ark-query-change` ("server"). */
export type ArkDataViewMode = "client" | "server";

/** Sentido de uma ordenação. */
export type ArkDataViewSortDirection = "asc" | "desc";

/** Ordenação atual do ark-data-view; no atributo `sort` é "chave:asc" ou "chave:desc". */
export type ArkDataViewSort = {
  /** `key` da coluna ordenada. */
  key: string;
  direction: ArkDataViewSortDirection;
};

/** O que o ark-data-view entrega ao `render` de uma coluna. */
export type ArkDataViewCellContext<Row extends object = ArkDataViewRow> = {
  /** O registro, o mesmo objeto recebido em `rows`. */
  row: Row;
  /** A coluna que está sendo desenhada. */
  column: ArkDataViewColumn<Row>;
  /** Valor do campo `column.key` no registro. */
  value: unknown;
  /** Posição do registro em `rows`. */
  index: number;
  /** Onde a célula vai aparecer, para o conteúdo poder mudar entre tabela e card. */
  view: ArkDataViewLayout;
};

/** Uma coluna do ark-data-view: um campo do registro, na tabela e/ou no card. */
export type ArkDataViewColumn<Row extends object = ArkDataViewRow> = {
  /** Campo do registro; aceita caminho com ponto ("address.city"). Também identifica a coluna em `sort`. */
  key: string;
  /** Cabeçalho na tabela e rótulo do campo no card. */
  label: string;
  /** Cabeçalho clicável que ordena por este campo. Padrão: false. */
  sortable?: boolean;
  /** O campo entra na busca do modo "client". Padrão: true. */
  searchable?: boolean;
  /** Alinhamento do cabeçalho e das células na tabela. Padrão: "left". */
  align?: "left" | "center" | "right";
  /** Largura da coluna na tabela (comprimento CSS). Padrão: automática. */
  width?: string;
  /** A célula da tabela é o cabeçalho da linha (`<th scope="row">`), o campo que identifica o registro. Padrão: false. */
  rowHeader?: boolean;
  /** Onde o campo aparece. Padrão: "both". */
  show?: "both" | ArkDataViewLayout;
  /** Colunas da grade do card que o campo ocupa, limitado a `card-columns`. Padrão: 1. */
  cardSpan?: number;
  /** "title" leva o campo ao cabeçalho do card, sem rótulo. Padrão: "field". */
  cardRole?: "title" | "field";
  /** Rótulo visível acima do valor no card; `false` deixa só para o leitor de tela. Padrão: true. */
  cardLabel?: boolean;
  /**
   * Conteúdo próprio da célula (propriedade JS): um nó (um ark-avatar, duas linhas de texto), um texto ou um número.
   * `null` ou `undefined` mantém o valor do campo como texto. Método, e não propriedade, para colunas tipadas com o
   * registro do app serem aceitas onde o tipo é o registro genérico.
   */
  render?(context: ArkDataViewCellContext<Row>): Node | string | number | null | undefined;
  /** Comparador próprio da ordenação no modo "client" (crescente; o componente inverte no decrescente). */
  compare?(a: Row, b: Row): number;
};

/** O que o ark-data-view entrega a `cardRender`. */
export type ArkDataViewCardContext<Row extends object = ArkDataViewRow> = {
  /** O registro, o mesmo objeto recebido em `rows`. */
  row: Row;
  /** Posição do registro em `rows`. */
  index: number;
};

/**
 * Desenha o corpo inteiro de um card no lugar da grade de campos. `null` ou `undefined` mantém a grade naquele card.
 * A caixa de seleção, a alça de reordenar e o clique continuam do componente. Tirado de um método (parâmetros
 * bivariantes), para uma função tipada com o registro do app ser aceita onde o tipo é o registro genérico.
 */
export type ArkDataViewCardRender<Row extends object = ArkDataViewRow> = {
  render(context: ArkDataViewCardContext<Row>): Node | string | number | null | undefined;
}["render"];

/**
 * Destaque de um registro (`rowIntent`): o intent do fundo e da faixa da linha ou do card, ou `null`/`undefined` sem
 * destaque. Tirado de um método (parâmetros bivariantes), como `ArkDataViewCardRender`.
 */
export type ArkDataViewRowIntent<Row extends object = ArkDataViewRow> = {
  intent(row: Row): ArkIntent | null | undefined;
}["intent"];

/**
 * Texto do destaque (`rowIntentLabel`), lido pelo leitor de tela antes do cabeçalho da linha (ou do card); a cor
 * sozinha não diz nada a quem não a vê. Só vale nos registros com intent.
 */
export type ArkDataViewRowIntentLabel<Row extends object = ArkDataViewRow> = {
  label(row: Row): string | null | undefined;
}["label"];

/** Opções do ark-code-block. */
export type ArkCodeBlockStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** O código, como texto (nunca HTML). */
  code?: string;
  /** Linguagem passada ao `highlight`. */
  language?: string;
  /** Nome do arquivo, no cabeçalho. */
  filename?: string;
  /** Números de linha. */
  lineNumbers?: boolean;
  /** Linhas destacadas, como "1,3-5". */
  highlightLines?: string;
  /** Quebra as linhas longas em vez de rolar na horizontal. */
  wrap?: boolean;
  /** Altura máxima antes de rolar (comprimento CSS). */
  maxHeight?: string;
  /** Botão de copiar no cabeçalho. */
  copy?: boolean;
  /** Idioma do botão de copiar e do nome da área que rola. Padrão: o de setArkLocale(), ou "en". */
  lang?: ArkLang;
  /** JSON com strings próprias, trocadas chave a chave por cima do idioma. */
  localeJson?: string;
  /** Realçador: `(code, language) => trechos` (propriedade JS); `@tooark/code/highlight` monta um. */
  highlight?: ArkCodeHighlighter | null;
};

/** Consulta atual do ark-data-view: o que o app envia ao servidor no modo "server". */
export type ArkDataViewQuery = {
  /** Página atual, a partir de 1. */
  page: number;
  /** Itens por página; 0 sem paginação. */
  pageSize: number;
  /** Ordenação, ou `null` sem nenhuma. */
  sort: ArkDataViewSort | null;
  /** Texto da busca; vazio sem busca. */
  search: string;
};

/** Detalhe de `ark-query-change`: a consulta inteira e o que mudou nela. */
export type ArkDataViewQueryChangeDetail = ArkDataViewQuery & {
  reason: "page" | "page-size" | "sort" | "search";
};

/** Detalhe de `ark-view-change`: a apresentação que o usuário escolheu. */
export type ArkDataViewViewChangeDetail = {
  view: ArkDataViewLayout;
};

/** Detalhe de `ark-row-click`. */
export type ArkDataViewRowClickDetail<Row extends object = ArkDataViewRow> = {
  row: Row;
  key: ArkDataViewKey;
  /** Posição do registro em `rows`. */
  index: number;
};

/** Detalhe de `ark-selection-change`. */
export type ArkDataViewSelectionChangeDetail<Row extends object = ArkDataViewRow> = {
  /** Chaves selecionadas, na ordem em que foram marcadas; no modo "server" inclui as de outras páginas. */
  selected: ArkDataViewKey[];
  /** Os registros selecionados entre os que estão em `rows`. */
  rows: Row[];
};

/** Detalhe de `ark-reorder`. */
export type ArkDataViewReorderDetail<Row extends object = ArkDataViewRow> = {
  /** Chave do registro movido. */
  key: ArkDataViewKey;
  /** Posição de origem em `rows`. */
  from: number;
  /** Posição de destino em `rows`. */
  to: number;
  /** `rows` na ordem nova. */
  rows: Row[];
};

/** Props de estilo e comportamento do ark-data-view. */
export type ArkDataViewStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Densidade: texto e padding das células, e o tamanho dos controles compostos. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /**
   * Idioma dos rótulos (busca, ordenação, seleção, reordenar, vazio e os da paginação).
   * Padrão: o de `setArkLocale()`, senão "en".
   */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
  /** Apresentação ao carregar; a escolha do usuário no seletor reescreve o atributo. Padrão: "auto". */
  view?: ArkDataViewView;
  /** Esconde o seletor de visualização do canto; `view` continua decidindo a apresentação. Padrão: false. */
  noViewSelector?: boolean;
  /** Largura do componente, em px, abaixo da qual "auto" mostra cards. Padrão: 640. */
  breakpoint?: number;
  /** Quem ordena, filtra e pagina. Padrão: "client". */
  mode?: ArkDataViewMode;
  /** Colunas da grade de campos de cada card, de 1 a 4. Padrão: 2. */
  cardColumns?: number;
};

// Exports types específicos do componente kbd

/** Props de estilo do ark-kbd. */
export type ArkKbdStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Altura mínima e texto da tecla, na escala de espaçamento. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

// Exports types específicos do componente status-dot

/** Props de estilo do ark-status-dot. */
export type ArkStatusDotStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Cor do ponto. Padrão: "neutral". */
  intent?: ArkIntent;
  /** Diâmetro na escala de espaçamento (0.375 a 1 rem). Padrão: "md" (0.625 rem). */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

// Exports types específicos do componente split-pane

/** Eixo dos painéis do ark-split-pane. */
export type ArkSplitPaneDirection = "horizontal" | "vertical";

/** Props de estilo do ark-split-pane. */
export type ArkSplitPaneStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas alças. */
  testid?: string;
  /** Painéis lado a lado (horizontal) ou empilhados (vertical). Padrão: "horizontal". */
  direction?: ArkSplitPaneDirection;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do rótulo acessível das alças (`resize`). Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente spinner

/** Props de estilo do ark-spinner. */
export type ArkSpinnerStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Diâmetro na escala de espaçamento (0.75 a 2 rem). Padrão: "md" (1.25 rem). */
  size?: ArkSize;
  /** Cor pelo intent. Padrão: herda a cor do texto ao redor. */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do rótulo para leitores de tela (string `loading`). Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo e comportamento do ark-switch. */
export type ArkSwitchStyleOptions = {
  /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. `null` volta a esse. */
  defaultChecked?: boolean | null;
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Intenção semântica de cor do trilho ligado. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Tamanho do switch, que tem tabela de proporções própria. Padrão: "md". */
  size?: ArkSize;
  /** Estado ligado. */
  checked?: boolean;
  /** Mostra os rótulos de estado dentro do trilho. */
  labels?: boolean;
  /** Texto do estado ligado quando labels está ativo. Padrão: "ON". */
  labelOn?: string;
  /** Texto do estado desligado quando labels está ativo. Padrão: "OFF". */
  labelOff?: string;
  /** Mostra os ícones de check/cruz no polegar. */
  icons?: boolean;
  /** Cor CSS custom do trilho ligado, com precedência sobre intent. */
  color?: string;
  /** Lado do rótulo visível (os filhos) em relação ao trilho: "start" põe o texto antes. Padrão: "end". */
  labelPosition?: "start" | "end";
  /** Dica abaixo do rótulo, que descreve o trilho por aria-describedby. */
  helper?: string;
  /** Ligar é obrigatório: o envio do formulário para no interruptor desligado. Padrão: desligado. */
  required?: boolean;
  /** Estado de erro (cores de danger e aria-invalid), com ou sem mensagem. */
  error?: boolean;
  /** Mensagem de erro, no lugar do helper. */
  errorMessage?: string;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

/** Props de estilo e comportamento do ark-toggle. */
/** Aparência do ark-toggle: um botão (ou segmento, no grupo) ou um chip, a pílula que colore ao pressionar. */
export type ArkToggleVariant = "default" | "chip";

export type ArkToggleStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** `chip` desenha uma pílula que ganha a cor do intent quando pressionada. Padrão: "default". */
  variant?: ArkToggleVariant;
  /** Intenção semântica de cor. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Altura do controle via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Estado pressionado (aria-pressed). */
  pressed?: boolean;
  /** Valor que identifica o item dentro de um ark-toggle-group. */
  value?: string;
};

/** Direção de um grupo de controles (ark-button-group, ark-radio-group). */
export type ArkOrientation = "horizontal" | "vertical";

/** Props de estilo do ark-button-group; variant, intent, size, rounded e theme valem para todos os botões dele. */
export type ArkButtonGroupStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Direção da fila. Padrão: "horizontal". */
  orientation?: ArkOrientation;
  /** Botões separados pelo gap do size, em vez de colados num contorno só. Padrão: colados. */
  spaced?: boolean;
  /** O grupo ocupa a largura disponível e a reparte entre os botões. */
  fullWidth?: boolean;
  /** Aparência gravada em todos os botões. Padrão: cada botão fica com a sua. */
  variant?: ArkButtonVariant;
  /** Intenção de cor gravada em todos os botões. Padrão: cada botão fica com a sua. */
  intent?: ArkIntent;
  /** Altura gravada em todos os botões, e o gap de `spaced`. Padrão: cada botão fica com a sua. */
  size?: ArkSize;
  /** Arredondamento dos cantos de fora do grupo. Padrão: o de cada botão ("md"). */
  rounded?: ArkRounded;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Props de estilo do ark-radio-group; size, intent e theme valem para todos os rádios dele. */
export type ArkRadioGroupStyleOptions = {
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. `null` volta a esse. */
  defaultValue?: string | null;
  /** Propagado como data-testid ao host e sufixado nas partes (`-label`, `-helper`, `-error`). */
  testid?: string;
  /** Direção da lista. Padrão: "vertical". */
  orientation?: ArkOrientation;
  /** Intenção de cor gravada em todos os rádios. Padrão: cada rádio fica com a sua. */
  intent?: ArkIntent;
  /** Tamanho gravado em todos os rádios, e o da legenda. Padrão: cada rádio fica com o seu. */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Aparência gravada em todos os rádios (`card`: cartões). Padrão: cada rádio fica com a sua. */
  variant?: ArkChoiceVariant;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

/** Props de estilo e comportamento do ark-toggle-group. */
export type ArkToggleGroupStyleOptions = {
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. `null` volta a esse. */
  defaultValue?: string | null;
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Nome com que os valores pressionados vão ao `FormData` do formulário; no `reset` volta o valor inicial. Padrão: fora do formulário. */
  name?: string;
  /** `chip` troca a faixa de segmentos por pílulas soltas, gravado nos itens. Padrão: "default". */
  variant?: ArkToggleVariant;
  /** Intenção semântica de cor, propagada aos itens; só dá cor com `variant="chip"`. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Altura dos itens via token --ark-size-*, propagada a eles. Padrão: "md". */
  size?: ArkSize;
  /** Valor selecionado; lista separada por vírgula quando multiple está ativo. */
  value?: string;
  /** Permite mais de um item selecionado. Padrão: seleção exclusiva. */
  multiple?: boolean;
  /** `vertical` empilha os itens numa coluna. Padrão: "horizontal". */
  orientation?: ArkOrientation;
};

/** Evento exibido como marcador num dia do ark-calendar. */
export type ArkCalendarEvent = {
  /** Data do evento em YYYY-MM-DD. */
  date: string;
  /** Texto do evento, mostrado no modo "list" e no title do marcador. */
  label?: string;
  /** Cor CSS custom do marcador; tem precedência sobre intent. */
  color?: string;
  /** Intenção semântica de cor do marcador. Padrão: "primary". */
  intent?: ArkIntent;
};

/** Forma de exibir os eventos de um dia na grade do calendário. */
export type ArkCalendarEventDisplay = "dots" | "count" | "list";

/** Props de estilo e comportamento do ark-calendar. */
export type ArkCalendarStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor da seleção e do dia de hoje. Padrão: "primary". */
  intent?: ArkIntent;
  /** Cor CSS custom de destaque, com precedência sobre intent. */
  accentColor?: string;
  /** Eventos exibidos na grade; equivale ao atributo events em JSON. */
  events?: ArkCalendarEvent[];
  /** Forma de exibir os eventos do dia. Padrão: "dots". */
  eventDisplay?: ArkCalendarEventDisplay;
};

/** Partes editáveis do datepicker, que definem o formato do valor emitido. */
export type ArkDatepickerMode = "datetime" | "date" | "time";

/** Props de estilo e comportamento do ark-datepicker. */
export type ArkDatepickerStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor, repassada aos painéis internos. Padrão: "primary". */
  intent?: ArkIntent;
  /** Cor CSS custom de destaque do calendário interno, com precedência sobre intent. */
  accentColor?: string;
  /** Partes editáveis. Padrão: "datetime", com valor YYYY-MM-DDTHH:mm:ss. */
  mode?: ArkDatepickerMode;
  /** Renderiza campo + popup; sem isso, os painéis ficam inline. */
  input?: boolean;
  /** Texto do campo vazio; só tem efeito com input. */
  placeholder?: string;
  /** Nome no formulário; o valor ISO é submetido por um input hidden. */
  name?: string;
  /**
   * Formato de exibição do campo, com os tokens YYYY MM DD HH mm ss (sensível a maiúsculas). Padrão conforme mode:
   * a data ("MM/DD/YYYY" em en e en-US, "DD/MM/YYYY" nos demais) em "date", a hora ("HH:mm", ou "HH:mm:ss" com
   * seconds) em "time" e as duas separadas por espaço em "datetime".
   */
  format?: string;
  /** Mostra a coluna de segundos e o ss no formato padrão; com ou sem ela, a hora do valor é HH:mm:ss. */
  seconds?: boolean;
  /** Bloqueia a interação no campo e nos painéis. */
  disabled?: boolean;
  /** Eventos repassados ao ark-calendar interno. */
  events?: ArkCalendarEvent[];
  /** Forma de exibição dos eventos, repassada ao ark-calendar interno. Padrão: "dots". */
  eventDisplay?: ArkCalendarEventDisplay;
  /** Passo da coluna de minutos do ark-clock interno. Padrão: 1. */
  stepMinutes?: number;
  /** Exibição das horas no ark-clock interno; o valor continua em 24h. Padrão: "24". */
  hoursFormat?: "24" | "12";
  /** Rótulo visível do campo (um <label for>); só com input. */
  label?: string;
  /** Texto de ajuda abaixo do campo; só com input. */
  helper?: string;
  /** Estado de erro do campo (borda e aria-invalid); só com input. */
  error?: boolean;
  /** Mensagem de erro do campo, no lugar do helper; só com input. */
  errorMessage?: string;
  /** Campo obrigatório na validação nativa do formulário; só com input. */
  required?: boolean;
  /** Com `required`, desenha um asterisco no rótulo do campo; só com input. Padrão: desligado. */
  requiredMark?: boolean;
  /**
   * Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda; só com input. Padrão:
   * desligado, e só o texto digitado que não virou valor é falado, sem o nome.
   */
  announceError?: boolean;
  /** Campo só leitura: o texto não muda e o popup não abre; só com input. */
  readonly?: boolean;
  /** Altura e fonte do campo pelo token --ark-size-*; só com input. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento do campo; só com input. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Autocompletar do navegador no campo; só com input. */
  autocomplete?: string;
  /** O campo ocupa a largura do contêiner; só com input. */
  fullWidth?: boolean;
  /**
   * Um texto digitado que não vira valor fica no campo, em erro e com a mensagem à vista, e segura o envio do formulário
   * até ser corrigido; só com input. Padrão: desligado, o campo volta ao último valor.
   */
  keepInvalid?: boolean;
};

/** Detalhe do `ark-invalid` do ark-datepicker: o texto digitado que não virou valor e por quê. */
export type ArkDatepickerInvalidDetail = {
  /** O texto digitado, sem espaços nas pontas. */
  text: string;
  /** "format": não é uma data ou hora no formato do campo; "min" e "max": a data passa desse limite. */
  reason: "format" | "min" | "max";
  /** A frase dita ao leitor de tela, no idioma do componente, pronta para o app mostrar. */
  message: string;
};

/** Modo de visualização da agenda. */
export type ArkSchedulerView = "week" | "day" | "month" | "agenda";

/** Evento posicionado na grade do ark-scheduler. */
export type ArkSchedulerEvent = {
  /** Identificador devolvido em ark-event-click. */
  id?: string;
  /** Título mostrado no bloco do evento. */
  title: string;
  /** Início: "YYYY-MM-DDTHH:mm" (ou "YYYY-MM-DD" quando allDay). */
  start: string;
  /** Fim; ausente equivale a 1 hora após o início. */
  end?: string;
  /** Evento de dia inteiro: vai para a faixa acima da grade de horas. */
  allDay?: boolean;
  /** Local mostrado junto do título quando há espaço no bloco. */
  location?: string;
  /** Cor CSS custom; tem precedência sobre intent. */
  color?: string;
  /** Intenção semântica de cor do bloco. Padrão: o intent do ark-scheduler. */
  intent?: ArkIntent;
};

/** Props de estilo e comportamento do ark-scheduler. */
export type ArkSchedulerStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor dos eventos sem cor própria; a linha de agora é sempre danger. Padrão: "primary". */
  intent?: ArkIntent;
  /** Visualização atual, sincronizada ao trocar pelo seletor. Padrão: "week". */
  view?: ArkSchedulerView;
  /** Data de referência em YYYY-MM-DD, sincronizada ao navegar. */
  date?: string;
  /** Eventos da agenda; equivale ao atributo events em JSON. */
  events?: ArkSchedulerEvent[];
  /** Primeira hora visível nas views de horário. Padrão: 0. */
  hourStart?: number;
  /** Última hora visível nas views de horário. Padrão: 24. */
  hourEnd?: number;
  /** Duração de cada faixa da grade em minutos, de 15 a 60. Padrão: 60. */
  slotMinutes?: number;
  /** Exibição das horas na régua. Padrão: "24". */
  hoursFormat?: "24" | "12";
  /** Limita o seletor de views, separadas por vírgula (ex.: "day,week"). */
  views?: string;
};

/** Tipos de campo do ark-input; qualquer outro vira "text". */
export type ArkInputType =
  "text" | "password" | "email" | "number" | "tel" | "url" | "search" | "date" | "time" | "datetime-local";

/** Props de estilo do ark-input. */
export type ArkInputStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor do foco e da borda. Padrão: "primary". */
  intent?: ArkIntent;
  /** Altura do campo via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da borda do campo. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

// Exports types específicos do componente dialog

/** Largura máxima do painel do diálogo. */
export type ArkDialogSize = "sm" | "md" | "lg" | "xl" | "full";

/** Origem de um fechamento do diálogo, publicada em `ark-close`. */
export type ArkDialogCloseReason = "escape" | "backdrop" | "close-button" | "api";

/** Props de estilo do ark-dialog. */
export type ArkDialogStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Largura máxima do painel; "full" ocupa a viewport inteira, sem cantos. Padrão: "md". */
  size?: ArkDialogSize;
  /** Largura própria (comprimento CSS; número vira px): sobrescreve o preset no eixo, limitada à viewport. */
  width?: string | number;
  /** Altura própria (comprimento CSS; número vira px), limitada à viewport. Padrão: a altura do conteúdo. */
  height?: string | number;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do rótulo do botão de fechar. Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
  /** Nível do título próprio criado por `label` (h1 a h6). Padrão: 2. */
  headingLevel?: ArkHeadingLevel;
};

// Exports types específicos do componente drawer

/** Borda onde o ark-drawer encosta. */
export type ArkDrawerSide = "left" | "right" | "top" | "bottom";

/** Modo do ark-drawer: overlay (popover modal com scrim) ou inline (no fluxo da página, só anima). */
export type ArkDrawerMode = "overlay" | "inline";

/** Origem de um fechamento da gaveta, publicada em `ark-close`. */
export type ArkDrawerCloseReason = ArkDialogCloseReason;

/** Props de estilo do ark-drawer. */
export type ArkDrawerStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Borda onde a gaveta encosta e de onde desliza. Padrão: "right". */
  side?: ArkDrawerSide;
  /** overlay (popover modal com scrim) ou inline (no fluxo, só anima). Padrão: "overlay". */
  mode?: ArkDrawerMode;
  /** Preset sm/md/lg (18/24/32 rem de largura; 16/20/28 rem de altura) ou comprimento CSS no eixo da gaveta (número vira px). Padrão: "md". */
  size?: "sm" | "md" | "lg" | (string & {}) | number;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do rótulo do botão de fechar. Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
  /** Nível do título próprio criado por `label` (h1 a h6). Padrão: 2. */
  headingLevel?: ArkHeadingLevel;
};

// Exports types específicos do componente time

/** Formato do ark-time: relativo a agora ("há 3 minutos"), só a data, só a hora ou data e hora. */
export type ArkTimeFormat = "relative" | "date" | "time" | "datetime";

/** Props de estilo do ark-time. */
export type ArkTimeStyleOptions = {
  /** Propagado como data-testid ao host e sufixado no `<time>` (`-value`). */
  testid?: string;
  /** Idioma do Intl, qualquer tag (`pt-BR`, `ja`). Padrão: o de `setArkLocale()`, senão "en". */
  lang?: string;
};

// Exports types específicos do componente tree

/** Seleção do ark-tree: none (só navega e expande), single ou multiple. */
export type ArkTreeSelection = "none" | "single" | "multiple";

/** Ícones dos nós do ark-tree: `files` desenha os próprios (pasta e arquivo), `none` esconde todos. */
export type ArkTreeIcons = "files" | "none";

/** Ícone próprio de um nó do ark-tree, no lugar da escolha automática de `icons="files"`. */
export type ArkTreeItemIcon = "folder" | "file" | "none";

/** Props de estilo do ark-tree, propagadas a cada ark-tree-item. */
export type ArkTreeStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Escala da linha, do texto e dos ícones. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** `files` desenha o ícone próprio de pasta ou arquivo; `none` esconde todos. Padrão: só o `slot="icon"` do app. */
  icons?: ArkTreeIcons;
  /** Cor dos ícones: um intent, `current` (a cor do texto) ou uma cor CSS. Padrão: o token fg-muted. */
  iconColor?: ArkIntent | "current" | (string & {});
};

/** Props de estilo do ark-tree-item; size e theme chegam propagados do ark-tree. */
export type ArkTreeItemStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes (`-row`, `-toggle`, `-check`, `-icon`, `-label`). */
  testid?: string;
  /** Ícone próprio deste nó: folder, file ou none. Padrão: o que o `icons` da árvore escolher. */
  icon?: ArkTreeItemIcon;
};

// Exports types específicos do componente menu

/** Alinhamento do menu em relação ao gatilho. */
export type ArkMenuAlign = "start" | "end";

/** Lado do gatilho onde o menu abre; vira para o outro quando não cabe. */
export type ArkMenuDirection = "down" | "up";

/** Props de estilo do ark-menu, propagadas a cada ark-menu-item e ark-menu-group. */
export type ArkMenuStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Altura dos itens via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Props de estilo do ark-menu-group; size e theme chegam propagados do ark-menu. */
export type ArkMenuGroupStyleOptions = {
  /** Propagado como data-testid ao host e sufixado no rótulo (`-label`). */
  testid?: string;
};

/** Props de estilo do ark-menu-item; size e theme chegam propagados do ark-menu. */
export type ArkMenuItemStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Cor do texto e do hover; "danger" para ações destrutivas. Padrão: cor de texto e hover neutro. */
  intent?: ArkIntent;
};

// Exports types específicos do componente nav

/** Apresentação do ark-nav: coluna lateral, barra horizontal ou barra de abas (ícone sobre o texto). */
export type ArkNavVariant = "sidebar" | "navbar" | "tabbar";

/** Borda da página em que a sidebar encosta; define a borda desenhada e a direção do chevron de recolher. */
export type ArkNavSide = "left" | "right";

/** O que resta da sidebar recolhida: um trilho de ícones ou só o cabeçalho (logo) com o botão de expandir. */
export type ArkNavCollapsible = "rail" | "hidden";

/** Props de estilo do ark-nav, propagadas a cada ark-nav-item e ark-nav-group. */
export type ArkNavStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** sidebar (coluna, recolhível), navbar (barra, ícone ao lado do texto) ou tabbar (abas, ícone sobre o texto). Padrão: "sidebar". */
  variant?: ArkNavVariant;
  /** Borda em que a sidebar encosta. Padrão: "left". */
  side?: ArkNavSide;
  /** Altura dos itens via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Intenção semântica de cor do item atual e do anel de foco. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma dos rótulos internos (recolher, expandir). Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo do ark-nav-item; tamanho, intent e apresentação chegam propagados do ark-nav. */
export type ArkNavItemStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas (link, label). */
  testid?: string;
};

/** Props de estilo do ark-nav-group; tamanho e apresentação chegam propagados do ark-nav. */
export type ArkNavGroupStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas (heading). */
  testid?: string;
};

// Exports types específicos do componente accordion

/** Moldura do ark-accordion: borda e cantos, ou só as divisórias entre as seções. */
export type ArkAccordionVariant = "outline" | "ghost";

/** `detail` do `ark-toggle` de uma ark-accordion-item: o estado novo e o `value` da seção. */
export type ArkAccordionToggleDetail = {
  /** O painel ficou aberto. */
  open: boolean;
  /** O `value` da seção ("" sem ele). */
  value: string;
};

/** Props de estilo do ark-accordion; size, intent, theme e headingLevel valem para todas as seções. */
export type ArkAccordionStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Várias seções abertas ao mesmo tempo. Padrão: uma por vez. */
  multiple?: boolean;
  /** Anima a altura das seções ao abrir e fechar. Padrão: sem animação. */
  animated?: boolean;
  /** Moldura. Padrão: "outline". */
  variant?: ArkAccordionVariant;
  /** Cantos da moldura em `outline`. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Altura dos cabeçalhos via token --ark-size-* e recuo do painel. Padrão: "md". */
  size?: ArkSize;
  /** Intenção de cor do anel de foco dos cabeçalhos. Padrão: "primary". */
  intent?: ArkIntent;
  /** Nível do título de cada seção (1 a 6). Padrão: 3. */
  headingLevel?: ArkHeadingLevel;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Props de estilo do ark-accordion-item; dentro de um ark-accordion, size, intent, theme e headingLevel vêm dele. */
export type ArkAccordionItemStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas (header, trigger, actions). */
  testid?: string;
  /** Texto do cabeçalho, o botão que abre e fecha o painel. */
  heading?: string;
  /** Painel aberto. Padrão: fechado. */
  open?: boolean;
  /** Anima a altura ao abrir e fechar; dentro de um ark-accordion vem dele. Padrão: sem animação. */
  animated?: boolean;
  /** Desabilita o botão do cabeçalho. */
  disabled?: boolean;
  /** Identificador da seção, devolvido no `detail` do `ark-toggle`. */
  value?: string;
  /** Altura do cabeçalho via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Intenção de cor do anel de foco do cabeçalho. Padrão: "primary". */
  intent?: ArkIntent;
  /** Nível do título (1 a 6). Padrão: 3. */
  headingLevel?: ArkHeadingLevel;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

// Exports types específicos do componente tooltip

/** Lado do gatilho onde a dica abre; vira para o oposto quando não cabe. */
export type ArkTooltipSide = "top" | "bottom" | "left" | "right";

/** Props de estilo do ark-tooltip. */
export type ArkTooltipStyleOptions = {
  /** Propagado como data-testid ao host e sufixado no balão. */
  testid?: string;
  /** Lado do gatilho. Padrão: "top". */
  side?: ArkTooltipSide;
  /** Atraso em ms antes de abrir no hover; o foco abre na hora. Padrão: 200. */
  delay?: number;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

// Exports types específicos do componente alert

/** Forma do ark-alert: caixa arredondada ou banner de largura toda com borda inferior. */
export type ArkAlertVariant = "box" | "banner";

/** Live region do ark-alert: role="status" (polite), role="alert" (assertive) ou nenhuma (off). */
export type ArkAlertLive = "polite" | "assertive" | "off";

/** Props de estilo do ark-alert. */
export type ArkAlertStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Intenção semântica de cor (fundo e borda suaves). Padrão: "info". */
  intent?: ArkIntent;
  /** Caixa arredondada ou banner de largura toda. Padrão: "box". */
  variant?: ArkAlertVariant;
  /** Live region. Padrão: "assertive" em warning e danger, "polite" nos demais. */
  live?: ArkAlertLive;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do rótulo do botão de dispensar. Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente card

/** Escala do espaçamento interno do ark-card (padding do host e gap entre as linhas). */
export type ArkCardPadding = "none" | "sm" | "md" | "lg";

/** Props de estilo do ark-card. */
export type ArkCardStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Espaçamento interno: padding do host e gap entre as linhas (0 / 0.75 / 1 / 1.5 rem). Padrão: "md". */
  padding?: ArkCardPadding;
  /** Raio dos cantos. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Nível do título próprio criado por `heading` (h1 a h6). Padrão: 2. */
  headingLevel?: ArkHeadingLevel;
  /** Ações que não cabem quebram em mais linhas em vez de esmagar o título, que não fica mais estreito que a maior palavra. */
  wrapActions?: boolean;
  /** Endereço de um link próprio esticado sobre o card inteiro, nomeado pelo título; emite `ark-navigate`. */
  href?: string;
  /** `target` do link (`_blank` ganha `rel="noopener noreferrer"`). */
  target?: string;
};

// Exports types específicos do componente empty

/** Props de estilo do ark-empty. */
export type ArkEmptyStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Nível do título próprio criado por `heading` (h1 a h6). Padrão: 3. */
  headingLevel?: ArkHeadingLevel;
};

// Exports types específicos do componente file-input

/** Props de estilo do ark-file-input. */
export type ArkFileInputStyleOptions = {
  /** Propagado como data-testid ao input nativo oculto e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor do foco, do botão e do realce ao arrastar. Padrão: "primary". */
  intent?: ArkIntent;
  /** Altura do botão via token --ark-size-* e tamanho dos textos. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da zona de soltar. Padrão: "lg". */
  rounded?: ArkRounded;
  /**
   * Idioma das strings do campo (chooseFile, dropHint, noFile e as de pasta).
   * Padrão: o de `setArkLocale()`, senão "en".
   */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
  /** O `accept` vale também para os arquivos soltos (e para o "todos os arquivos" do seletor). Padrão: desligado. */
  strictAccept?: boolean;
  /** Tamanho máximo de cada arquivo, em bytes; os maiores saem por `ark-reject`. Padrão: sem limite. */
  maxSize?: number;
  /** Entrega os arquivos no `change` e volta vazio, sem lista própria (envio ao escolher). Padrão: desligado. */
  transient?: boolean;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

/** Detalhe do `ark-reject` do ark-file-input: os arquivos recusados e o motivo. */
export type ArkFileRejectDetail = {
  /** Os arquivos que ficaram de fora da seleção. */
  files: File[];
  /** "accept": tipo fora do `accept` (com `strict-accept`); "size": acima do `max-size`. */
  reason: "accept" | "size";
};

// Exports types específicos do componente skeleton

/** Props de estilo do ark-skeleton. */
export type ArkSkeletonStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas barras. */
  testid?: string;
  /** Raio dos cantos. Padrão: o do preset .ark-skeleton (lg). */
  rounded?: ArkRounded;
  /** Cor base própria (qualquer cor CSS) no lugar de muted, para skeletons sobre superfícies coloridas. */
  color?: string;
  /** Proporção do bloco ("16/9", "9/16", "1/1", "16:9" ou número): a altura vem da largura. Ignorado com rows. */
  ratio?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

// Exports types específicos do componente progress

/** Props de estilo do ark-progress. */
/** Forma do ark-progress: a barra ou um anel. */
export type ArkProgressVariant = "bar" | "ring";

export type ArkProgressStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Intenção semântica de cor da barra. Padrão: "primary". */
  intent?: ArkIntent;
  /** Altura do trilho (0.25 a 1 rem), ou o diâmetro do anel, e o tamanho do texto do valor. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** `ring` desenha um anel com o valor no centro. Padrão: "bar". */
  variant?: ArkProgressVariant;
  /** Divide a barra em blocos (2 ou mais), para N de M etapas. Padrão: sem divisão. */
  segments?: number;
  /** Idioma do nome padrão (string `progress`), para a barra sem `label`. Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

// Exports types específicos do componente select

/** Opção do ark-select; `group` agrupa em um <optgroup> com esse rótulo. */
export type ArkSelectOption = {
  /** Valor enviado no formulário e devolvido em `change`. */
  value: string;
  /** Texto exibido. */
  label: string;
  /** Opção presente mas não selecionável. */
  disabled?: boolean;
  /** Rótulo do <optgroup> que agrupa esta opção. */
  group?: string;
  /** Idioma do rótulo quando difere do da página (o nome de um idioma), gravado no `lang` do <option> (WCAG 3.1.2). */
  lang?: string;
};

/** Props de estilo do ark-select. */
export type ArkSelectStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor do foco e da borda. Padrão: "primary". */
  intent?: ArkIntent;
  /** Altura do campo via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da borda do campo. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

// Exports types específicos do componente breadcrumb

/** `detail` do `ark-navigate` de um ark-breadcrumb-item: o destino do link. */
export type ArkBreadcrumbNavigateDetail = {
  /** O `href` do item. */
  href: string;
  /** O mesmo `href`, como num ark-nav-item sem `value`. */
  value: string;
};

/** Props de estilo do ark-breadcrumb; size e intent valem para todos os itens. */
/** Glifo entre os itens do ark-breadcrumb. */
export type ArkBreadcrumbSeparator = "chevron" | "slash" | "dot";

export type ArkBreadcrumbStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Tamanho do texto dos itens. Padrão: "md". */
  size?: ArkSize;
  /** Intenção de cor do anel de foco dos links. Padrão: "primary". */
  intent?: ArkIntent;
  /** Glifo entre os itens: `chevron`, `slash` (/) ou `dot` (·). Padrão: "chevron". */
  separator?: ArkBreadcrumbSeparator;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do nome padrão do landmark. Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo do ark-breadcrumb-item; dentro de um ark-breadcrumb, size e intent vêm dele. */
export type ArkBreadcrumbItemStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas (link, separator). */
  testid?: string;
  /** Tamanho do texto. Padrão: "md". */
  size?: ArkSize;
  /** Intenção de cor do anel de foco do link. Padrão: "primary". */
  intent?: ArkIntent;
};

// Exports types específicos do componente combobox

/** Opção do ark-combobox (atributo `options` em JSON ou propriedade JS). */
export type ArkComboboxOption = {
  /** Valor enviado no formulário e devolvido em `change`. */
  value: string;
  /** Texto exibido no campo e na lista, e comparado com o que a pessoa digita. */
  label: string;
  /** Segunda linha da opção (um e-mail, um código), também usada na busca. */
  description?: string;
  /** Opção presente mas não escolhível. */
  disabled?: boolean;
  /** Idioma do rótulo quando difere do da página (WCAG 3.1.2). */
  lang?: string;
};

/** Filtro da lista: `client` filtra as opções pelo texto digitado; `server` mostra as opções como vêm (o app busca). */
export type ArkComboboxMode = "client" | "server";

/** `detail` do `change` do ark-combobox: o valor escolhido ("" sem escolha) e a opção. */
export type ArkComboboxChangeDetail = {
  /** Valor da opção escolhida ("" quando a escolha foi limpa). */
  value: string;
  /** A opção escolhida, ou `null`. */
  option: ArkComboboxOption | null;
};

/** `detail` do `ark-query` do ark-combobox: o texto digitado. */
export type ArkComboboxQueryDetail = {
  /** O texto do campo depois da tecla. */
  query: string;
};

/** Props de estilo do ark-combobox. */
export type ArkComboboxStyleOptions = {
  /** Propagado como data-testid ao campo e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor do foco e da opção ativa. Padrão: "primary". */
  intent?: ArkIntent;
  /** Altura do campo via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da borda do campo. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

// Exports types específicos do componente tabs

/** Estilo da faixa de abas: sublinhado, chips de filtro ou abas de editor (fecháveis). */
export type ArkTabsVariant = "underline" | "chips" | "editor";

/** Pintura da aba ativa: nenhuma, a versão suave do intent ou o intent sólido com texto de contraste. */
export type ArkTabsFill = "none" | "soft" | "solid";

/** Props de estilo do ark-tabs, propagadas a cada ark-tab. */
export type ArkTabsStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas. */
  testid?: string;
  /** Estilo da faixa. Padrão: "underline". */
  variant?: ArkTabsVariant;
  /** Altura das abas via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Intenção semântica de cor da aba ativa e do anel de foco. Padrão: "primary". */
  intent?: ArkIntent;
  /** Cantos das abas; em editor só o topo. Padrão: "full" em chips, "none" nas outras variantes. */
  rounded?: ArkRounded;
  /** Pintura da aba ativa. Padrão: "soft" em chips, "none" nas outras variantes. */
  fill?: ArkTabsFill;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma dos rótulos internos (fechar aba, não salvo). Padrão: o de `setArkLocale()`, senão "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo do ark-tab; estilo, tamanho e idioma chegam propagados do ark-tabs. */
export type ArkTabStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes internas (close, dirty). */
  testid?: string;
};

/** Marca embaixo da faixa do ark-slider: o valor e, opcional, o texto (sem ele, o valor formatado). */
export type ArkSliderMark = {
  /** Posição da marca, entre `min` e `max`. */
  value: number;
  /** Texto da marca. Padrão: o valor formatado. */
  label?: string;
};

/** Props de estilo e comportamento do ark-slider. */
export type ArkSliderStyleOptions = {
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. `null` volta a esse. */
  defaultValue?: string | null;
  /** Propagado como data-testid ao host e sufixado nas partes (label, track, fill, thumb, marks). */
  testid?: string;
  /** Mínimo. Padrão: 0. */
  min?: number;
  /** Máximo. Padrão: 100. */
  max?: number;
  /** Passo. Padrão: 1. */
  step?: number;
  /** Duas alças, um intervalo; `value` fica "baixo,alto". */
  range?: boolean;
  /** Mostra o valor ao lado do rótulo. */
  showValue?: boolean;
  /** Tamanho da faixa, das alças e do texto. Padrão: "md". */
  size?: ArkSize;
  /** Cor do preenchimento e da borda das alças. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma dos números e dos nomes das alças de um intervalo. Padrão: o de setArkLocale(), ou "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Aparência do ark-stepper: números e rótulos, ou só pontos. */
export type ArkStepperVariant = "numbers" | "dots";

/** Estado de um ark-step. */
export type ArkStepStatus = "incomplete" | "complete" | "error";

/** Props de estilo e comportamento do ark-stepper. */
export type ArkStepperStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes (controls, previous, play, next). */
  testid?: string;
  /** `dots` mostra só pontos (os rótulos ficam para o leitor de tela). Padrão: "numbers". */
  variant?: ArkStepperVariant;
  /** Direção dos passos. Padrão: "horizontal". */
  orientation?: ArkOrientation;
  /** Só os passos concluídos e o seguinte ao atual respondem. */
  linear?: boolean;
  /** Botões de anterior e próximo no fim. */
  controls?: boolean;
  /** Intervalo do avanço automático em ms, com reproduzir e pausar. Padrão: sem avanço automático. */
  autoplayMs?: number;
  /** Tamanho dos indicadores, gravado em cada passo. Padrão: "md". */
  size?: ArkSize;
  /** Cor do passo atual e dos concluídos, gravada em cada passo. Padrão: "primary". */
  intent?: ArkIntent;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma dos nomes ("Passo 3 de 7") e dos controles. Padrão: o de setArkLocale(), ou "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo e comportamento do ark-step. */
export type ArkStepStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes (button, indicator). */
  testid?: string;
  /** Estado: concluído (check) ou com erro ("!"). Padrão: "incomplete". */
  status?: ArkStepStatus;
};

/** Props de estilo e comportamento do ark-timer. */
export type ArkTimerStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes (time). */
  testid?: string;
  /** Duração da contagem regressiva: segundos, `mm:ss` ou `hh:mm:ss`. Sem ela (e sem `deadline`), conta para cima. */
  duration?: number | string;
  /** Fim da contagem como hora absoluta (ISO), para sincronizar com o servidor; vence `duration`. Vazia é ausente. */
  deadline?: string;
  /** Contando. */
  running?: boolean;
  /** Segundos que faltam a partir dos quais o tempo muda de cor. */
  warnAt?: number;
  /** Marcos, em segundos que faltam, anunciados ao passar por eles, separados por vírgula. Padrão: o `warnAt`. */
  announceAt?: string;
  /** Tamanho do texto. Padrão: "md". */
  size?: ArkSize;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Idioma do nome e dos anúncios. Padrão: o de setArkLocale(), ou "en". */
  lang?: ArkLang;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  localeJson?: string;
};

/** Props de estilo do ark-timeline. */
export type ArkTimelineStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** `horizontal` põe os itens lado a lado, com a linha entre os marcadores. Padrão: "vertical". */
  orientation?: ArkOrientation;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Props de estilo e comportamento do ark-timeline-item. */
export type ArkTimelineItemStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes (marker, heading, time). */
  testid?: string;
  /** Cor do marcador. Padrão: "neutral". */
  intent?: ArkIntent;
  /** Formato da data, como no ark-time. Padrão: "date". */
  timeFormat?: ArkTimeFormat;
};

/** O que o ark-otp-input aceita: só dígitos, ou letras e dígitos. */
export type ArkOtpType = "numeric" | "alphanumeric";

/** Props de estilo e comportamento do ark-otp-input. */
export type ArkOtpInputStyleOptions = {
  /** Propagado como data-testid ao host e sufixado nas partes (label, input, boxes). */
  testid?: string;
  /** Quantidade de caracteres (1 a 24). Padrão: 6. */
  length?: number;
  /** Máximo de linhas em que as caixas se distribuem, para um código longo. Padrão: 1. */
  rows?: number;
  /** `alphanumeric` aceita letras também. Padrão: "numeric". */
  type?: ArkOtpType;
  /** Tamanho das caixas, pelo token de controle. Padrão: "md". */
  size?: ArkSize;
  /** Cor da caixa ativa. Padrão: "primary". */
  intent?: ArkIntent;
  /** Texto de ajuda abaixo das caixas. */
  helper?: string;
  /** Campo obrigatório na validação nativa do formulário. */
  required?: boolean;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Estado de erro (cores de danger e aria-invalid), com ou sem mensagem. */
  error?: boolean;
  /** Mensagem de erro, no lugar do helper. */
  errorMessage?: string;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Lado preferido do ark-popover em relação ao gatilho. */
export type ArkPopoverSide = "top" | "bottom" | "left" | "right";

/** Como o ark-popover abre: só pelo clique, ou também pelo ponteiro sobre o gatilho. */
export type ArkPopoverTrigger = "click" | "hover";

/** Props de estilo e comportamento do ark-popover. */
export type ArkPopoverStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
  /** Lado preferido; troca para o oposto quando não cabe. Padrão: "bottom". */
  side?: ArkPopoverSide;
  /** `hover` abre também com o ponteiro sobre o gatilho. Padrão: "click". */
  trigger?: ArkPopoverTrigger;
  /** Nome do painel: vira o `aria-label` e vence o que o app pôs nele. Padrão: o texto do gatilho. */
  label?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
};

/** Props de estilo do ark-tab-panel, o painel opt-in de uma faixa de abas. */
export type ArkTabPanelStyleOptions = {
  /** Propagado como data-testid ao host. */
  testid?: string;
};

// Exports types específicos do componente textarea

/** Direções em que o usuário pode redimensionar a área de texto. */
export type ArkTextareaResize = "none" | "vertical";

/** Props de estilo do ark-textarea. */
export type ArkTextareaStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor do foco e da borda. Padrão: "primary". */
  intent?: ArkIntent;
  /** Fonte, padding e altura mínima (uma linha alinha com o ark-input) via token --ark-size-*. Padrão: "md". */
  size?: ArkSize;
  /** Arredondamento da borda do campo. Padrão: "lg". */
  rounded?: ArkRounded;
  /** Com `required`, desenha um asterisco no rótulo; a legenda que o explica é do app. Padrão: desligado. */
  requiredMark?: boolean;
  /** Fala ao leitor de tela, com o nome do campo, a mensagem de erro que aparece ou muda. Padrão: desligado. */
  announceError?: boolean;
};

/** Props de estilo e comportamento do ark-clock. */
export type ArkClockStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Intenção semântica de cor da opção selecionada. Padrão: "primary". */
  intent?: ArkIntent;
  /** Mostra a coluna de segundos. */
  seconds?: boolean;
  /** Passo da coluna de minutos. Padrão: 1. */
  stepMinutes?: number;
  /** "12" adiciona a coluna AM/PM; o valor continua em 24h. Padrão: "24". */
  hoursFormat?: "24" | "12";
};

/** Props de estilo e comportamento do ark-carousel. */
export type ArkCarouselStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /**
   * Intenção semântica de cor do dot ativo e da borda do quadro (neutra em primary e secondary); as setas têm cor
   * fixa. Padrão: "primary".
   */
  intent?: ArkIntent;
  /** Cor CSS custom do dot ativo e da borda das setas, com precedência sobre intent. */
  accentColor?: string;
  /** Slides visíveis por vez. Padrão: 1. */
  slidesPerView?: number;
  /** Espaço entre slides em px. Padrão: 12. */
  gap?: number;
  /** Slide mostrado na montagem. Padrão: 0. */
  startIndex?: number;
  /** Volta ao primeiro slide ao passar do último. */
  loop?: boolean;
  /** Avança sozinho; pausa em hover/foco e desliga com prefers-reduced-motion. */
  autoplay?: boolean;
  /** Intervalo do autoplay em ms, com mínimo de 1200. Padrão: 4200. */
  autoplayDelay?: number;
  /** Mostra os indicadores de slide. Padrão: true. */
  showDots?: boolean;
  /** Mostra as setas de navegação. Padrão: true. */
  showArrows?: boolean;
  /** Arrasto livre, sem encaixar no slide mais próximo ao soltar. */
  dragFree?: boolean;
  /** Rigidez do encaixe da rolagem. Padrão: "mandatory". */
  snap?: ArkCarouselSnap;
};

/** Props de estilo e comportamento do ark-toaster. */
export type ArkToasterStyleOptions = {
  /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
  testid?: string;
  /** Força claro/escuro neste elemento e nos descendentes. Padrão: herda o color-scheme da página. */
  theme?: ArkTheme;
  /** Canto da tela onde a pilha é ancorada. Padrão: "bottom-right". */
  position?: ArkToastPosition;
  /** Borda e fundo do card na cor do tipo; sem ele, só o ícone tem a cor. */
  richColors?: boolean;
  /** Mostra o botão de fechar em cada toast. Padrão: true. */
  closeButton?: boolean;
  /** Toasts visíveis ao mesmo tempo; o excedente espera na fila. Padrão: 4. */
  maxVisible?: number;
  /** Tempo em tela em ms; 0 ou Infinity mantêm o toast até ser fechado. Padrão: 4000. */
  duration?: number;
  /**
   * Idioma do rótulo do botão de fechar (`close`) e do tipo dito ao leitor de tela. Padrão: o de `setArkLocale()`,
   * senão "en".
   */
  lang?: ArkLang;
};

/** Conteúdo e comportamento de um toast disparado pelo serviço toast. */
export type ArkToastOptions = {
  /** Identificador para dispensar depois; gerado automaticamente quando ausente. */
  id?: string;
  /** Texto principal do toast. */
  title: string;
  /** Texto secundário, abaixo do título. */
  description?: string;
  /** Tipo, que define o ícone e a cor. Padrão: "default". */
  type?: ArkToastType;
  /** Sobrescreve a duração do toaster em ms; 0 ou Infinity mantêm até ser fechado. */
  duration?: number;
  /** Rótulo do botão de ação; sem ele o botão não aparece. */
  actionLabel?: string;
  /** Devolvido em ark-toast-action ao clicar na ação. */
  actionId?: string;
  /** Rótulo do botão de cancelar, que apenas dispensa o toast. */
  cancelLabel?: string;
};
