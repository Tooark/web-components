// Base dos Custom Elements que também carrega fora do navegador. No SSR (Node, Angular SSR, Next, Nuxt) não existe
// HTMLElement, e um `extends HTMLElement` no topo do módulo derrubaria o import de quem só renderiza o HTML; lá a
// base é uma classe vazia, e os elementos só passam a existir no cliente, quando registerTooark*() os define.

import { noteCopy } from "./clean-copy";

// Propriedades globais do HTML. Num custom element o React 19 grava a propriedade em vez do atributo, e o navegador
// converte o que receber: um `title` que volta a `undefined` virava a dica "undefined", um `lang` assim passava o
// componente para o inglês, `translate="no"` virava "yes", e um `tabIndex` ausente virava 0, com o cartão que deixou de
// ser focável ainda no Tab. Numa tag nativa o React usa o atributo; aqui a ausência o remove, e um texto vai para ele
// como veio. Um controle que grava o próprio `tabindex` no host observa o atributo e o repõe.
const GLOBAL_PROPS = [
  "accessKey",
  "dir",
  "draggable",
  "enterKeyHint",
  "id",
  "inputMode",
  "lang",
  "slot",
  "tabIndex",
  "title",
  "translate"
];

function createBase(): typeof HTMLElement {
  if (typeof HTMLElement === "undefined") return class {} as unknown as typeof HTMLElement;

  class Base extends HTMLElement {
    constructor() {
      super();
      noteCopy(this);
    }
  }
  for (const name of GLOBAL_PROPS) {
    const native =
      Object.getOwnPropertyDescriptor(HTMLElement.prototype, name) ??
      Object.getOwnPropertyDescriptor(Element.prototype, name);
    // Um DOM de testes (jsdom) pode não ter a propriedade: sem ela o React já usa o atributo.
    if (!native?.get || !native.set) continue;
    const { get, set } = native;
    Object.defineProperty(Base.prototype, name, {
      configurable: true,
      enumerable: true,
      get(this: HTMLElement): unknown {
        return get.call(this);
      },
      set(this: HTMLElement, value: unknown): void {
        if (value === undefined || value === null) this.removeAttribute(name.toLowerCase());
        else if (typeof value === "string") this.setAttribute(name.toLowerCase(), value);
        else set.call(this, value);
      }
    });
  }
  return Base;
}

/** `HTMLElement` no navegador, com a ausência tratada nas propriedades globais; fora dele, uma classe vazia. */
export const HTMLElementBase: typeof HTMLElement = /* @__PURE__ */ createBase();
