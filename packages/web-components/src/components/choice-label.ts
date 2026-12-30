import type { ArkSize } from "@tooark/core";

// O rótulo em filhos do ark-checkbox, do ark-radio e do ark-switch: como ele se arruma ao lado do controle, e de quem é
// um clique nele.

/** Controles nativos. Contam também em volta do host: um <label> do app já repassa o clique ao controle de dentro. */
const NATIVE_CONTROLS = "a, button, input, select, textarea, label, [contenteditable]";

/** Os que são o próprio host, com `role` (ark-button, ark-toggle), e os que têm o papel só no botão de dentro. */
const DRAWN_CONTROLS =
  '[role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"], [role="option"], [role="combobox"], [role="slider"], [role="textbox"], ark-checkbox, ark-radio, ark-switch';

/**
 * O clique foi num controle ou link que o app pôs no rótulo, e que fica com ele. Os desenhados contam só dentro do host
 * (um ancestral clicável do app não desliga o rótulo) e pelo caminho do evento: o ark-copy-button troca o ícone clicado
 * antes de o clique chegar aqui.
 */
export function clickOnInnerControl(event: MouseEvent, host: Element): boolean {
  if ((event.target as Element).closest(NATIVE_CONTROLS) !== null) return true;
  const path = event.composedPath();
  return path.slice(0, path.indexOf(host)).some((node) => node instanceof Element && node.matches(DRAWN_CONTROLS));
}

/**
 * Chama `update` quando o rótulo em filhos muda: um nó que entra no host ou sai dele, ou um texto escrito no lugar (o
 * `{{ texto }}` do Angular e do Vue é um nó que entra vazio e recebe o texto quando ele chega).
 */
export function observeLabel(host: Element, update: () => void): MutationObserver {
  const observer = new MutationObserver((records) => {
    // O componente troca os próprios textos por inteiro, nunca no lugar: um `characterData` é sempre do app.
    if (records.some((record) => record.type === "characterData" || record.target === host)) update();
  });
  observer.observe(host, { childList: true, characterData: true, subtree: true });
  return observer;
}

/** O que fica ao lado do texto, como item de uma linha: um ícone, ou um campo no meio dele ("Depois de [10] vezes"). */
const ROW_ITEMS = /^(svg|img|input|select|textarea|ark-(input|textarea|select|combobox|datepicker|slider))(-wrapper)?$/;

/** `phrase`: texto corrido ao lado do controle; `element`: um elemento só, que pode encolher; `row`: o resto. */
export type LabelContent = "phrase" | "element" | "row";

/**
 * Como arrumar o rótulo em filhos. Numa linha flex cada trecho de texto e cada elemento vira uma coluna: serve a um
 * ícone ou a um campo com um texto, e não a uma frase, que é um texto com um link ou mais de um trecho de texto. `own`
 * são os nós do componente.
 */
export function labelContent(host: Element, own: readonly (Element | null)[]): LabelContent {
  let texts = 0;
  let elements = 0;
  let link = false;
  let item = false;
  let inText = false;
  for (const node of Array.from(host.childNodes)) {
    if (node instanceof Text) {
      // Vários nós de texto seguidos são um trecho só (o React cria um para cada valor).
      if (!inText && node.data.trim() !== "") {
        texts += 1;
        inText = true;
      }
    } else if (node instanceof Element && node.localName !== "br") {
      inText = false;
      if (own.includes(node)) continue;
      elements += 1;
      if (node.localName === "a" && node.textContent?.trim()) link = true;
      if (ROW_ITEMS.test(node.localName)) item = true;
    }
  }
  if (item) return "row";
  if (texts > 1 || (texts === 1 && link)) return "phrase";
  return texts === 0 && elements === 1 ? "element" : "row";
}

/** O texto do rótulo em filhos, sem os nós do componente (`own`). */
export function childrenText(host: Element, own: readonly (Element | null)[]): string {
  return Array.from(host.childNodes)
    .filter((node) => node instanceof Text || (node instanceof Element && !own.includes(node)))
    .map((node) => node.textContent)
    .join("")
    .replace(/\s+/g, " ")
    .trim();
}

/** Numa frase o ícone de um link fica na linha do texto: dentro dos `ark-*` todo `svg` nasce como bloco. */
export const PHRASE_ICONS = "ark:[&>*>svg]:inline-block";

/** O lado da caixa do ark-checkbox e do ark-radio em cada `size`. */
const BOX_SIDE: Record<ArkSize, string> = {
  xs: "ark:[--ark-choice-box:0.875rem]",
  sm: "ark:[--ark-choice-box:1rem]",
  md: "ark:[--ark-choice-box:1.25rem]",
  lg: "ark:[--ark-choice-box:1.5rem]",
  xl: "ark:[--ark-choice-box:1.75rem]"
};

/**
 * Classes do host e da caixa com uma frase no rótulo. A caixa flutua na primeira linha, dentro de um recuo que vale para
 * todas, e o host esticado numa linha alta segue com o rótulo no meio. O recuo é `!important` porque a caixa depende
 * dele: um `p-0` do app a poria para fora. `items-center` e `gap` só agem se o app devolver o host a flex.
 */
export function phraseClasses(size: string | null, card: boolean, withHelper: boolean): { host: string; box: string } {
  const side = BOX_SIDE[(size || "md").toLowerCase() as ArkSize] ?? BOX_SIDE.md;
  // No cartão a caixa fica no alto, como nos outros cartões; fora dele, no meio da primeira linha.
  if (card) {
    return {
      host: `${side} ${PHRASE_ICONS} ark:flow-root ark:items-start ark:gap-3 ark:ps-[calc(var(--ark-choice-box)+1.5rem)]!`,
      box: "ark:float-start ark:ms-[calc(-0.75rem-var(--ark-choice-box))]"
    };
  }
  return {
    host: `${side} ${PHRASE_ICONS} ark:inline-block ark:gap-2 ${withHelper ? "ark:content-start" : "ark:content-center"} ark:ps-[calc(var(--ark-choice-box)+0.5rem)]! ark:pt-[max(0px,calc((var(--ark-choice-box)-1lh)/2))]`,
    box: "ark:float-start ark:ms-[calc(-0.5rem-var(--ark-choice-box))] ark:mt-[calc((1lh-var(--ark-choice-box))/2)]"
  };
}
