import {
  type ArkDataViewCardRender,
  type ArkDataViewColumn,
  type ArkDataViewKey,
  type ArkDataViewLayout,
  type ArkDataViewMode,
  type ArkDataViewQuery,
  type ArkDataViewQueryChangeDetail,
  type ArkDataViewReorderDetail,
  type ArkDataViewRow,
  type ArkDataViewRowClass,
  type ArkDataViewRowClickDetail,
  type ArkDataViewRowIntent,
  type ArkDataViewRowIntentLabel,
  type ArkDataViewSelectionChangeDetail,
  type ArkDataViewSort,
  type ArkDataViewView,
  type ArkDataViewViewChangeDetail,
  type ArkIntent,
  type ArkLocale,
  type ArkPageChangeDetail,
  type ArkSize,
  announce,
  coerceBooleanAttr,
  focusableElements,
  getArkLocale,
  resolveIntlLocale,
  resolveLocale
} from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkButton } from "./ark-button";
import { ArkCheckbox } from "./ark-checkbox";
import { ArkEmpty } from "./ark-empty";
import { ArkInput } from "./ark-input";
import { ArkMenu } from "./ark-menu";
import { ArkMenuItem } from "./ark-menu-item";
import { ArkPagination } from "./ark-pagination";
import { ArkSelect } from "./ark-select";
import { ArkSkeleton } from "./ark-skeleton";
import { ArkToggle } from "./ark-toggle";
import { ArkToggleGroup } from "./ark-toggle-group";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { intlFormat } from "./intl-format";
import { isComposingKey } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { timerDelay } from "./timer-delay";
import { upgradeProperties } from "./upgrade-properties";

/** Ícones do chrome próprio: lupa da busca, visualizações, alça de reordenar e setas de ordenação. */
const SEARCH_SVG =
  '<svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5"></circle><path d="M13.5 13.5L17 17"></path></svg>';
const TABLE_SVG =
  '<svg class="ark:h-[1.15em] ark:w-[1.15em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"></path></svg>';
const CARDS_SVG =
  '<svg class="ark:h-[1.15em] ark:w-[1.15em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="5.5" height="5.5" rx="1"></rect><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"></rect><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"></rect><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"></rect></svg>';
const GRIP_SVG =
  '<svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="7" cy="5" r="1.4"></circle><circle cx="13" cy="5" r="1.4"></circle><circle cx="7" cy="10" r="1.4"></circle><circle cx="13" cy="10" r="1.4"></circle><circle cx="7" cy="15" r="1.4"></circle><circle cx="13" cy="15" r="1.4"></circle></svg>';
const SORT_SVG: Record<"none" | "asc" | "desc", string> = {
  none: '<svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 8L10 4.5 13.5 8" opacity="0.45"></path><path d="M6.5 12l3.5 3.5 3.5-3.5" opacity="0.45"></path></svg>',
  asc: '<svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 8L10 4.5 13.5 8"></path><path d="M6.5 12l3.5 3.5 3.5-3.5" opacity="0.25"></path></svg>',
  desc: '<svg class="ark:h-[1em] ark:w-[1em]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 8L10 4.5 13.5 8" opacity="0.25"></path><path d="M6.5 12l3.5 3.5 3.5-3.5"></path></svg>'
};

/** Largura do host, em px, abaixo da qual `view="auto"` mostra cards. */
const DEFAULT_BREAKPOINT = 640;
/** Folga para sair do modo estreito: a barra de rolagem que aparece e some não faz a apresentação oscilar. */
const NARROW_HYSTERESIS = 24;
/** Largura do host, em letras da raiz, abaixo da qual cada ferramenta ocupa uma linha (celular com a letra a 200%). */
const STACKED_WIDTH = 17;
/** Distância em px que o ponteiro percorre antes de um toque na alça virar arrasto. */
const DRAG_THRESHOLD = 4;
/** Linhas de placeholder enquanto `loading` não tem nenhum registro para mostrar. */
const SKELETON_ROWS = 5;
/** Atraso padrão da busca, em ms, entre a última tecla e a consulta. */
const DEFAULT_SEARCH_DEBOUNCE = 300;
/** Faixa em px, junto às bordas da área de rolagem, em que um arrasto rola a lista; e o passo máximo por quadro. */
const SCROLL_EDGE = 48;
const SCROLL_SPEED = 16;
/** Janela em ms em que o clique que fechou o menu da alça não o reabre. */
const MENU_REOPEN_GUARD = 400;
/** Pausa em ms antes de anunciar o resultado de uma busca, a mesma do ark-combobox. */
const RESULT_PAUSE = 400;

/** Dentro de uma linha clicável, o que tem comportamento próprio e não dispara `ark-row-click`. */
const INTERACTIVE =
  'a[href], button, input, select, textarea, label, summary, [role="button"], [role="checkbox"], [role="switch"], [role="link"], [role="menuitem"], [contenteditable], [data-ark-control]';

/** Contador para o id da dica das linhas clicáveis, que o `aria-describedby` delas referencia. */
let nextHintId = 0;

/** Atributos que todo conteúdo mostra, também a mensagem de lista vazia: os do idioma e o dos hooks de teste. */
const TEXT_ATTRIBUTES = ["lang", "locale-json", "testid"];
/**
 * Atributos que as linhas e os cards mostram. Os que faltam aqui mudam só o que há em volta (carga, total, tema) ou
 * chegam ao conteúdo pelos registros, pelas colunas e pela apresentação.
 */
const ROW_ATTRIBUTES = ["sort", "selectable", "reorderable", "clickable", "row-button", "card-columns", "label"];

/** Densidade por `size`: texto, padding das células e do card, rótulo do card e tamanho dos controles compostos. */
type Sizing = {
  text: string;
  cell: string;
  card: string;
  label: string;
  control: ArkSize;
  /** Um passo abaixo de `control`: o segmented control soma o próprio padding e fica na altura da busca. */
  toggle: ArkSize;
  check: ArkSize;
};
const SIZES: Record<ArkSize, Sizing> = {
  xs: {
    text: "ark:text-xs",
    cell: "ark:px-2 ark:py-1",
    card: "ark:gap-2 ark:p-2",
    label: "ark:text-2xs",
    control: "xs",
    toggle: "xs",
    check: "xs"
  },
  sm: {
    text: "ark:text-xs",
    cell: "ark:px-3 ark:py-1.5",
    card: "ark:gap-2 ark:p-3",
    label: "ark:text-2xs",
    control: "sm",
    toggle: "xs",
    check: "sm"
  },
  md: {
    text: "ark:text-sm",
    cell: "ark:px-3 ark:py-2.5",
    card: "ark:gap-3 ark:p-4",
    label: "ark:text-xs",
    control: "md",
    toggle: "sm",
    check: "sm"
  },
  lg: {
    text: "ark:text-base",
    cell: "ark:px-4 ark:py-3",
    card: "ark:gap-3 ark:p-5",
    label: "ark:text-sm",
    control: "lg",
    toggle: "md",
    check: "md"
  },
  xl: {
    text: "ark:text-lg",
    cell: "ark:px-5 ark:py-3.5",
    card: "ark:gap-4 ark:p-6",
    label: "ark:text-base",
    control: "xl",
    toggle: "lg",
    check: "lg"
  }
};

/** Grade de campos do card e colunas ocupadas por campo: literais completas, para o Tailwind gerar todas. */
const CARD_COLUMNS: Record<number, string> = {
  1: "ark:grid-cols-1",
  2: "ark:grid-cols-2",
  3: "ark:grid-cols-3",
  4: "ark:grid-cols-4"
};
const CARD_SPANS: Record<number, string> = {
  1: "ark:col-span-1",
  2: "ark:col-span-2",
  3: "ark:col-span-3",
  4: "ark:col-span-4"
};
const ALIGNMENTS: Record<string, string> = {
  left: "ark:text-left",
  center: "ark:text-center",
  right: "ark:text-right"
};

/** Um registro visível: o objeto do app, a chave (e a forma em texto dela, usada no DOM) e a posição em `rows`. */
type Entry = { row: ArkDataViewRow; key: ArkDataViewKey; id: string; index: number };

/** Registros que passaram na busca, em ordem, e o que decidiu isso: enquanto nada muda, o resultado vale de novo. */
type Matched = { inputs: unknown[]; entries: Entry[] };

/** Resultado da consulta: os registros da página, o total filtrado e a página efetiva. */
type Computed = { entries: Entry[]; total: number; page: number; pageSize: number };

/** O que o conteúdo mostra: registros, placeholders, o estado vazio do app ou uma das duas mensagens próprias. */
type ContentState = "rows" | "skeleton" | "custom-empty" | "no-results" | "no-entries";

/** Arrasto de uma alça: posições entre os registros visíveis, o último ponto do ponteiro e quem rola a lista. */
type Drag = {
  from: number;
  pointerId: number;
  x: number;
  y: number;
  pointerX: number;
  pointerY: number;
  active: boolean;
  target: number | null;
  /** Ancestral que rola na vertical; `null` quando quem rola é a página. */
  scroller: Element | null;
};

/** Célula ou corpo de card com um nó do app dentro: o registro e a coluna (`null` no corpo do card). */
type AppCell = { el: HTMLElement; id: string; column: string | null };

/** Trecho selecionado de um campo de texto, na forma em que `setSelectionRange` o recebe. */
type TextRange = Parameters<HTMLInputElement["setSelectionRange"]>;

/**
 * Foco a devolver depois de refazer o conteúdo: a parte e a chave do registro (ou da coluna, no cabeçalho). `index`
 * é a posição na tela que herda o foco quando o registro saiu da página (movido para o início ou o fim da lista).
 * Num controle do app (`cell`), o próprio nó, que os wrappers reaproveitam, e o que acha o equivalente no nó novo que
 * um `render` devolve: a coluna, a posição entre os focáveis dali e o trecho selecionado do texto.
 */
type FocusToken =
  | { part: "sort" | "handle" | "select" | "select-all" | "row" | "row-button"; id: string; index?: number }
  | {
      part: "cell";
      id: string;
      column: string | null;
      node: HTMLElement;
      position: number;
      text: TextRange | null;
    };

/** Busca cujo resultado o leitor de tela ainda não ouviu: a pausa em curso, se a resposta já chegou e se a demora foi dita. */
type PendingResult = { timer: number | null; answered: boolean; saidLoading: boolean };

/** O que cada passada de renderização precisa saber, calculado uma vez em updateAppearance. */
// Faixa do destaque (`rowIntent`) no início lógico da linha ou do card: sombra interna, que não muda o tamanho (uma
// borda deslocaria as colunas) e se soma ao anel de foco do Tailwind; em RTL ela vai para a direita. Só nas cores
// forçadas, que apagam a sombra, a faixa é uma borda.
const INTENT_STRIPE =
  "ark:shadow-[inset_3px_0_0_var(--ark-data-view-intent)] ark:rtl:shadow-[inset_-3px_0_0_var(--ark-data-view-intent)] ark:forced-colors:border-s-[3px]";
// O escolhido nas cores forçadas, em que o fundo some: um fio recuado, que dá lugar ao contorno do foco.
const FORCED_ROW =
  "ark:forced-colors:not-focus-visible:data-[ark-selected]:outline ark:forced-colors:not-focus-visible:data-[ark-selected]:-outline-offset-4";

type RenderContext = {
  locale: ArkLocale;
  size: Sizing;
  layout: ArkDataViewLayout;
  columns: ArkDataViewColumn[];
  entries: Entry[];
  label: string;
  selectable: boolean;
  reorderable: boolean;
  canReorder: boolean;
  clickable: boolean;
  /** Com `row-button`, quem recebe o foco é o botão da linha, e não ela. */
  rowButton: boolean;
};

/** Inteiro de um atributo, ou `fallback` quando falta, não é número ou fica abaixo de `min`. */
function intAttr(el: Element, name: string, fallback: number, min: number): number {
  const parsed = Number.parseInt(el.getAttribute(name) || "", 10);
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

/** Grava o atributo só quando o valor muda: attributeChangedCallback dispara mesmo para um valor idêntico. */
function syncAttr(el: Element, name: string, value: string | null): void {
  if (el.getAttribute(name) === value) return;
  if (value === null) {
    el.removeAttribute(name);
  } else {
    el.setAttribute(name, value);
  }
}

/** Valor de um campo do registro; uma chave com ponto que não existe como campo é lida como caminho. */
function valueAt(row: ArkDataViewRow, key: string): unknown {
  if (key in row || !key.includes(".")) return row[key];
  let current: unknown = row;
  for (const part of key.split(".")) {
    if (current === null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

/** As partes de uma data que o `toLocaleString()` escreve. */
const DATE_PARTS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric"
};

/** Data e hora locais no idioma dado; sem ele, no do navegador. */
function dateText(date: Date, locale: string | undefined): string {
  // O `Intl` lança com uma data inválida; o `toLocaleString()` escreve "Invalid Date".
  if (!locale || Number.isNaN(date.getTime())) return date.toLocaleString();
  return intlFormat(Intl.DateTimeFormat, locale, DATE_PARTS).format(date);
}

/**
 * Texto padrão de um valor: vazio para null/undefined, data local, lista separada por vírgula, JSON para objetos.
 * `dateLocale` só é chamada quando há uma data.
 */
function textOf(value: unknown, dateLocale?: () => string | undefined): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return dateText(value, dateLocale?.());
  if (Array.isArray(value)) return value.map((item) => textOf(item, dateLocale)).join(", ");
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

/** Texto sem acentos e em minúsculas, para a busca não depender de caixa nem de diacríticos. */
function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function isEmpty(value: unknown): boolean {
  return value === null || value === undefined || value === "";
}

/** Comparador de texto da ordenação, um só para todos os pares: `localeCompare` com opções monta outro a cada chamada. */
let textCollator: Intl.Collator | null = null;

/** Comparação padrão da ordenação: números, datas e booleanos pelo valor, o resto como texto (números dentro dele). */
function compareValues(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  textCollator ??= new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  return textCollator.compare(textOf(a), textOf(b));
}

/** "chave:asc" ou "chave:desc" → ordenação; sem chave não há ordenação. */
function parseSort(raw: string | null): ArkDataViewSort | null {
  const value = (raw || "").trim();
  if (!value) return null;
  const colon = value.lastIndexOf(":");
  const key = colon < 0 ? value : value.slice(0, colon);
  if (!key) return null;
  const direction = colon >= 0 && value.slice(colon + 1).toLowerCase() === "desc" ? "desc" : "asc";
  return { key, direction };
}

/** O trecho selecionado de um campo de texto; `null` no que não é um e nos tipos que não o contam (`number`). */
function textRange(el: HTMLElement): TextRange | null {
  const { selectionStart, selectionEnd, selectionDirection } = el as HTMLInputElement;
  return typeof selectionStart === "number" ? [selectionStart, selectionEnd, selectionDirection ?? undefined] : null;
}

/**
 * Tira o nó em foco do documento, ou lhe devolve o foco, sem que a página ouça: para o app o foco nunca saiu dali, e um
 * campo que salva ao perdê-lo salvaria a cada redesenho. Só o Chromium dispara `blur` ao tirar o nó; os três, ao focar.
 */
function quietly(node: Element, change: () => void): void {
  const types = ["blur", "focusout", "focus", "focusin"];
  const swallow = (event: Event): void => {
    if (event.target === node) event.stopImmediatePropagation();
  };
  for (const type of types) window.addEventListener(type, swallow, true);
  try {
    change();
  } finally {
    for (const type of types) window.removeEventListener(type, swallow, true);
  }
}

/** Ancestral que rola na vertical; `null` quando quem rola é a página. */
function scrollParentOf(el: Element): Element | null {
  for (let node = el.parentElement; node; node = node.parentElement) {
    if (node === document.body || node === document.documentElement) return null;
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

/** Lista de objetos de um JSON de atributo; qualquer outra coisa vira lista vazia. */
function parseList(raw: string | null): ArkDataViewRow[] {
  try {
    const parsed = JSON.parse(raw || "[]") as unknown;
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "object" && item !== null) : [];
  } catch {
    return [];
  }
}

/**
 * Coleção de registros em duas apresentações, tabela e cards. Recebe `rows`
 * (objetos do app, guardados por referência) e `columns` (qual campo aparece,
 * onde e como) e desenha tudo: não há filhos do usuário no conteúdo, só nos
 * slots `toolbar` (ações ao lado da busca), `selection` (ações em massa,
 * visíveis enquanto há seleção) e `empty` (estado vazio próprio), que ficam
 * onde estão e são posicionados por CSS na grid do host; os nós do componente
 * se encaixam em volta deles, para a ordem de tabulação seguir a visual.
 *
 * `view="auto"` (o padrão) mostra cards quando o PRÓPRIO componente fica mais
 * estreito que `breakpoint` (ResizeObserver no host, não a largura da tela);
 * "table" e "cards" fixam uma apresentação. A escolha do usuário no seletor
 * do canto reescreve `view`; `no-view-selector` esconde o seletor e `view`
 * continua valendo. No `mode="client"` o componente
 * busca, ordena e pagina `rows`; no `mode="server"` ele só publica a consulta
 * em `ark-query-change` e o app devolve `rows`, `total` e `loading`. O
 * conteúdo de uma célula é o texto do campo ou o que `render` da coluna
 * devolver (um nó ou um texto, nunca HTML). Opt-in: `searchable`,
 * `page-size` (paginação), `selectable` (caixas de seleção), `reorderable`
 * (alça de arrastar, com setas no teclado e um menu de mover no clique, para
 * quem não arrasta), `clickable` (linha focável que emite `ark-row-click`; com
 * `row-button`, o foco vai para um botão nativo dentro dela), `rowClass`
 * (classes do app por registro) e `rowIntent` (fundo `-soft` e faixa no início
 * da linha ou do card, com o texto de `rowIntentLabel` para o leitor de tela).
 * O conteúdo só se refaz quando algo que ele mostra muda, e então o host emite
 * `ark-render` (não sobe), para integrações que preenchem as células: os
 * wrappers de framework põem JSX, slots e templates nos nós que o `render`
 * deles devolve. Compõe ark-input, ark-select, ark-toggle-group, ark-checkbox,
 * ark-button, ark-empty, ark-skeleton, ark-pagination e ark-menu.
 */
export class ArkDataView extends HTMLElementBase {
  static readonly tagName = "ark-data-view";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [
    ArkButton,
    ArkCheckbox,
    ArkEmpty,
    ArkInput,
    ArkMenu,
    ArkMenuItem,
    ArkPagination,
    ArkSelect,
    ArkSkeleton,
    ArkToggle,
    ArkToggleGroup
  ];

  private rowsModel: ArkDataViewRow[] = [];
  private columnsModel: ArkDataViewColumn[] = [];
  /** Seleção: a chave em texto (a do DOM) → a chave como o app a conhece. */
  private selection = new Map<string, ArkDataViewKey>();
  /** Desenho próprio do corpo do card (`cardRender`); sem ele, a grade de campos. */
  private cardFactory: ArkDataViewCardRender | null = null;
  /** Intent de destaque de cada registro (`rowIntent`). */
  private intentFactory: ArkDataViewRowIntent | null = null;
  /** Texto do destaque para o leitor de tela (`rowIntentLabel`). */
  private intentLabelFactory: ArkDataViewRowIntentLabel | null = null;
  /** Classes do app para a linha ou o card de cada registro (`rowClass`). */
  private classFactory: ArkDataViewRowClass | null = null;
  /** Sobe a cada função gravada: a mesma função pode ler outro estado do app, então gravá-la de novo refaz o conteúdo. */
  private revision = 0;
  private searchEl: ArkInput | null = null;
  private sortEl: ArkSelect | null = null;
  private viewsEl: ArkToggleGroup | null = null;
  private selectionEl: HTMLDivElement | null = null;
  /** Caixa de selecionar tudo da barra de seleção, usada nos cards (a tabela tem a do cabeçalho). */
  private selectionAllEl: ArkCheckbox | null = null;
  private selectionCountEl: HTMLSpanElement | null = null;
  private clearEl: ArkButton | null = null;
  private contentEl: HTMLDivElement | null = null;
  private footerEl: HTMLDivElement | null = null;
  private paginationEl: ArkPagination | null = null;
  /** Nome que este componente deu à paginação; outro, posto ali pelo app, fica como está. */
  private paginationLabel: string | null = null;
  /** Caixa de selecionar tudo do cabeçalho da tabela, refeita a cada renderização. */
  private headAllEl: ArkCheckbox | null = null;
  /** Nó de cada registro visível (tr ou li), pela chave em texto. */
  private rowEls = new Map<string, HTMLElement>();
  /** Registros visíveis e os nós deles, na ordem da tela. */
  private visible: Entry[] = [];
  private rowOrder: HTMLElement[] = [];
  /** Onde estão os nós do app no conteúdo à vista, para o foco num controle deles voltar quando ele é refeito. */
  private appCells: AppCell[] = [];
  /** Consulta da última renderização, para `query` não refazer busca e ordenação. */
  private computed: Computed | null = null;
  /** O que decidiu o desenho do conteúdo à vista (ver `drawnInputs`); `null` enquanto não há um inteiro. */
  private drawn: unknown[] | null = null;
  /** Busca e ordenação já feitas, para trocar de página, ligar `loading` ou mudar o `label` não as refazer. */
  private matched: Matched | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private slotObserver: MutationObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  /** O host está mais estreito que `breakpoint`: `auto` vira cards e a barra de ferramentas empilha. */
  private narrow = false;
  /** Letra da raiz, em px, com que as ferramentas ficaram uma por linha (`data-ark-stacked`); 0 fora desse estado. */
  private stackedText = 0;
  /** Quadro agendado para reagir a uma mudança de largura. */
  private resizeFrame: number | null = null;
  /** Quadro agendado para medir se a tabela passa da largura do componente. */
  private overflowFrame: number | null = null;
  private searchTimer: number | null = null;
  private pendingResult: PendingResult | null = null;
  private drag: Drag | null = null;
  /** Quadro agendado da rolagem automática de um arrasto. */
  private scrollFrame: number | null = null;
  /** O clique que encerra um arrasto não abre o menu da alça. */
  private suppressHandleClick = false;
  /** Menu de mover da alça, criado no primeiro uso; o registro e a posição na tela sobre os quais ele age. */
  private menuEl: ArkMenu | null = null;
  /** Id da dica das linhas clicáveis. */
  private readonly hintId = `ark-data-view-${++nextHintId}-hint`;
  private menuTarget: { entry: Entry; position: number } | null = null;
  /** Registro cujo menu acabou de fechar sem escolha, e quando: o clique que o fechou não o reabre. */
  private menuClosed: { id: string; time: number } | null = null;
  /** Foco pedido para a próxima renderização (a alça do registro que o teclado acabou de mover). */
  private pendingFocus: FocusToken | null = null;
  /** Várias gravações de atributo numa só mudança (ordenação e página) renderizam uma vez, ao fim. */
  private suspended = false;
  /** O conteúdo está sendo trocado; `outdated`: algo mudou no meio disso, ou de uma composição, e falta uma passada. */
  private swapping = false;
  private outdated = false;
  /** Campo do app em que a pessoa compõe um acento ou uma palavra, e o texto dele no último `input`. */
  private composing: { field: HTMLInputElement; text: string } | null = null;

  static get observedAttributes(): string[] {
    return [
      "columns",
      "rows",
      "row-key",
      "view",
      "no-view-selector",
      "breakpoint",
      "mode",
      "page",
      "page-size",
      "page-sizes",
      "total",
      "sort",
      "search",
      "searchable",
      "search-placeholder",
      "search-debounce",
      "selectable",
      "reorderable",
      "clickable",
      "row-button",
      "loading",
      "card-columns",
      "label",
      "size",
      "lang",
      "locale-json",
      "theme",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.contentEl) this.render();
    if (!this.slotObserver) {
      // Slots que chegam depois (frameworks) recebem o hook e o estado vazio próprio passa a valer; os nós do
      // componente, acrescentados em render(), não contam.
      this.slotObserver = new MutationObserver((records) => {
        const foreign = records.some((record) =>
          [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)].some(
            (node) => !(node instanceof Element) || !node.hasAttribute("data-ark-chrome")
          )
        );
        if (!foreign) return;
        this.arrangeChrome();
        this.updateAppearance();
      });
      this.slotObserver.observe(this, { childList: true });
    }
    // Medido antes da primeira renderização, para `auto` já nascer na apresentação certa.
    this.narrow = this.measureNarrow();
    this.syncStacked();
    if (!this.resizeObserver && typeof ResizeObserver !== "undefined") {
      // No quadro seguinte: trocar de apresentação dentro do próprio callback muda a altura do host, e o navegador
      // acusa um laço de ResizeObserver.
      this.resizeObserver = new ResizeObserver(() => {
        if (this.resizeFrame !== null) return;
        this.resizeFrame = requestAnimationFrame(() => {
          this.resizeFrame = null;
          this.handleResize();
        });
      });
      this.resizeObserver.observe(this);
    }
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.slotObserver?.disconnect();
    this.slotObserver = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.resizeFrame !== null) cancelAnimationFrame(this.resizeFrame);
    this.resizeFrame = null;
    if (this.overflowFrame !== null) cancelAnimationFrame(this.overflowFrame);
    this.overflowFrame = null;
    if (this.searchTimer !== null) window.clearTimeout(this.searchTimer);
    this.searchTimer = null;
    this.dropResult();
    this.endDrag();
    this.stopAwaitingRelease();
    this.suppressHandleClick = false;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (oldValue === newValue) return;
    // Atributos JSON: só o valor inicial; a propriedade é a fonte a partir daí.
    if (name === "rows") this.setRows(parseList(newValue));
    if (name === "columns") this.setColumns(parseList(newValue));
    if (name === "total" || name === "loading") this.noteAnswer();
    if (!this.contentEl || !this.isConnected || this.suspended) return;
    this.updateAppearance();
  }

  // --- Dados ---

  /** Os registros (os mesmos objetos recebidos, numa lista nova); atribuir substitui tudo e renderiza de novo. */
  get rows(): ArkDataViewRow[] {
    return this.rowsModel.slice();
  }

  set rows(value: ArkDataViewRow[] | string | null | undefined) {
    // Uma string é o JSON do atributo (React 19 e Vue gravam a prop como propriedade): segue o caminho do atributo.
    if (typeof value === "string") {
      this.setAttribute("rows", value);
      return;
    }
    this.setRows(Array.isArray(value) ? value : []);
    if (this.isConnected) this.updateAppearance();
  }

  /** As colunas (propriedade JS, a única forma de passar `render` e `compare`; o atributo aceita o JSON sem eles). */
  get columns(): ArkDataViewColumn[] {
    return this.columnsModel.slice();
  }

  set columns(value: ArkDataViewColumn[] | string | null | undefined) {
    if (typeof value === "string") {
      this.setAttribute("columns", value);
      return;
    }
    this.setColumns(Array.isArray(value) ? value : []);
    if (this.isConnected) this.updateAppearance();
  }

  /** Campo que identifica cada registro (atributo `row-key`). Padrão: "id". */
  get rowKey(): string {
    return this.getAttribute("row-key") || "id";
  }

  set rowKey(value: string | null | undefined) {
    reflectAttr(this, "row-key", value || null);
  }

  /** Chaves selecionadas, na ordem em que foram marcadas; atribuir substitui a seleção sem emitir evento. */
  get selected(): ArkDataViewKey[] {
    return Array.from(this.selection.values());
  }

  set selected(value: ArkDataViewKey[] | null | undefined) {
    const keys = Array.isArray(value) ? value : [];
    this.selection = new Map(
      keys
        .filter((key) => typeof key === "string" || typeof key === "number")
        .map((key): [string, ArkDataViewKey] => [String(key), key])
    );
    if (this.contentEl && this.isConnected) this.syncSelection(this.getLocale());
  }

  /**
   * Desenho próprio do corpo de cada card (propriedade JS), no lugar da grade de campos; `null` num card mantém a
   * grade nele. Uma função nova refaz os cards.
   */
  get cardRender(): ArkDataViewCardRender | null {
    return this.cardFactory;
  }

  set cardRender(value: ArkDataViewCardRender | null | undefined) {
    this.cardFactory = typeof value === "function" ? value : null;
    this.revise();
  }

  /**
   * Destaque por registro (propriedade JS): o intent do fundo `-soft` e da faixa no início da linha ou do card, ou
   * `null` sem destaque. A seleção pinta por cima do fundo e a faixa continua. Uma função nova refaz o conteúdo.
   */
  get rowIntent(): ArkDataViewRowIntent | null {
    return this.intentFactory;
  }

  set rowIntent(value: ArkDataViewRowIntent | null | undefined) {
    this.intentFactory = typeof value === "function" ? value : null;
    this.revise();
  }

  /**
   * Texto do destaque (propriedade JS), lido pelo leitor de tela antes do cabeçalho da linha (a coluna `rowHeader`,
   * senão a primeira) ou no começo do card, seguido de uma vírgula; só nos registros com intent.
   */
  get rowIntentLabel(): ArkDataViewRowIntentLabel | null {
    return this.intentLabelFactory;
  }

  set rowIntentLabel(value: ArkDataViewRowIntentLabel | null | undefined) {
    this.intentLabelFactory = typeof value === "function" ? value : null;
    this.revise();
  }

  /**
   * Classes do app por registro (propriedade JS), somadas às do componente na linha da tabela ou no card; `null` não
   * soma nenhuma. Uma função nova refaz o conteúdo.
   */
  get rowClass(): ArkDataViewRowClass | null {
    return this.classFactory;
  }

  set rowClass(value: ArkDataViewRowClass | null | undefined) {
    this.classFactory = typeof value === "function" ? value : null;
    this.revise();
  }

  private revise(): void {
    this.revision += 1;
    if (this.isConnected) this.updateAppearance();
  }

  // --- Apresentação ---

  /** Apresentação pedida: "table", "cards" ou "auto" (padrão), que segue a largura do componente. */
  get view(): ArkDataViewView {
    const view = (this.getAttribute("view") || "").toLowerCase();
    return view === "table" || view === "cards" ? view : "auto";
  }

  set view(value: ArkDataViewView | string | null | undefined) {
    reflectAttr(this, "view", value);
  }

  /**
   * Esconde o seletor de visualização do canto (atributo `no-view-selector`). `view` continua decidindo a
   * apresentação: "auto" segue a largura, "table" e "cards" fixam uma.
   */
  get noViewSelector(): boolean {
    return this.hasAttribute("no-view-selector");
  }

  set noViewSelector(value: boolean | string | null | undefined) {
    this.toggleAttribute("no-view-selector", coerceBooleanAttr(value));
  }

  /** Apresentação em uso: a de `view`, ou em "auto" a que a largura do componente pede. */
  get resolvedView(): ArkDataViewLayout {
    const view = this.view;
    return view === "auto" ? (this.narrow ? "cards" : "table") : view;
  }

  /** Largura do componente, em px, abaixo da qual "auto" mostra cards. Padrão: 640. */
  get breakpoint(): number {
    return intAttr(this, "breakpoint", DEFAULT_BREAKPOINT, 0);
  }

  set breakpoint(value: number | string | null | undefined) {
    reflectAttr(this, "breakpoint", value);
  }

  /** Colunas da grade de campos do card (atributo `card-columns`), de 1 a 4. Padrão: 2. */
  get cardColumns(): number {
    return Math.min(4, intAttr(this, "card-columns", 2, 1));
  }

  set cardColumns(value: number | string | null | undefined) {
    reflectAttr(this, "card-columns", value);
  }

  // --- Consulta ---

  /** Quem busca, ordena e pagina: "client" (padrão, o componente) ou "server" (o app, a cada `ark-query-change`). */
  get mode(): ArkDataViewMode {
    return (this.getAttribute("mode") || "").toLowerCase() === "server" ? "server" : "client";
  }

  set mode(value: ArkDataViewMode | string | null | undefined) {
    reflectAttr(this, "mode", value);
  }

  /** Página pedida, a partir de 1; a exibida é limitada ao total de páginas (ver `query`). Padrão: 1. */
  get page(): number {
    return intAttr(this, "page", 1, 1);
  }

  set page(value: number | string | null | undefined) {
    reflectAttr(this, "page", value);
  }

  /** Itens por página (atributo `page-size`); 0, o padrão, mostra todos e esconde a paginação. */
  get pageSize(): number {
    return intAttr(this, "page-size", 0, 1);
  }

  set pageSize(value: number | string | null | undefined) {
    reflectAttr(this, "page-size", value);
  }

  /** Opções do seletor de itens por página (atributo `page-sizes`, separado por vírgula); vazio esconde o seletor. */
  get pageSizes(): number[] {
    return (this.getAttribute("page-sizes") || "")
      .split(",")
      .map((part) => Number.parseInt(part.trim(), 10))
      .filter((size) => Number.isFinite(size) && size > 0);
  }

  set pageSizes(value: number[] | string | null | undefined) {
    const list = Array.isArray(value) ? value.join(",") : value || "";
    reflectAttr(this, "page-sizes", list || null);
  }

  /** Total de registros no servidor (modo "server"); `null` usa o tamanho de `rows`. */
  get total(): number | null {
    const total = intAttr(this, "total", -1, 0);
    return total < 0 ? null : total;
  }

  set total(value: number | string | null | undefined) {
    reflectAttr(this, "total", value);
  }

  /** Ordenação atual, ou `null`; o atributo `sort` é "chave:asc" ou "chave:desc". */
  get sort(): ArkDataViewSort | null {
    return parseSort(this.getAttribute("sort"));
  }

  set sort(value: ArkDataViewSort | string | null | undefined) {
    if (value && typeof value === "object") {
      this.setAttribute("sort", `${value.key}:${value.direction === "desc" ? "desc" : "asc"}`);
    } else {
      reflectAttr(this, "sort", value || null);
    }
  }

  /** Texto da busca. */
  get search(): string {
    return this.getAttribute("search") || "";
  }

  set search(value: string | null | undefined) {
    reflectAttr(this, "search", value || null);
  }

  /** A consulta em uso: página exibida, itens por página, ordenação e busca. */
  get query(): ArkDataViewQuery {
    // Conectado, a última renderização já calculou a página exibida; fora da página, calcula na hora.
    const { page, pageSize } = (this.isConnected && this.computed) || this.compute();
    return { page, pageSize, sort: this.sort, search: this.search };
  }

  // --- Recursos opt-in ---

  /** Campo de busca visível. */
  get searchable(): boolean {
    return this.hasAttribute("searchable");
  }

  set searchable(value: boolean | string | null | undefined) {
    this.toggleAttribute("searchable", coerceBooleanAttr(value));
  }

  /** Caixa de seleção por registro e a de selecionar tudo. */
  get selectable(): boolean {
    return this.hasAttribute("selectable");
  }

  set selectable(value: boolean | string | null | undefined) {
    this.toggleAttribute("selectable", coerceBooleanAttr(value));
  }

  /** Alça de reordenar por registro; inativa enquanto há ordenação ou busca. */
  get reorderable(): boolean {
    return this.hasAttribute("reorderable");
  }

  set reorderable(value: boolean | string | null | undefined) {
    this.toggleAttribute("reorderable", coerceBooleanAttr(value));
  }

  /** Linha e card focáveis, que emitem `ark-row-click` ao clique, Enter ou Espaço. */
  get clickable(): boolean {
    return this.hasAttribute("clickable");
  }

  set clickable(value: boolean | string | null | undefined) {
    this.toggleAttribute("clickable", coerceBooleanAttr(value));
  }

  /**
   * Com `clickable`, põe um botão nativo em volta do texto que identifica o registro (atributo `row-button`): ele
   * recebe o foco e emite `ark-row-click`, e a linha deixa de ser parada de Tab.
   */
  get rowButton(): boolean {
    return this.hasAttribute("row-button");
  }

  set rowButton(value: boolean | string | null | undefined) {
    this.toggleAttribute("row-button", coerceBooleanAttr(value));
  }

  /** Consulta em andamento: placeholders sem registros, ou os registros atuais esmaecidos, com `aria-busy`. */
  get loading(): boolean {
    return this.hasAttribute("loading");
  }

  set loading(value: boolean | string | null | undefined) {
    this.toggleAttribute("loading", coerceBooleanAttr(value));
  }

  /** Limpa a seleção e emite `ark-selection-change`; sem seleção, não faz nada. */
  clearSelection(): void {
    if (this.selection.size === 0) return;
    this.selection.clear();
    this.syncSelection(this.getLocale());
    this.emitSelection();
  }

  // --- Modelo ---

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  /**
   * Idioma das datas: o `lang`, senão o de `setArkLocale()`; sem nenhum dos dois, o do navegador (`undefined`). O inglês
   * de `setArkLocale()` conta como nenhum, porque é também a resposta de quem nunca o chamou.
   */
  private readonly dateLocale = (): string | undefined => {
    const own = this.getAttribute("lang");
    const lang = own || getArkLocale().lang;
    return lang === "custom" || (!own && lang === "en") ? undefined : resolveIntlLocale(lang);
  };

  private getSize(): ArkSize {
    const size = (this.getAttribute("size") || "").toLowerCase();
    return size === "xs" || size === "sm" || size === "lg" || size === "xl" ? size : "md";
  }

  // A chave do registro é o valor de `row-key` quando é texto ou número; senão, a posição em `rows`.
  private keyOf(row: ArkDataViewRow, index: number): ArkDataViewKey {
    const value: unknown = row[this.rowKey];
    return typeof value === "string" || typeof value === "number" ? value : index;
  }

  // Troca os registros. No modo "client", a seleção de um registro que estava na lista e saiu dela é descartada
  // (o app excluiu); chaves que nunca estiveram na lista ficam, para uma seleção gravada antes de `rows` valer.
  private setRows(rows: ArkDataViewRow[]): void {
    const previous = this.rowsModel;
    this.rowsModel = rows.filter((row) => typeof row === "object" && row !== null);
    if (this.mode === "server") this.noteAnswer();
    if (this.selection.size === 0 || this.mode === "server") return;
    const before = new Set(previous.map((row, index) => String(this.keyOf(row, index))));
    const after = new Set(this.rowsModel.map((row, index) => String(this.keyOf(row, index))));
    for (const id of Array.from(this.selection.keys())) {
      if (before.has(id) && !after.has(id)) this.selection.delete(id);
    }
  }

  private setColumns(columns: ArkDataViewRow[]): void {
    this.columnsModel = columns.filter(
      (column): column is ArkDataViewColumn =>
        typeof column === "object" && column !== null && typeof column.key === "string" && column.key !== ""
    );
  }

  // Registros da página: no modo "server" são os que o app entregou; no "client" passam por busca, ordenação e
  // corte. A página é limitada ao total de páginas, sem reescrever o atributo.
  private compute(): Computed {
    const server = this.mode === "server";
    let entries = this.matchEntries();
    const total = (server ? this.total : null) ?? entries.length;
    const pageSize = this.pageSize;
    const page = pageSize > 0 ? Math.min(this.page, Math.max(1, Math.ceil(total / pageSize))) : 1;
    if (!server && pageSize > 0) entries = entries.slice((page - 1) * pageSize, page * pageSize);
    return { entries, total, page, pageSize };
  }

  // Os registros com a chave de cada um e, no modo "client", já buscados e ordenados. Um registro alterado no lugar só
  // é buscado e ordenado pelos valores novos quando `rows` é gravado de novo.
  private matchEntries(): Entry[] {
    const client = this.mode === "client";
    // No servidor a busca e a ordenação já vieram prontas: a consulta que muda não muda os registros.
    const query = client ? [this.search, this.getAttribute("sort")] : [null, null];
    // A busca lê as datas como estão na tela.
    const dates = query[0] ? this.dateLocale() : null;
    const inputs = [this.rowsModel, this.columnsModel, client, this.rowKey, dates, ...query];
    const last = this.matched;
    if (last && inputs.every((input, index) => input === last.inputs[index])) return last.entries;

    let entries = this.rowsModel.map((row, index): Entry => {
      const key = this.keyOf(row, index);
      return { row, key, id: String(key), index };
    });
    const search = client ? fold(this.search.trim()) : "";
    if (search) {
      const columns = this.columnsModel.filter((column) => column.searchable !== false);
      entries = entries.filter((entry) =>
        columns.some((column) => fold(textOf(valueAt(entry.row, column.key), this.dateLocale)).includes(search))
      );
    }

    const sort = client ? this.sort : null;
    if (sort) {
      const column = this.columnsModel.find((item) => item.key === sort.key);
      const direction = sort.direction === "desc" ? -1 : 1;
      entries = entries.slice().sort((a, b) => {
        let order: number;
        if (column && typeof column.compare === "function") {
          order = direction * column.compare(a.row, b.row);
        } else {
          const left = valueAt(a.row, sort.key);
          const right = valueAt(b.row, sort.key);
          // Vazios sempre ao fim, nos dois sentidos.
          if (isEmpty(left) || isEmpty(right)) order = isEmpty(left) === isEmpty(right) ? 0 : isEmpty(left) ? 1 : -1;
          else order = direction * compareValues(left, right);
        }
        return order || a.index - b.index;
      });
    }

    this.matched = { inputs, entries };
    return entries;
  }

  /** Texto principal de um registro (a coluna de título, ou a primeira), para os rótulos acessíveis. */
  private primaryText(row: ArkDataViewRow): string {
    const column = this.columnsModel.find((item) => item.cardRole === "title") ?? this.columnsModel[0];
    return column ? textOf(valueAt(row, column.key), this.dateLocale) : "";
  }

  // --- Eventos ---

  // Aplica uma mudança de consulta (os atributos são a fonte), renderiza uma vez e publica a consulta inteira.
  private changeQuery(reason: ArkDataViewQueryChangeDetail["reason"], apply: () => void): void {
    // Ordenar e trocar de página têm a própria fala: o resultado de uma busca anterior não pode tomar o lugar dela.
    this.dropResult();
    if (reason === "search") {
      this.pendingResult = { timer: null, answered: this.mode === "client", saidLoading: false };
    }
    this.suspended = true;
    apply();
    this.suspended = false;
    this.updateAppearance();
    const detail: ArkDataViewQueryChangeDetail = { ...this.query, reason };
    this.dispatchEvent(new CustomEvent("ark-query-change", { detail, bubbles: true, composed: true }));
    this.awaitResult();
  }

  // Quem busca com leitor de tela continua com o foco no campo: o resultado é anunciado depois de uma pausa na
  // digitação. No modo "server" ele só é lido com a resposta do app, que chega em partes (no React, `rows` depois de
  // `total` e de `loading`): cada parte recomeça a pausa. A carga só é dita na busca que demora, e uma vez.
  private awaitResult(): void {
    const pending = this.pendingResult;
    if (!pending) return;
    if (pending.timer !== null) window.clearTimeout(pending.timer);
    pending.timer = window.setTimeout(() => {
      pending.timer = null;
      const locale = this.getLocale();
      if (this.loading) {
        if (!pending.saidLoading) announce(locale.loading);
        pending.saidLoading = true;
      } else if (pending.answered) {
        this.pendingResult = null;
        const total = this.computed?.total ?? 0;
        announce(total === 0 ? locale.noResults : locale.resultCount.replace("{count}", String(total)));
      }
    }, RESULT_PAUSE);
  }

  // O app mexeu no que responde a uma busca (os registros, o total, a carga).
  private noteAnswer(): void {
    if (!this.pendingResult) return;
    this.pendingResult.answered = !this.loading;
    this.awaitResult();
  }

  private dropResult(): void {
    if (this.pendingResult?.timer) window.clearTimeout(this.pendingResult.timer);
    this.pendingResult = null;
  }

  // Buscar, ordenar ou trocar os itens por página volta para a primeira página.
  private resetPage(): void {
    if (this.page !== 1) this.setAttribute("page", "1");
  }

  // Só "selecionar tudo" e "limpar" dizem quantos ficaram: a caixa de cada registro já fala o próprio estado. Antes do
  // evento, para a mensagem de um app que já anunciava no handler dele continuar valendo.
  private announceSelection(count: number): void {
    announce(this.getLocale().selectedCount.replace("{count}", String(count)));
  }

  private emitSelection(): void {
    const detail: ArkDataViewSelectionChangeDetail = {
      selected: this.selected,
      rows: this.rowsModel.filter((row, index) => this.selection.has(String(this.keyOf(row, index))))
    };
    this.dispatchEvent(new CustomEvent("ark-selection-change", { detail, bubbles: true, composed: true }));
  }

  private emitRowClick(rowEl: HTMLElement): void {
    const entry = this.visible[this.rowOrder.indexOf(rowEl)];
    if (!entry) return;
    const detail: ArkDataViewRowClickDetail = { row: entry.row, key: entry.key, index: entry.index };
    this.dispatchEvent(new CustomEvent("ark-row-click", { detail, bubbles: true, composed: true }));
  }

  // --- Interação ---

  // Ciclo do cabeçalho: crescente, decrescente, sem ordenação.
  private toggleSort(key: string): void {
    const current = this.sort;
    let next: ArkDataViewSort | null = { key, direction: "asc" };
    if (current && current.key === key) next = current.direction === "asc" ? { key, direction: "desc" } : null;
    this.applySort(next);
  }

  private applySort(next: ArkDataViewSort | null): void {
    this.changeQuery("sort", () => {
      syncAttr(this, "sort", next ? `${next.key}:${next.direction}` : null);
      this.resetPage();
    });
    const locale = this.getLocale();
    if (!next) {
      announce(locale.sortCleared);
      return;
    }
    const column = this.columnsModel.find((item) => item.key === next.key);
    const direction = next.direction === "asc" ? locale.sortAscending : locale.sortDescending;
    // Funções: num texto, o `replace` daria sentido próprio a um `$&` ou `$$` do rótulo. O rótulo entra por último,
    // para um marcador escrito nele não ser trocado também.
    announce(
      locale.sortedBy.replace("{direction}", () => direction).replace("{column}", () => column?.label ?? next.key)
    );
  }

  private scheduleSearch(): void {
    if (this.searchTimer !== null) window.clearTimeout(this.searchTimer);
    const delay = intAttr(this, "search-debounce", DEFAULT_SEARCH_DEBOUNCE, 0);
    if (delay === 0) {
      this.searchTimer = null;
      this.commitSearch();
      return;
    }
    this.searchTimer = window.setTimeout(() => {
      this.searchTimer = null;
      this.commitSearch();
    }, timerDelay(delay));
  }

  private commitSearch(): void {
    if (this.searchTimer !== null) window.clearTimeout(this.searchTimer);
    this.searchTimer = null;
    const value = this.searchEl?.value ?? "";
    if (value === this.search) return;
    this.changeQuery("search", () => {
      syncAttr(this, "search", value || null);
      this.resetPage();
    });
  }

  // Clique no conteúdo: o botão de um cabeçalho ordenável, ou uma linha clicável fora dos controles dela.
  private readonly handleContentClick = (event: MouseEvent): void => {
    const target = event.target as Element | null;
    if (!target) return;
    const sortButton = target.closest<HTMLElement>("[data-ark-sort-key]");
    if (sortButton) {
      this.toggleSort(sortButton.dataset.arkSortKey ?? "");
      return;
    }
    if (!this.clickable) return;
    const rowEl = target.closest<HTMLElement>("[data-ark-row]");
    if (!rowEl || this.rowEls.get(rowEl.dataset.arkRow ?? "") !== rowEl) return;
    const interactive = target.closest(INTERACTIVE);
    if (interactive?.getAttribute("data-ark-chrome") !== "row-button") {
      if (interactive && interactive !== rowEl && rowEl.contains(interactive)) return;
      // Quem está selecionando texto da linha não quer abri-la.
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && rowEl.contains(selection.anchorNode)) return;
    }
    this.emitRowClick(rowEl);
  };

  // Enter ou Espaço com o foco na própria linha (não num controle dentro dela).
  private readonly handleContentKeydown = (event: KeyboardEvent): void => {
    if (!this.clickable || (event.key !== "Enter" && event.key !== " ")) return;
    const rowEl = event.target;
    if (!(rowEl instanceof HTMLElement) || this.rowEls.get(rowEl.dataset.arkRow ?? "") !== rowEl) return;
    event.preventDefault();
    this.emitRowClick(rowEl);
  };

  // `change` das caixas de seleção próprias: não sai do host; quem escuta recebe `ark-selection-change`. O `change`
  // de um controle do app dentro de uma célula passa direto.
  private readonly handleSelectChange = (event: Event): void => {
    const box = event.target;
    if (!(box instanceof HTMLElement) || box.tagName.toLowerCase() !== "ark-checkbox") return;
    const part = box.getAttribute("data-ark-chrome");
    if (part !== "select" && part !== "select-all") return;
    event.stopPropagation();

    if (part === "select-all") {
      // Tudo que está à vista marcado: desmarca; senão marca o que falta.
      const all = this.visible.length > 0 && this.visible.every((entry) => this.selection.has(entry.id));
      for (const entry of this.visible) {
        if (all) this.selection.delete(entry.id);
        else this.selection.set(entry.id, entry.key);
      }
    } else {
      const rowEl = box.closest<HTMLElement>("[data-ark-row]");
      const entry = rowEl ? this.visible[this.rowOrder.indexOf(rowEl)] : undefined;
      if (!entry) return;
      if ((box as ArkCheckbox).checked) this.selection.set(entry.id, entry.key);
      else this.selection.delete(entry.id);
    }
    this.syncSelection(this.getLocale());
    if (part === "select-all") this.announceSelection(this.selection.size);
    this.emitSelection();
  };

  private measureNarrow(): boolean {
    const width = this.getBoundingClientRect().width;
    // Sem layout (host oculto ou fora da página) não há o que medir: fica como estava.
    if (width === 0) return this.narrow;
    return width < this.breakpoint + (this.narrow ? NARROW_HYSTERESIS : 0);
  }

  // Só muda o lugar das ferramentas (components.css), então não refaz o conteúdo. A folga vale enquanto a letra é a
  // mesma: diminuir a letra desfaz a pilha na hora.
  private syncStacked(): void {
    const width = this.getBoundingClientRect().width;
    if (width === 0) return;
    const text = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const slack = this.stackedText === text ? NARROW_HYSTERESIS : 0;
    const stacked = width < STACKED_WIDTH * text + slack;
    this.stackedText = stacked ? text : 0;
    this.toggleAttribute("data-ark-stacked", stacked);
  }

  // Também roda quando só a letra da raiz muda: a altura do host muda com ela.
  private handleResize(): void {
    this.syncStacked();
    const narrow = this.measureNarrow();
    if (narrow !== this.narrow) {
      this.narrow = narrow;
      this.updateAppearance();
    } else {
      this.syncOverflow();
    }
  }

  // --- Reordenação ---

  private readonly handleDragStart = (event: PointerEvent): void => {
    this.suppressHandleClick = false;
    if (event.button !== 0) return;
    const handle = event.currentTarget as HTMLButtonElement;
    const rowEl = handle.closest<HTMLElement>("[data-ark-row]");
    const from = rowEl ? this.rowOrder.indexOf(rowEl) : -1;
    if (handle.disabled || from < 0) return;
    event.preventDefault();
    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      // Ponteiro simulado (testes): sem captura, o arrasto segue enquanto ele está sobre a alça.
    }
    handle.focus();
    this.drag = {
      from,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pointerX: event.clientX,
      pointerY: event.clientY,
      active: false,
      target: null,
      scroller: scrollParentOf(this)
    };
  };

  private readonly handleDragMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.pointerX = event.clientX;
    drag.pointerY = event.clientY;
    if (!drag.active) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_THRESHOLD) return;
      drag.active = true;
      this.setAttribute("data-ark-dragging", "");
      this.rowOrder[drag.from]?.setAttribute("data-ark-drag-source", "");
      // Cards numa coluna só ficam empilhados e a linha de inserção deita entre eles; lado a lado ela fica em pé,
      // na borda do card (components.css).
      const lefts = new Set(this.rowOrder.map((rowEl) => Math.round(rowEl.getBoundingClientRect().left)));
      this.toggleAttribute("data-ark-drop-stacked", this.resolvedView === "cards" && lefts.size <= 1);
      if (this.scrollFrame === null) this.scrollFrame = requestAnimationFrame(this.autoScroll);
    }
    this.markDrop(drag);
  };

  // A marca mostra de que lado o registro vai entrar: antes do alvo ao subir, depois dele ao descer.
  private markDrop(drag: Drag): void {
    const target = this.dropIndexAt(drag.pointerX, drag.pointerY);
    if (target === drag.target) return;
    drag.target = target;
    for (const [index, rowEl] of this.rowOrder.entries()) {
      syncAttr(
        rowEl,
        "data-ark-drop",
        index === target && target !== drag.from ? (target < drag.from ? "before" : "after") : null
      );
    }
  }

  // Com o ponteiro junto à borda de cima ou de baixo da área de rolagem, a lista rola sob ele (mais rápido quanto
  // mais perto da borda) e o alvo é recalculado: sem isso um arrasto não passa do que cabe na tela.
  private readonly autoScroll = (): void => {
    this.scrollFrame = null;
    const drag = this.drag;
    if (!drag?.active) return;
    const bounds = drag.scroller?.getBoundingClientRect();
    const top = bounds ? Math.max(0, bounds.top) : 0;
    const bottom = bounds ? Math.min(window.innerHeight, bounds.bottom) : window.innerHeight;
    let over = 0;
    if (drag.pointerY < top + SCROLL_EDGE) over = drag.pointerY - (top + SCROLL_EDGE);
    else if (drag.pointerY > bottom - SCROLL_EDGE) over = drag.pointerY - (bottom - SCROLL_EDGE);
    if (over !== 0) {
      const step = Math.sign(over) * Math.ceil((Math.min(Math.abs(over), SCROLL_EDGE) / SCROLL_EDGE) * SCROLL_SPEED);
      if (drag.scroller) drag.scroller.scrollTop += step;
      else window.scrollBy(0, step);
      this.markDrop(drag);
    }
    this.scrollFrame = requestAnimationFrame(this.autoScroll);
  };

  private readonly handleDragEnd = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const handle = event.currentTarget as HTMLElement;
    if (handle.hasPointerCapture?.(event.pointerId)) handle.releasePointerCapture(event.pointerId);
    const target = event.type === "pointerup" && drag.active ? drag.target : null;
    // O `click` que o navegador dispara ao soltar um arrasto não é um toque na alça; ele vem na mesma leva de
    // eventos, então a marca cai logo depois, para não engolir um Enter futuro quando o clique não vier.
    this.suppressHandleClick = drag.active;
    if (drag.active) {
      window.setTimeout(() => {
        this.suppressHandleClick = false;
      }, 0);
    }
    this.endDrag();
    if (target !== null && target !== drag.from) this.moveRow(drag.from, target);
  };

  // Um toque (ou Enter/Espaço) na alça abre o menu de mover: a alternativa de um ponteiro só, sem arrastar, e o
  // caminho para levar um registro ao início ou ao fim da lista, além da página à vista.
  private readonly handleHandleClick = (event: MouseEvent): void => {
    if (this.suppressHandleClick) {
      this.suppressHandleClick = false;
      return;
    }
    const handle = event.currentTarget as HTMLButtonElement;
    const rowEl = handle.closest<HTMLElement>("[data-ark-row]");
    const position = rowEl ? this.rowOrder.indexOf(rowEl) : -1;
    const entry = this.visible[position];
    if (handle.disabled || !entry) return;
    const closed = this.menuClosed;
    this.menuClosed = null;
    // Só o clique de ponteiro: o pointerdown dele, fora do menu, já o fechou. Enter e Espaço (detail 0) reabrem.
    if (event.detail > 0 && closed?.id === entry.id && event.timeStamp - closed.time < MENU_REOPEN_GUARD) return;

    const locale = this.getLocale();
    const menu = this.ensureMenu();
    const last = this.rowsModel.length - 1;
    const options: Array<[string, string, boolean]> = [
      ["up", locale.moveUp, position === 0],
      ["down", locale.moveDown, position === this.visible.length - 1],
      ["start", locale.moveToStart, entry.index === 0],
      ["end", locale.moveToEnd, entry.index === last]
    ];
    const items = Array.from(menu.querySelectorAll<HTMLElement>("ark-menu-item"));
    for (const [index, [value, label, disabled]] of options.entries()) {
      const item = items[index];
      if (!item) continue;
      if (item.textContent !== label) item.textContent = label;
      item.toggleAttribute("disabled", disabled);
      applyTestHooks(this, "data-view", item, `move-${value}`);
    }
    syncAttr(menu, "aria-label", handle.getAttribute("aria-label"));
    syncAttr(menu, "size", SIZES[this.getSize()].toggle);
    applyTestHooks(this, "data-view", menu, "menu");
    this.menuTarget = { entry, position };
    handle.setAttribute("aria-expanded", "true");
    const rect = handle.getBoundingClientRect();
    menu.openAt(rect.left, rect.bottom + 4);
  };

  // O menu é um só para todas as alças, criado no primeiro uso: uma view sem `reorderable` não o carrega.
  private ensureMenu(): ArkMenu {
    if (this.menuEl) return this.menuEl;
    const menu = document.createElement("ark-menu") as ArkMenu;
    menu.setAttribute("data-ark-chrome", "menu");
    for (const value of ["up", "down", "start", "end"]) {
      const item = document.createElement("ark-menu-item");
      item.setAttribute("value", value);
      menu.appendChild(item);
    }
    // Os eventos do menu composto não saem do host: mover chega ao app por `ark-reorder`.
    menu.addEventListener("ark-open", (event) => event.stopPropagation());
    menu.addEventListener("ark-select", (event) => {
      event.stopPropagation();
      const target = this.menuTarget;
      this.menuTarget = null;
      if (!target) return;
      const value = (event as CustomEvent<{ value: string }>).detail.value;
      if (value === "up") this.moveRow(target.position, target.position - 1);
      else if (value === "down") this.moveRow(target.position, target.position + 1);
      else this.moveTo(target.entry, value === "start" ? 0 : this.rowsModel.length - 1, target.position);
    });
    menu.addEventListener("ark-close", (event) => {
      event.stopPropagation();
      for (const handle of Array.from(this.querySelectorAll('[data-ark-chrome="handle"][aria-expanded="true"]'))) {
        handle.setAttribute("aria-expanded", "false");
      }
      // Fechado sem escolha (Esc, clique fora): o foco volta para a alça que o abriu.
      const target = this.menuTarget;
      this.menuTarget = null;
      if (!target) return;
      this.menuClosed = { id: target.entry.id, time: event.timeStamp };
      this.rowEls.get(target.entry.id)?.querySelector<HTMLElement>('[data-ark-chrome="handle"]')?.focus();
    });
    this.appendChild(menu);
    this.menuEl = menu;
    return menu;
  }

  // Setas na alça movem o registro uma posição (nos cards, também as horizontais); Esc cancela um arrasto.
  private readonly handleHandleKeydown = (event: KeyboardEvent): void => {
    const handle = event.currentTarget as HTMLButtonElement;
    if (event.key === "Escape" && this.drag) {
      event.preventDefault();
      if (handle.hasPointerCapture?.(this.drag.pointerId)) handle.releasePointerCapture(this.drag.pointerId);
      this.endDrag();
      // O botão do mouse continua apertado: o `click` que vem ao soltar não é um toque na alça.
      this.suppressHandleClick = true;
      window.addEventListener("pointerup", this.handleCancelledRelease, true);
      window.addEventListener("pointercancel", this.handleCancelledRelease, true);
      return;
    }
    const rowEl = handle.closest<HTMLElement>("[data-ark-row]");
    const from = rowEl ? this.rowOrder.indexOf(rowEl) : -1;
    if (handle.disabled || from < 0) return;
    const cards = this.resolvedView === "cards";
    let step = 0;
    if (event.key === "ArrowUp" || (cards && event.key === "ArrowLeft")) step = -1;
    else if (event.key === "ArrowDown" || (cards && event.key === "ArrowRight")) step = 1;
    if (step === 0) return;
    event.preventDefault();
    const to = from + step;
    if (to >= 0 && to < this.rowOrder.length) this.moveRow(from, to);
  };

  // O botão do mouse que segurava um arrasto cancelado subiu. O `click` dele vem na mesma leva de eventos: a alça volta
  // a responder logo depois.
  private readonly handleCancelledRelease = (): void => {
    this.stopAwaitingRelease();
    window.setTimeout(() => {
      this.suppressHandleClick = false;
    }, 0);
  };

  private stopAwaitingRelease(): void {
    window.removeEventListener("pointerup", this.handleCancelledRelease, true);
    window.removeEventListener("pointercancel", this.handleCancelledRelease, true);
  }

  private endDrag(): void {
    if (this.scrollFrame !== null) cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = null;
    if (!this.drag) return;
    this.drag = null;
    this.removeAttribute("data-ark-dragging");
    this.removeAttribute("data-ark-drop-stacked");
    for (const rowEl of this.rowOrder) {
      rowEl.removeAttribute("data-ark-drop");
      rowEl.removeAttribute("data-ark-drag-source");
    }
  }

  // Posição, entre os registros visíveis, sobre a qual o ponteiro está: na tabela a linha na altura dele, nos
  // cards o card sob ele (ou o de centro mais próximo, quando está num vão).
  private dropIndexAt(x: number, y: number): number {
    const rects = this.rowOrder.map((rowEl) => rowEl.getBoundingClientRect());
    if (this.resolvedView === "table") {
      const index = rects.findIndex((rect) => y < rect.bottom);
      return index < 0 ? rects.length - 1 : index;
    }
    const inside = rects.findIndex((rect) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom);
    if (inside >= 0) return inside;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    for (const [index, rect] of rects.entries()) {
      const distance = Math.hypot(x - (rect.left + rect.width / 2), y - (rect.top + rect.height / 2));
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    }
    return nearest;
  }

  // Move o registro visível `from` para a posição do visível `to` (o que o arrasto e as setas fazem).
  private moveRow(from: number, to: number): void {
    const source = this.visible[from];
    const target = this.visible[to];
    if (!source || !target) return;
    this.moveTo(source, target.index, from);
  }

  // Move um registro para a posição `to` de `rows`: reordena a lista, devolve o foco à alça dele (ou à que ficou na
  // posição `position` da tela, quando ele saiu da página), emite `ark-reorder` e anuncia a posição nova.
  private moveTo(source: Entry, to: number, position: number): void {
    const rows = this.rowsModel.slice();
    if (rows[source.index] !== source.row || to === source.index || to < 0 || to >= rows.length) return;
    const [moved] = rows.splice(source.index, 1);
    rows.splice(to, 0, moved);
    this.rowsModel = rows;
    const key = this.keyOf(moved, to);
    this.pendingFocus = { part: "handle", id: String(key), index: position };
    this.updateAppearance();

    const detail: ArkDataViewReorderDetail = { key, from: source.index, to, rows: this.rows };
    this.dispatchEvent(new CustomEvent("ark-reorder", { detail, bubbles: true, composed: true }));
    const locale = this.getLocale();
    announce(locale.movedTo.replace("{position}", String(to + 1)).replace("{count}", String(rows.length)));
  }

  // Encaixa os nós do componente em volta dos filhos do usuário, que nunca são movidos, para a ordem do DOM (a de
  // tabulação) seguir a visual: busca e ordenação antes de tudo, seletor de visualização e barra de seleção logo
  // depois do slot `toolbar`, conteúdo, rodapé e menu ao fim. Um filho que chega depois da montagem (um slot que um
  // framework renderiza sob condição) entra atrás de tudo, e os nós próprios se reencaixam em volta dele, com o
  // foco e a rolagem horizontal preservados.
  private arrangeChrome(): void {
    const present = <T extends HTMLElement>(nodes: Array<T | null>): T[] => nodes.filter((node): node is T => !!node);
    const head = present<HTMLElement>([this.searchEl, this.sortEl]);
    const middle = present<HTMLElement>([this.viewsEl, this.selectionEl]);
    const tail = present<HTMLElement>([this.contentEl, this.footerEl, this.menuEl]);
    const own = new Set<Element>([...head, ...middle, ...tail]);
    const users = Array.from(this.children).filter((child) => !own.has(child));
    const toolbar = users.findIndex((child) => child.getAttribute("slot") === "toolbar");
    const cut = toolbar + 1;
    const wanted = [...head, ...users.slice(0, cut), ...middle, ...users.slice(cut), ...tail];
    const current = Array.from(this.children);
    if (wanted.length === current.length && wanted.every((node, index) => node === current[index])) return;

    const active = document.activeElement;
    const focused = active instanceof HTMLElement && this.contains(active) ? active : null;
    const scrollLeft = this.contentEl?.scrollLeft ?? 0;
    this.append(...tail);
    const afterToolbar = users[cut] ?? tail[0] ?? null;
    for (const node of middle) this.insertBefore(node, afterToolbar);
    // Sem `toolbar`, `middle` já está antes dos filhos do usuário, e a busca vai antes dele.
    const first = (cut > 0 ? users[0] : middle[0]) ?? tail[0] ?? null;
    for (const node of head) this.insertBefore(node, first);
    if (this.contentEl) this.contentEl.scrollLeft = scrollLeft;
    if (focused && document.activeElement !== focused) focused.focus();
  }

  // --- Renderização ---

  private render(): void {
    const search = document.createElement("ark-input") as ArkInput;
    search.setAttribute("data-ark-chrome", "search");
    search.setAttribute("type", "search");
    search.setAttribute("autocomplete", "off");
    const searchIcon = document.createElement("span");
    searchIcon.setAttribute("slot", "prefix");
    searchIcon.setAttribute("aria-hidden", "true");
    searchIcon.innerHTML = SEARCH_SVG;
    search.appendChild(searchIcon);
    // `input` e `change` do campo próprio não saem do host: a busca chega ao app por `ark-query-change`.
    search.addEventListener("input", (event) => {
      event.stopPropagation();
      this.scheduleSearch();
    });
    search.addEventListener("change", (event) => event.stopPropagation());
    search.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || isComposingKey(event)) return;
      event.preventDefault();
      this.commitSearch();
    });

    const sort = document.createElement("ark-select") as ArkSelect;
    sort.setAttribute("data-ark-chrome", "sort");
    // O <select> nativo também emite `input`, que o ark-select deixa subir.
    sort.addEventListener("input", (event) => event.stopPropagation());
    sort.addEventListener("change", (event) => {
      event.stopPropagation();
      this.applySort(parseSort(sort.value));
    });

    const views = document.createElement("ark-toggle-group") as ArkToggleGroup;
    views.setAttribute("data-ark-chrome", "views");
    for (const [layout, icon] of [
      ["table", TABLE_SVG],
      ["cards", CARDS_SVG]
    ]) {
      const toggle = document.createElement("ark-toggle") as ArkToggle;
      toggle.setAttribute("value", layout);
      toggle.innerHTML = icon;
      views.appendChild(toggle);
    }
    views.addEventListener("change", (event) => {
      event.stopPropagation();
      const value = (event as CustomEvent<{ value?: string }>).detail?.value;
      const current = this.resolvedView;
      if (value !== "table" && value !== "cards") {
        // Clicar na visualização ativa a soltaria: o seletor sempre tem uma escolhida.
        views.setAttribute("value", current);
        return;
      }
      if (value === current) return;
      this.setAttribute("view", value);
      const detail: ArkDataViewViewChangeDetail = { view: value };
      this.dispatchEvent(new CustomEvent("ark-view-change", { detail, bubbles: true, composed: true }));
    });

    const selection = document.createElement("div");
    selection.setAttribute("data-ark-chrome", "selection");
    const selectionAll = document.createElement("ark-checkbox") as ArkCheckbox;
    selectionAll.setAttribute("data-ark-chrome", "select-all");
    const selectionCount = document.createElement("span");
    const clear = document.createElement("ark-button") as ArkButton;
    clear.setAttribute("variant", "ghost");
    clear.setAttribute("intent", "neutral");
    clear.addEventListener("click", () => {
      this.announceSelection(0);
      this.clearSelection();
    });
    selection.append(selectionAll, selectionCount, clear);
    selection.addEventListener("change", this.handleSelectChange);

    const content = document.createElement("div");
    content.setAttribute("data-ark-chrome", "content");
    content.addEventListener("click", this.handleContentClick);
    content.addEventListener("keydown", this.handleContentKeydown);
    content.addEventListener("change", this.handleSelectChange);
    // Na captura, para saber da composição antes do app, que grava `rows` ao ouvir o campo.
    content.addEventListener("input", this.handleComposition, true);
    content.addEventListener("compositionend", this.handleComposed);
    content.addEventListener("focusout", this.handleComposed);

    const footer = document.createElement("div");
    footer.setAttribute("data-ark-chrome", "footer");
    const pagination = document.createElement("ark-pagination") as ArkPagination;
    pagination.addEventListener("ark-page-change", (event) => {
      // O evento da paginação composta não sai do host: vira `ark-query-change`.
      event.stopPropagation();
      const detail = (event as CustomEvent<ArkPageChangeDetail>).detail;
      this.changeQuery(detail.pageSize !== this.pageSize ? "page-size" : "page", () => {
        syncAttr(this, "page-size", String(detail.pageSize));
        syncAttr(this, "page", String(detail.page));
      });
    });
    footer.appendChild(pagination);

    this.searchEl = search;
    this.sortEl = sort;
    this.viewsEl = views;
    this.selectionEl = selection;
    this.selectionAllEl = selectionAll;
    this.selectionCountEl = selectionCount;
    this.clearEl = clear;
    this.contentEl = content;
    this.footerEl = footer;
    this.paginationEl = pagination;

    // Em volta dos filhos do usuário, sem movê-los; a posição visual vem da grid em components.css.
    this.arrangeChrome();
  }

  // Conteúdo de uma célula: o que `render` da coluna devolver (nó ou texto), senão o valor do campo como texto.
  private fillCell(
    target: HTMLElement,
    entry: Entry,
    column: ArkDataViewColumn,
    layout: ArkDataViewLayout,
    actionable = false
  ): void {
    const value = valueAt(entry.row, column.key);
    const custom =
      typeof column.render === "function"
        ? column.render({ row: entry.row, column, value, index: entry.index, view: layout })
        : undefined;
    const holder = actionable ? this.createRowButton(target) : target;
    if (custom instanceof Node) this.placeNode(holder, custom, entry, column.key);
    else holder.textContent = custom === null || custom === undefined ? textOf(value, this.dateLocale) : String(custom);
    applyTestHooks(this, "data-view", target, "cell");
  }

  // O botão de `row-button`, em volta do conteúdo da célula: o clique nele sobe e aciona a linha, como o dela.
  private createRowButton(cell: HTMLElement): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-ark-chrome", "row-button");
    button.className =
      "ark:max-w-full ark:cursor-pointer ark:rounded ark:[text-align:inherit] ark:break-words ark:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring";
    applyTestHooks(this, "data-view", button, "row-button");
    cell.appendChild(button);
    return button;
  }

  private readonly handleComposition = (event: Event): void => {
    const field = event.target as HTMLInputElement;
    this.composing = (event as InputEvent).isComposing ? { field, text: field.value } : null;
  };

  private readonly handleComposed = (): void => {
    this.composing = null;
    this.redrawLater();
  };

  // Um acento por tecla morta ou uma palavra no teclado do celular ainda pela metade: sair da página a interromperia, e
  // o redesenho espera. Um texto trocado por código (a máscara do app) já a encerrou, sem evento nenhum.
  private isComposing(): boolean {
    if (!this.composing) return false;
    const { field, text } = this.composing;
    return field === document.activeElement && field.value === text;
  }

  // A passada que faltou. Numa tarefa à parte, depois do `input` com que o Firefox encerra uma composição.
  private redrawLater(): void {
    window.setTimeout(() => {
      if (this.outdated && this.isConnected && !this.isComposing()) this.updateAppearance();
    });
  }

  // Um nó que o app (ou o wrapper) devolve de novo só muda de lugar, com o foco que estiver dentro dele.
  private placeNode(target: HTMLElement, node: Node, entry: Entry, column: string | null): void {
    const active = document.activeElement;
    if (active && node.contains(active)) quietly(active, () => target.appendChild(node));
    else target.appendChild(node);
    this.appCells.push({ el: target, id: entry.id, column });
  }

  private createHandle(entry: Entry, ctx: RenderContext): HTMLButtonElement {
    const handle = document.createElement("button");
    handle.type = "button";
    handle.setAttribute("data-ark-chrome", "handle");
    handle.setAttribute("data-ark-control", "");
    const label = `${ctx.locale.reorder} ${this.primaryText(entry.row)}`.trim();
    handle.setAttribute("aria-label", label);
    handle.setAttribute("aria-haspopup", "menu");
    handle.setAttribute("aria-expanded", "false");
    handle.title = ctx.locale.reorder;
    handle.disabled = !ctx.canReorder;
    handle.innerHTML = GRIP_SVG;
    handle.className =
      "ark:inline-flex ark:h-6 ark:w-6 ark:shrink-0 ark:cursor-grab ark:touch-none ark:items-center ark:justify-center ark:rounded ark:text-fg-muted ark:outline-none ark:transition-colors ark:hover:bg-surface-strong ark:hover:text-fg ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring ark:disabled:cursor-not-allowed ark:disabled:opacity-40 ark:disabled:hover:bg-transparent";
    handle.addEventListener("pointerdown", this.handleDragStart);
    handle.addEventListener("pointermove", this.handleDragMove);
    handle.addEventListener("pointerup", this.handleDragEnd);
    handle.addEventListener("pointercancel", this.handleDragEnd);
    handle.addEventListener("click", this.handleHandleClick);
    handle.addEventListener("keydown", this.handleHandleKeydown);
    applyTestHooks(this, "data-view", handle, "handle");
    return handle;
  }

  private createRowCheckbox(entry: Entry, ctx: RenderContext): ArkCheckbox {
    const box = document.createElement("ark-checkbox") as ArkCheckbox;
    box.setAttribute("data-ark-chrome", "select");
    box.setAttribute("data-ark-control", "");
    box.setAttribute("size", ctx.size.check);
    box.setAttribute("aria-label", `${ctx.locale.selectRow} ${this.primaryText(entry.row)}`.trim());
    applyTestHooks(this, "data-view", box, "select");
    return box;
  }

  /** Intent do destaque do registro, validado; `null` sem `rowIntent`, sem destaque ou com um nome desconhecido. */
  private intentOf(row: ArkDataViewRow): ArkIntent | null {
    const value = this.intentFactory?.(row);
    if (typeof value !== "string" || !value) return null;
    const intent = normalizeIntent(value);
    return intent === value.toLowerCase() ? intent : null;
  }

  // As cores do destaque vão em propriedades próprias no nó da linha ou do card: as classes (literais, para o
  // Tailwind) leem delas, e a faixa usa o `-soft-fg`, que tem 3:1 sobre o `-soft` em todo intent nos dois temas (a cor
  // do próprio intent fica abaixo disso no `warning` claro).
  private paintIntent(rowEl: HTMLElement, intent: ArkIntent): void {
    rowEl.dataset.arkIntent = intent;
    rowEl.style.setProperty("--ark-data-view-intent", `var(--ark-color-${intent}-soft-fg)`);
    rowEl.style.setProperty("--ark-data-view-intent-soft", `var(--ark-color-${intent}-soft)`);
  }

  /** O texto do destaque como nó oculto da tela, ou `null` sem `rowIntentLabel` ou com texto vazio. */
  private intentLabelEl(row: ArkDataViewRow): HTMLSpanElement | null {
    const text = this.intentLabelFactory?.(row);
    if (typeof text !== "string" || !text.trim()) return null;
    const label = document.createElement("span");
    label.className = "ark:sr-only";
    label.textContent = `${text.trim()}, `;
    applyTestHooks(this, "data-view", label, "row-intent");
    return label;
  }

  // `main` é a coluna que leva o botão de `row-button`; sem ela, quem recebe o foco é a linha. A linha continua uma
  // linha para o leitor de tela, então a dica é que diz que ela se aciona.
  private registerRow(rowEl: HTMLElement, entry: Entry, ctx: RenderContext, main: ArkDataViewColumn | undefined): void {
    rowEl.dataset.arkRow = entry.id;
    if (ctx.clickable && !main) {
      rowEl.tabIndex = 0;
      rowEl.setAttribute("aria-describedby", this.hintId);
    }
    this.rowEls.set(entry.id, rowEl);
    this.rowOrder.push(rowEl);
  }

  /** Soma as classes de `rowClass`, depois das do componente. */
  private addRowClass(rowEl: HTMLElement, row: ArkDataViewRow): void {
    const value = this.classFactory?.(row);
    if (typeof value === "string") rowEl.classList.add(...value.split(/\s+/).filter(Boolean));
  }

  /** O texto a que as linhas clicáveis se ligam por `aria-describedby`, um só para todas. */
  private createHint(locale: ArkLocale): HTMLSpanElement {
    const hint = document.createElement("span");
    hint.id = this.hintId;
    hint.hidden = true;
    hint.textContent = locale.activateHint;
    return hint;
  }

  private buildTable(ctx: RenderContext): HTMLTableElement {
    const { locale, size } = ctx;
    const sort = this.sort;
    const table = document.createElement("table");
    table.className = "ark:w-full ark:border-collapse ark:text-left";
    if (ctx.label) table.setAttribute("aria-label", ctx.label);

    const headRow = document.createElement("tr");
    const headBase = "ark:border-b ark:border-border ark:bg-surface-muted ark:font-semibold ark:text-fg-soft";
    const control = "ark:w-0 ark:whitespace-nowrap";

    if (ctx.reorderable) {
      const th = document.createElement("th");
      th.className = [headBase, control, size.cell].join(" ");
      const hidden = document.createElement("span");
      hidden.className = "ark:sr-only";
      hidden.textContent = locale.reorder;
      th.appendChild(hidden);
      headRow.appendChild(th);
    }
    if (ctx.selectable) {
      const th = document.createElement("th");
      th.className = [headBase, control, size.cell].join(" ");
      const all = document.createElement("ark-checkbox") as ArkCheckbox;
      all.setAttribute("data-ark-chrome", "select-all");
      all.setAttribute("size", size.check);
      all.setAttribute("aria-label", locale.selectAll);
      all.className = "ark:align-middle";
      applyTestHooks(this, "data-view", all, "select-all");
      th.appendChild(all);
      headRow.appendChild(th);
      this.headAllEl = all;
    }

    for (const column of ctx.columns) {
      const th = document.createElement("th");
      th.scope = "col";
      th.className = [headBase, "ark:whitespace-nowrap", size.cell, ALIGNMENTS[column.align ?? "left"] ?? ""].join(" ");
      if (column.width) th.style.width = column.width;
      const label = column.label ?? column.key;
      if (column.sortable) {
        const state = sort && sort.key === column.key ? sort.direction : "none";
        th.setAttribute("aria-sort", state === "asc" ? "ascending" : state === "desc" ? "descending" : "none");
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.arkSortKey = column.key;
        button.className = [
          "ark:inline-flex ark:cursor-pointer ark:items-center ark:gap-1 ark:rounded ark:font-semibold ark:outline-none ark:transition-colors ark:hover:text-fg ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring",
          state === "none" ? "" : "ark:text-fg"
        ]
          .join(" ")
          .trim();
        const text = document.createElement("span");
        text.textContent = label;
        const icon = document.createElement("span");
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = SORT_SVG[state];
        button.append(text, icon);
        applyTestHooks(this, "data-view", button, "sort-button");
        th.appendChild(button);
      } else {
        th.textContent = label;
      }
      applyTestHooks(this, "data-view", th, "header");
      headRow.appendChild(th);
    }
    const head = document.createElement("thead");
    head.appendChild(headRow);

    const main = ctx.rowButton ? (ctx.columns.find((column) => column.rowHeader) ?? ctx.columns[0]) : undefined;
    const body = document.createElement("tbody");
    for (const entry of ctx.entries) {
      const tr = document.createElement("tr");
      this.registerRow(tr, entry, ctx, main);
      const intent = this.intentOf(entry.row);
      if (intent) this.paintIntent(tr, intent);
      // Sem outline-none: ele zeraria o estilo do outline que o foco da linha clicável usa (um anel por box-shadow
      // não desenha num <tr>).
      tr.className = [
        "ark:border-b ark:border-border ark:transition-colors ark:last:border-b-0 ark:data-[ark-selected]:bg-primary-soft",
        FORCED_ROW,
        intent ? "ark:bg-(--ark-data-view-intent-soft)" : "",
        ctx.clickable
          ? "ark:cursor-pointer ark:hover:bg-surface-muted ark:focus-visible:bg-surface-muted ark:focus-visible:outline-2 ark:focus-visible:-outline-offset-2 ark:focus-visible:outline-primary-ring"
          : ""
      ]
        .join(" ")
        .trim();

      if (ctx.reorderable) {
        const td = document.createElement("td");
        td.setAttribute("data-ark-control", "");
        td.className = [control, size.cell, "ark:align-middle"].join(" ");
        td.appendChild(this.createHandle(entry, ctx));
        tr.appendChild(td);
      }
      if (ctx.selectable) {
        const td = document.createElement("td");
        td.setAttribute("data-ark-control", "");
        td.className = [control, size.cell, "ark:align-middle"].join(" ");
        const box = this.createRowCheckbox(entry, ctx);
        box.className = "ark:align-middle";
        td.appendChild(box);
        tr.appendChild(td);
      }
      for (const column of ctx.columns) {
        // A coluna `rowHeader` é o cabeçalho da linha (<th scope="row">): andando pelas outras colunas, o leitor de
        // tela anuncia de qual registro é a célula. O peso da fonte segue o da célula comum.
        const cell = document.createElement(column.rowHeader ? "th" : "td");
        if (column.rowHeader) cell.scope = "row";
        cell.className = [
          size.cell,
          "ark:align-middle",
          column.rowHeader ? "ark:font-normal" : "",
          ALIGNMENTS[column.align ?? "left"] ?? ""
        ]
          .filter(Boolean)
          .join(" ");
        this.fillCell(cell, entry, column, "table", column === main);
        tr.appendChild(cell);
      }
      if (intent) {
        // A faixa na primeira célula (a sombra não desenha num <tr>); o texto, no cabeçalho da linha.
        tr.firstElementChild?.classList.add(...INTENT_STRIPE.split(" "));
        const label = this.intentLabelEl(entry.row);
        const columnCells = tr.children.length - ctx.columns.length;
        const header = ctx.columns.findIndex((column) => column.rowHeader);
        const cell = tr.children[columnCells + Math.max(header, 0)];
        // Com `row-button`, dentro do botão: é ele que o Tab alcança, e o destaque faz parte do nome.
        if (label && cell) (main ? cell.firstElementChild : cell)?.prepend(label);
      }
      this.addRowClass(tr, entry.row);
      applyTestHooks(this, "data-view", tr, "row");
      body.appendChild(tr);
    }

    table.append(head, body);
    applyTestHooks(this, "data-view", table, "table");
    return table;
  }

  private buildCards(ctx: RenderContext): HTMLUListElement {
    const { size } = ctx;
    const cardColumns = this.cardColumns;
    const titles = ctx.columns.filter((column) => column.cardRole === "title");
    const fields = ctx.columns.filter((column) => column.cardRole !== "title");

    // Um corpo desenhado pelo app (`cardRender`) não tem campo do componente em que pôr o botão: sem título, o card
    // continua recebendo o foco.
    const main = ctx.rowButton ? (titles[0] ?? (this.cardFactory ? undefined : fields[0])) : undefined;
    const list = document.createElement("ul");
    // list-style none tira a semântica de lista em alguns leitores de tela; o role a devolve.
    list.setAttribute("role", "list");
    if (ctx.label) list.setAttribute("aria-label", ctx.label);
    list.className = "ark:grid ark:list-none ark:gap-3";
    list.style.gridTemplateColumns = "repeat(auto-fill, minmax(min(100%, var(--ark-data-view-card-min, 16rem)), 1fr))";

    for (const entry of ctx.entries) {
      const card = document.createElement("li");
      this.registerRow(card, entry, ctx, main);
      const intent = this.intentOf(entry.row);
      if (intent) this.paintIntent(card, intent);
      card.className = [
        "ark:relative ark:flex ark:min-w-0 ark:flex-col ark:rounded-lg ark:border ark:border-border ark:text-fg ark:outline-none ark:transition-colors ark:data-[ark-selected]:border-primary ark:data-[ark-selected]:bg-primary-soft",
        FORCED_ROW,
        intent ? `ark:bg-(--ark-data-view-intent-soft) ${INTENT_STRIPE}` : "ark:bg-surface",
        size.card,
        ctx.clickable
          ? "ark:cursor-pointer ark:hover:border-border-strong ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring"
          : ""
      ]
        .join(" ")
        .trim();

      if (ctx.reorderable || ctx.selectable || titles.length > 0) {
        const head = document.createElement("div");
        head.className = "ark:flex ark:items-center ark:gap-2";
        if (ctx.reorderable) head.appendChild(this.createHandle(entry, ctx));
        if (ctx.selectable) head.appendChild(this.createRowCheckbox(entry, ctx));
        const title = document.createElement("div");
        title.className = "ark:min-w-0 ark:flex-1 ark:font-semibold";
        for (const column of titles) {
          const line = document.createElement("div");
          line.className = "ark:min-w-0 ark:break-words";
          this.fillCell(line, entry, column, "cards", column === main);
          title.appendChild(line);
        }
        head.appendChild(title);
        card.appendChild(head);
      }

      const custom = this.cardFactory ? this.cardFactory({ row: entry.row, index: entry.index }) : undefined;
      if (custom !== null && custom !== undefined) {
        const body = document.createElement("div");
        body.className = "ark:min-w-0";
        if (custom instanceof Node) this.placeNode(body, custom, entry, null);
        else body.textContent = String(custom);
        applyTestHooks(this, "data-view", body, "card-body");
        card.appendChild(body);
      } else if (fields.length > 0) {
        const grid = document.createElement("dl");
        grid.className = ["ark:grid ark:gap-x-4 ark:gap-y-2", CARD_COLUMNS[cardColumns]].join(" ");
        for (const column of fields) {
          const field = document.createElement("div");
          const span = Math.min(cardColumns, Math.max(1, Math.floor(Number(column.cardSpan) || 1)));
          field.className = ["ark:min-w-0", CARD_SPANS[span]].join(" ");
          const term = document.createElement("dt");
          term.textContent = column.label ?? column.key;
          // Sobre o fundo `-soft` de um destaque o `fg-muted` fica abaixo de 4,5:1 no tema claro (danger e info): o
          // rótulo passa a `fg-soft`, acima de 9:1 em todo intent.
          term.className =
            column.cardLabel === false
              ? "ark:sr-only"
              : [intent ? "ark:text-fg-soft" : "ark:text-fg-muted", size.label].join(" ");
          const description = document.createElement("dd");
          description.className = "ark:min-w-0 ark:break-words";
          this.fillCell(description, entry, column, "cards", column === main);
          field.append(term, description);
          grid.appendChild(field);
        }
        card.appendChild(grid);
      }

      const intentLabel = intent ? this.intentLabelEl(entry.row) : null;
      const button = main && card.querySelector('[data-ark-chrome="row-button"]');
      if (intentLabel) (button || card).prepend(intentLabel);
      this.addRowClass(card, entry.row);
      applyTestHooks(this, "data-view", card, "card");
      list.appendChild(card);
    }

    applyTestHooks(this, "data-view", list, "list");
    return list;
  }

  // Placeholders de carregamento, na forma da apresentação em uso: linhas com uma barra por coluna, ou cards.
  private buildSkeleton(ctx: RenderContext): HTMLElement {
    const count = Math.min(SKELETON_ROWS, this.pageSize || SKELETON_ROWS);
    const bar = (): HTMLElement => {
      const skeleton = document.createElement("ark-skeleton");
      skeleton.setAttribute("animated", "");
      return skeleton;
    };

    if (ctx.layout === "table") {
      const table = document.createElement("table");
      // Linhas sem nada escrito: para o leitor de tela, só o `aria-busy` do conteúdo.
      table.setAttribute("aria-hidden", "true");
      table.className = "ark:w-full ark:border-collapse";
      const body = document.createElement("tbody");
      const columns = Math.max(1, ctx.columns.length);
      for (let row = 0; row < count; row += 1) {
        const tr = document.createElement("tr");
        tr.className = "ark:border-b ark:border-border ark:last:border-b-0";
        for (let column = 0; column < columns; column += 1) {
          const td = document.createElement("td");
          td.className = ctx.size.cell;
          td.appendChild(bar());
          tr.appendChild(td);
        }
        body.appendChild(tr);
      }
      table.appendChild(body);
      return table;
    }

    const list = document.createElement("div");
    list.className = "ark:grid ark:gap-3";
    list.style.gridTemplateColumns = "repeat(auto-fill, minmax(min(100%, var(--ark-data-view-card-min, 16rem)), 1fr))";
    for (let index = 0; index < count; index += 1) {
      const card = document.createElement("div");
      card.className = ["ark:rounded-lg ark:border ark:border-border ark:bg-surface", ctx.size.card].join(" ");
      const skeleton = bar();
      skeleton.setAttribute("rows", "3");
      card.appendChild(skeleton);
      list.appendChild(card);
    }
    return list;
  }

  private contentState(ctx: RenderContext, loading: boolean): ContentState {
    if (ctx.entries.length > 0) return "rows";
    if (loading) return "skeleton";
    // O estado vazio do app vale para a lista sem registros; uma busca sem resultado é outra coisa e fica com a
    // mensagem própria (`noResults`).
    if (this.search.trim()) return "no-results";
    return this.querySelector(':scope > [slot="empty"]') ? "custom-empty" : "no-entries";
  }

  // Tudo o que as linhas, os cards, os placeholders e as mensagens mostram: enquanto a lista não muda, o conteúdo fica
  // como está. Os campos dos registros à vista entram nela para um registro alterado no lugar aparecer na passada
  // seguinte, venha ela de onde vier.
  private drawnInputs(ctx: RenderContext, state: ContentState): unknown[] {
    const read = (names: string[]): unknown[] => names.map((name) => this.getAttribute(name));
    const inputs = [state, getArkLocale(), ...read(TEXT_ATTRIBUTES)];
    if (state === "skeleton") inputs.push(ctx.layout, ctx.size, ctx.columns.length, this.pageSize);
    if (state !== "rows") return inputs;
    inputs.push(ctx.layout, ctx.size, this.columnsModel, this.revision, ...read(ROW_ATTRIBUTES));
    for (const entry of ctx.entries) {
      inputs.push(entry, ...Object.values(entry.row), ...ctx.columns.map((column) => valueAt(entry.row, column.key)));
    }
    return inputs;
  }

  // Refaz o conteúdo quando algo que ele mostra mudou, e devolve o foco ao mesmo controle do mesmo registro. Responde
  // "superseded" quando outra passada já cuidou de tudo: o Chromium dispara `change` e `blur` no campo em foco que sai
  // do documento, e o app que salva ali grava `rows` com o conteúdo pela metade.
  private renderContent(ctx: RenderContext, loading: boolean): "redrawn" | "kept" | "superseded" {
    const state = this.contentState(ctx, loading);
    const inputs = this.drawnInputs(ctx, state);
    const last = this.drawn;
    const stale = inputs.length !== last?.length || inputs.some((input, index) => !Object.is(input, last[index]));
    this.outdated = false;
    this.swapping = true;
    let focus = this.pendingFocus;
    this.pendingFocus = null;
    try {
      // Um arrasto e um menu de mover em andamento não sobrevivem a um conteúdo novo nem à alça que se desliga.
      if (stale || !ctx.canReorder) {
        this.endDrag();
        if (this.menuEl?.open) this.menuEl.hide();
      }
      if (stale) {
        focus ??= this.captureFocus();
        this.drawn = null;
        this.swapContent(ctx, state);
        this.drawn = inputs;
      }
      this.syncContent(ctx, state, loading);
    } finally {
      this.swapping = false;
    }
    if (this.outdated) {
      this.pendingFocus = focus;
      this.updateAppearance();
      return "superseded";
    }
    if (focus) this.restoreFocus(focus);
    return stale ? "redrawn" : "kept";
  }

  // Tabela, cards, placeholders ou vazio, no lugar do que estava.
  private swapContent(ctx: RenderContext, state: ContentState): void {
    this.rowEls.clear();
    this.rowOrder = [];
    this.appCells = [];
    this.visible = ctx.entries;
    this.headAllEl = null;

    const children: HTMLElement[] = [];
    if (state === "rows") {
      children.push(ctx.layout === "table" ? this.buildTable(ctx) : this.buildCards(ctx));
      if (ctx.clickable) children.push(this.createHint(ctx.locale));
    } else if (state === "skeleton") {
      children.push(this.buildSkeleton(ctx));
    } else {
      const message = document.createElement("ark-empty");
      message.setAttribute("heading", state === "no-results" ? ctx.locale.noResults : ctx.locale.noEntries);
      applyTestHooks(this, "data-view", message, "empty");
      children.push(message);
    }
    this.contentEl?.replaceChildren(...children);
  }

  // O que muda em volta das linhas sem refazê-las: a carga, o estado vazio do app e as alças, que uma busca, uma
  // ordenação ou a carga desligam.
  private syncContent(ctx: RenderContext, state: ContentState, loading: boolean): void {
    if (!this.contentEl) return;
    const content = this.contentEl;
    this.toggleAttribute("data-ark-empty", state === "custom-empty");
    content.hidden = state === "custom-empty";
    syncAttr(content, "aria-busy", loading ? "true" : null);
    const boxed = ctx.layout === "table" && (state === "rows" || state === "skeleton");
    content.className = [
      "ark:min-w-0",
      boxed ? "ark:overflow-x-auto ark:rounded-lg ark:border ark:border-border ark:bg-surface" : "",
      loading && state === "rows" ? "ark:pointer-events-none ark:opacity-60" : ""
    ]
      .filter(Boolean)
      .join(" ");
    if (!ctx.reorderable) return;
    for (const rowEl of this.rowOrder) {
      // A alça vem antes das células, então a primeira é a deste componente, e não a de um data-view dentro delas.
      const handle = rowEl.querySelector<HTMLButtonElement>('[data-ark-chrome="handle"]');
      if (handle && handle.disabled === ctx.canReorder) handle.disabled = !ctx.canReorder;
    }
  }

  private captureFocus(): FocusToken | null {
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !this.contentEl?.contains(active)) return null;
    // Primeiro as células do app: nelas pode haver outro data-view, com partes de mesmo nome.
    const cell = this.appCells.find(({ el }) => el !== active && el.contains(active));
    if (cell) {
      const position = focusableElements(cell.el).indexOf(active);
      return { part: "cell", id: cell.id, column: cell.column, node: active, position, text: textRange(active) };
    }
    const sort = active.closest<HTMLElement>("[data-ark-sort-key]");
    if (sort) return { part: "sort", id: sort.dataset.arkSortKey ?? "" };
    if (active.closest('[data-ark-chrome="select-all"]')) return { part: "select-all", id: "" };
    const rowEl = active.closest<HTMLElement>("[data-ark-row]");
    if (!rowEl) return null;
    const id = rowEl.dataset.arkRow ?? "";
    if (active.closest('[data-ark-chrome="handle"]')) return { part: "handle", id };
    if (active.closest('[data-ark-chrome="select"]')) return { part: "select", id };
    if (active.closest('[data-ark-chrome="row-button"]')) return { part: "row-button", id };
    return active === rowEl ? { part: "row", id } : null;
  }

  private restoreFocus(token: FocusToken): void {
    if (!this.contentEl) return;
    if (token.part === "sort") {
      const buttons = Array.from(this.contentEl.querySelectorAll<HTMLElement>("[data-ark-sort-key]"));
      buttons.find((button) => button.dataset.arkSortKey === token.id)?.focus();
      return;
    }
    if (token.part === "select-all") {
      this.headAllEl?.focus();
      return;
    }
    // Sem rolar até o controle do app: numa atualização periódica, a pessoa pode estar lendo outra parte da página.
    if (token.part === "cell") {
      // O app que ouviu o campo sair pode ter levado o foco a outro lugar.
      if (document.activeElement !== document.body) return;
      const { node, text } = token;
      if (this.contentEl.contains(node)) {
        quietly(node, () => node.focus({ preventScroll: true }));
        return;
      }
      // Pela coluna, não pela ordem: nos cards o título vem primeiro.
      const cell = this.appCells.find(({ id, column }) => id === token.id && column === token.column);
      const control = cell && focusableElements(cell.el)[token.position];
      control?.focus({ preventScroll: true });
      if (control && text && textRange(control)) (control as HTMLInputElement).setSelectionRange(...text);
      return;
    }
    const fallback =
      token.index === undefined ? undefined : this.rowOrder[Math.min(token.index, this.rowOrder.length - 1)];
    const rowEl = this.rowEls.get(token.id) ?? fallback;
    if (!rowEl) return;
    if (token.part === "row") rowEl.focus();
    else rowEl.querySelector<HTMLElement>(`[data-ark-chrome="${token.part}"]`)?.focus();
  }

  // Estado das caixas e da barra de seleção, sem refazer o conteúdo (o foco fica na caixa que o usuário marcou).
  private syncSelection(locale: ArkLocale): void {
    if (!this.selectionEl || !this.selectionAllEl || !this.selectionCountEl || !this.clearEl) return;
    const selectable = this.selectable;
    const cards = this.resolvedView === "cards";
    const count = selectable ? this.selection.size : 0;
    const active = document.activeElement;
    const actions = this.querySelector(':scope > [slot="selection"]');
    let marked = 0;

    for (const [index, rowEl] of this.rowOrder.entries()) {
      const selected = selectable && this.selection.has(this.visible[index].id);
      if (selected) marked += 1;
      rowEl.toggleAttribute("data-ark-selected", selected);
      const box = rowEl.querySelector<ArkCheckbox>('ark-checkbox[data-ark-chrome="select"]');
      if (box && box.checked !== selected) box.checked = selected;
    }

    const all = marked > 0 && marked === this.rowOrder.length;
    const some = marked > 0 && !all;
    const countText = locale.selectedCount.replace("{count}", String(count));
    for (const box of [this.headAllEl, this.selectionAllEl]) {
      if (!box) continue;
      if (box.checked !== all) box.checked = all;
      if (box.indeterminate !== some) box.indeterminate = some;
    }

    // Nos cards não há cabeçalho: a barra fica sempre à vista com a caixa de selecionar tudo, rotulada pela
    // contagem. Na tabela ela só aparece enquanto há seleção, com a contagem em texto.
    this.toggleAttribute("data-ark-selecting", count > 0);
    this.selectionEl.hidden = !selectable || (!cards && count === 0) || this.rowOrder.length + count === 0;
    this.selectionAllEl.hidden = !cards;
    syncAttr(this.selectionAllEl, "label", count > 0 ? countText : locale.selectAll);
    this.selectionCountEl.hidden = cards;
    this.selectionCountEl.textContent = countText;
    this.clearEl.hidden = count === 0;
    if (this.clearEl.textContent !== locale.clearSelection) this.clearEl.textContent = locale.clearSelection;

    // "Limpar seleção" e as ações em massa somem com a seleção: o foco que estava nelas vai para a caixa de selecionar
    // tudo, a mais perto dali.
    if (count === 0 && active && (this.clearEl.contains(active) || actions?.contains(active))) {
      (cards ? this.selectionAllEl : this.headAllEl)?.focus();
    }
  }

  // Tabela mais larga que o componente rola na horizontal: a área de rolagem vira uma região focável, para o
  // teclado alcançá-la.
  private syncOverflow(): void {
    if (!this.contentEl) return;
    const content = this.contentEl;
    const overflowing = this.resolvedView === "table" && content.scrollWidth > content.clientWidth + 1;
    const label = overflowing ? this.getAttribute("label") || this.getLocale().viewTable : null;
    syncAttr(content, "tabindex", overflowing ? "0" : null);
    syncAttr(content, "role", overflowing ? "region" : null);
    syncAttr(content, "aria-label", label);
  }

  // No quadro seguinte: medir logo depois de montar as linhas obrigaria o navegador a calcular o layout delas ali mesmo.
  private scheduleOverflow(): void {
    if (this.overflowFrame !== null) return;
    this.overflowFrame = requestAnimationFrame(() => {
      this.overflowFrame = null;
      this.syncOverflow();
    });
  }

  private syncSlots(): void {
    const slots: Array<[string, string]> = [
      ["toolbar", "toolbar"],
      ["selection", "actions"],
      ["empty", "empty"]
    ];
    for (const [slot, part] of slots) {
      const el = this.querySelector<HTMLElement>(`:scope > [slot="${slot}"]`);
      if (el) applyTestHooks(this, "data-view", el, part);
    }
  }

  private applyOwnClasses(next: string[]): void {
    this.syncingClass = true;
    for (const cls of this.ownClasses) {
      if (!next.includes(cls)) this.classList.remove(cls);
    }
    for (const cls of next) {
      if (!this.classList.contains(cls)) this.classList.add(cls);
    }
    this.ownClasses = next;
    this.syncingClass = false;
  }

  private updateAppearance(): void {
    if (
      !this.searchEl ||
      !this.sortEl ||
      !this.viewsEl ||
      !this.selectionEl ||
      !this.selectionAllEl ||
      !this.selectionCountEl ||
      !this.clearEl ||
      !this.contentEl ||
      !this.footerEl ||
      !this.paginationEl
    ) {
      return;
    }

    if (this.swapping || this.isComposing()) {
      this.outdated = true;
      this.redrawLater();
      return;
    }

    const locale = this.getLocale();
    const size = SIZES[this.getSize()];
    const layout = this.resolvedView;
    const computed = this.compute();
    this.computed = computed;
    const loading = this.loading;
    const label = this.getAttribute("label") || "";
    const lang = this.getAttribute("lang");
    const localeJson = this.getAttribute("locale-json");
    const sort = this.sort;
    const columns = this.columnsModel.filter(
      (column) => !column.show || column.show === "both" || column.show === layout
    );
    const reorderable = this.reorderable;
    const clickable = this.clickable;
    const ctx: RenderContext = {
      locale,
      size,
      layout,
      columns,
      entries: computed.entries,
      label,
      selectable: this.selectable,
      reorderable,
      // Uma lista ordenada ou filtrada não tem ordem manual para mudar.
      canReorder: reorderable && !sort && !this.search.trim() && !loading,
      clickable,
      rowButton: clickable && this.rowButton
    };

    this.applyOwnClasses(["ark:text-fg", size.text]);
    syncAttr(this, "data-ark-view", layout);
    this.toggleAttribute("data-ark-narrow", this.narrow);

    // Busca: o que o usuário está digitando não é sobrescrito; só um `search` vindo de fora chega ao campo.
    const placeholder = this.getAttribute("search-placeholder") || locale.search;
    this.searchEl.hidden = !this.searchable;
    syncAttr(this.searchEl, "size", size.control);
    syncAttr(this.searchEl, "placeholder", placeholder);
    syncAttr(this.searchEl, "aria-label", placeholder);
    if (this.searchTimer === null && this.searchEl.value !== this.search) this.searchEl.value = this.search;

    // Ordenação nos cards: sem cabeçalho clicável, um seletor com as colunas ordenáveis nos dois sentidos.
    const sortable = this.columnsModel.filter((column) => column.sortable);
    this.sortEl.hidden = layout !== "cards" || sortable.length === 0;
    syncAttr(this.sortEl, "size", size.control);
    syncAttr(this.sortEl, "aria-label", locale.sortBy);
    this.sortEl.options = [
      { value: "", label: locale.sortBy },
      ...sortable.flatMap((column) => [
        { value: `${column.key}:asc`, label: `${column.label ?? column.key} (${locale.sortAscending})` },
        { value: `${column.key}:desc`, label: `${column.label ?? column.key} (${locale.sortDescending})` }
      ])
    ];
    const sortValue = sort ? `${sort.key}:${sort.direction}` : "";
    if (this.sortEl.value !== sortValue) this.sortEl.value = sortValue;

    // Seletor de visualização: à vista por padrão; `no-view-selector` o esconde sem tirar o efeito de `view`.
    this.viewsEl.hidden = this.noViewSelector;
    syncAttr(this.viewsEl, "size", size.toggle);
    syncAttr(this.viewsEl, "aria-label", locale.viewMode);
    syncAttr(this.viewsEl, "value", layout);
    for (const toggle of Array.from(this.viewsEl.querySelectorAll<ArkToggle>("ark-toggle"))) {
      const name = toggle.value === "cards" ? locale.viewCards : locale.viewTable;
      syncAttr(toggle, "aria-label", name);
      toggle.title = name;
      applyTestHooks(this, "data-view", toggle, `view-${toggle.value}`);
    }

    const content = this.renderContent(ctx, loading);
    if (content === "superseded") return;

    this.selectionEl.className = ["ark:flex ark:flex-wrap ark:items-center ark:gap-2 ark:text-fg-soft", size.text].join(
      " "
    );
    syncAttr(this.selectionAllEl, "size", size.check);
    syncAttr(this.clearEl, "size", size.control === "xl" ? "md" : size.control === "lg" ? "sm" : "xs");
    this.syncSelection(locale);

    // Paginação: só com `page-size`, e enquanto há o que paginar.
    this.footerEl.hidden = computed.pageSize === 0 || computed.total === 0;
    if (computed.pageSize > 0) {
      // Com `label`, o nome da navegação diz de qual lista ela é.
      const name = label ? `${locale.pagination}: ${label}` : locale.pagination;
      const own =
        this.paginationLabel === null || this.paginationEl.getAttribute("aria-label") === this.paginationLabel;
      if (own) syncAttr(this.paginationEl, "aria-label", name);
      if (own) this.paginationLabel = name;
      const sizes = this.pageSizes;
      syncAttr(this.paginationEl, "total", String(computed.total));
      syncAttr(this.paginationEl, "page-size", String(computed.pageSize));
      syncAttr(this.paginationEl, "page", String(computed.page));
      syncAttr(this.paginationEl, "page-sizes", sizes.length > 0 ? sizes.join(",") : null);
      syncAttr(this.paginationEl, "size", size.control);
      syncAttr(this.paginationEl, "lang", lang);
      syncAttr(this.paginationEl, "locale-json", localeJson);
      this.paginationEl.toggleAttribute("disabled", loading);
    }

    this.syncSlots();
    applyTestHooks(this, "data-view", this);
    applyTestHooks(this, "data-view", this.searchEl, "search");
    applyTestHooks(this, "data-view", this.sortEl, "sort");
    applyTestHooks(this, "data-view", this.viewsEl, "views");
    applyTestHooks(this, "data-view", this.selectionEl, "selection");
    applyTestHooks(this, "data-view", this.selectionAllEl, "select-all");
    applyTestHooks(this, "data-view", this.selectionCountEl, "selection-count");
    applyTestHooks(this, "data-view", this.clearEl, "clear-selection");
    applyTestHooks(this, "data-view", this.contentEl, "content");
    applyTestHooks(this, "data-view", this.footerEl, "footer");
    applyTestHooks(this, "data-view", this.paginationEl, "pagination");

    this.scheduleOverflow();

    // Para quem preenche as células depois (os wrappers de framework): o conteúdo acabou de ser refeito.
    if (content === "redrawn") this.dispatchEvent(new CustomEvent("ark-render"));
  }
}

export default ArkDataView;
