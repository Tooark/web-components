// Consulta de elementos focáveis por Tab, compartilhada pelo focus trap e por
// quem precisa do primeiro focável de um painel (dialog, drawer, palette).

/** Área editável. `contenteditable="false"` é uma ilha não editável dentro de uma. */
const EDITABLE_SELECTOR = '[contenteditable]:not([contenteditable="false"])';

/** Candidatos a foco por Tab; a lista é filtrada depois por tabindex negativo, `disabled`, `inert` e visibilidade. */
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button",
  "input",
  "select",
  "textarea",
  "iframe",
  "summary",
  "audio[controls]",
  "video[controls]",
  EDITABLE_SELECTOR,
  "[tabindex]"
].join(",");

/** O elemento é desenhado: fica de fora o que está em `display: none`, invisível ou num `<details>` fechado. */
function isDrawn(el: Element): boolean {
  return typeof el.checkVisibility === "function"
    ? el.checkVisibility({ visibilityProperty: true })
    : el.getClientRects().length > 0;
}

/**
 * O navegador para o Tab neste elemento. `tabIndex` já reflete o padrão de cada um (-1 em `<a>` sem href, 0 em button,
 * o atributo em custom elements), menos em três casos sem o atributo: a área editável e, no WebKit, a mídia com
 * controles respondem -1 e são parada; um link dentro de uma área editável responde 0 e não é.
 */
function isTabStop(el: HTMLElement): boolean {
  if (el.hasAttribute("tabindex")) return el.tabIndex >= 0;
  if (el.matches("audio[controls], video[controls]")) return true;
  // Uma área editável dentro de outra não é parada: só a de fora.
  if (el.matches(EDITABLE_SELECTOR)) return !el.parentElement?.isContentEditable;
  if (el.matches("a[href]") && el.isContentEditable) return false;
  return el.tabIndex >= 0;
}

/** Dois rádios nativos do mesmo grupo: o Tab entra num deles, e entre eles quem anda são as setas. */
function isSameRadioGroup(a: Element | null, b: Element): boolean {
  return (
    a !== b &&
    a instanceof HTMLInputElement &&
    b instanceof HTMLInputElement &&
    a.type === "radio" &&
    b.type === "radio" &&
    a.name !== "" &&
    a.name === b.name &&
    a.form === b.form &&
    a.getRootNode() === b.getRootNode()
  );
}

/** Rádio sem marca num grupo que já tem um marcado: a parada do grupo é o marcado. */
function isSkippedRadio(el: HTMLElement): boolean {
  if (!(el instanceof HTMLInputElement) || el.type !== "radio" || el.checked || !el.name) return false;
  const group = (el.getRootNode() as ParentNode).querySelectorAll(`input[name="${CSS.escape(el.name)}"]:checked`);
  return Array.from(group).some((other) => isSameRadioGroup(other, el));
}

function isTabbable(el: HTMLElement): boolean {
  if (!el.matches(FOCUSABLE_SELECTOR) || !isTabStop(el)) return false;
  // `:disabled` cobre o <fieldset disabled> em volta; o atributo, um custom element.
  if (el.matches(":disabled") || el.hasAttribute("disabled")) return false;
  if (el instanceof HTMLInputElement && el.type === "hidden") return false;
  if (el.closest("[inert]")) return false;
  return isDrawn(el) && !isSkippedRadio(el);
}

/**
 * O elemento ainda aceita o foco: está na página, é de um tipo focável (o `tabindex` pode ser negativo), não está
 * `disabled` (um `<fieldset disabled>` ancestral conta), não está em `inert` e é desenhado. É o que o focus trap
 * confere quando o foco cai no body sem um `focusin` que diga para onde foi.
 */
export function canHoldFocus(el: HTMLElement): boolean {
  if (!el.isConnected || !el.matches(FOCUSABLE_SELECTOR) || el.matches(":disabled") || el.closest("[inert]")) {
    return false;
  }
  return isDrawn(el);
}

/**
 * Elementos que entram na ordem de Tab dentro de `root`, na ordem do DOM: com tabindex não negativo, sem
 * `disabled` nem `inert`, visíveis; de um grupo de rádios nativos com um marcado, só ele. `root` não entra na lista, nem
 * o que está dentro de um shadow root. Não reordena por tabindex positivo, que a lib não usa.
 */
export function focusableElements(root: Element): HTMLElement[] {
  if (typeof window === "undefined") return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(isTabbable);
}

// --- Caminho do Tab, para o focus trap ---

/** Os elementos na ordem em que o Tab os encontra: a do que é desenhado, com o shadow root aberto e os slots seguidos. */
function inTabOrder(elements: Iterable<Element>, order: HTMLElement[] = []): HTMLElement[] {
  for (const el of elements) {
    if (el.hasAttribute("inert")) continue;
    order.push(el as HTMLElement);
    const slotted = el instanceof HTMLSlotElement ? el.assignedElements() : [];
    inTabOrder(slotted.length > 0 ? slotted : (el.shadowRoot ?? el).children, order);
  }
  return order;
}

/**
 * Área com rolagem própria e sem `tabindex`. Para o Tab nela é decisão do navegador: o Firefox sempre para, o Chromium só
 * sem nada focável dentro, o WebKit nunca. Onde ela não é parada, `focus()` não faz nada.
 */
function isScroller(el: Element): boolean {
  if (el.hasAttribute("tabindex")) return false;
  if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth) return false;
  const { overflowX, overflowY } = getComputedStyle(el);
  return [overflowX, overflowY].some((value) => value === "auto" || value === "scroll");
}

/** Componente de terceiros com o shadow root fechado: por fora, uma caixa sem conteúdo nenhum. */
function isSealed(el: Element): boolean {
  return (
    el.localName.includes("-") &&
    !el.localName.startsWith("ark-") &&
    !el.shadowRoot &&
    !el.hasChildNodes() &&
    el.matches(":defined") &&
    isDrawn(el)
  );
}

/** O caminho do Tab (ou do Shift+Tab, com `back`) a partir de um elemento do painel. */
export type TabRoute = {
  /** Ainda há parada antes da ponta do painel, ou só o navegador sabe se há: o Tab fica com ele. */
  open: boolean;
  /** Por onde o foco segue quando não é o navegador que o leva: até a ponta e, dada a volta, até o ponto de partida. */
  candidates: HTMLElement[];
};

/**
 * Traça o caminho do Tab em `root` a partir de `from`, que pode não ser uma parada: um item de menu, uma área que rola,
 * um componente de terceiros. Com o foco no próprio `root`, o Tab segue dali e o Shift+Tab vai à última parada; com o
 * foco fora dele, os dois vão à ponta.
 */
export function tabRoute(root: Element, from: Element | null, back: boolean): TabRoute {
  const order = inTabOrder(root.children).filter((el) => !isSameRadioGroup(from, el));
  if (back) order.reverse();
  const at = from ? order.indexOf(from as HTMLElement) : -1;
  const next = at >= 0 ? at + 1 : from === root && !back ? 0 : order.length;
  const ahead = order.slice(next);
  // Com o foco num elemento que não é focável, ele está num shadow root fechado, com paradas que não se veem daqui.
  const hidden = at >= 0 && from !== null && !from.shadowRoot && !from.matches(FOCUSABLE_SELECTOR) && !isScroller(from);
  return {
    open: hidden || ahead.some((el) => isTabbable(el) || isSealed(el)),
    candidates: [...ahead, ...order.slice(0, next)]
  };
}

/** O elemento pode receber o foco pelo Tab: é uma parada, ou uma área que rola, que só alguns navegadores contam. */
export function mayTakeFocus(el: HTMLElement): boolean {
  return isTabbable(el) || isScroller(el);
}
