import { type ArkAccordionVariant, type ArkRounded, coerceBooleanAttr } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkAccordionItem } from "./ark-accordion-item";
import { releaseGroupAttrs, stampGroupAttr } from "./group-attrs";
import { HTMLElementBase } from "./html-element-base";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded } from "./valid-values";

/** Atributos do accordion gravados em cada seção enquanto ele os tem. */
const PROPAGATED_ATTRS = ["size", "intent", "theme", "heading-level", "animated"];

/** Cantos da moldura em `outline`. */
const ROUNDED: Record<ArkRounded, string> = {
  none: "ark:rounded-none",
  xs: "ark:rounded-xs",
  sm: "ark:rounded-sm",
  md: "ark:rounded-md",
  lg: "ark:rounded-lg",
  xl: "ark:rounded-xl",
  full: "ark:rounded-xl"
};

/**
 * Lista de seções que abrem e fecham. O PRÓPRIO host é a moldura e as
 * `ark-accordion-item` do usuário ficam onde estão, achadas por descendência
 * (mesmo atrás de um wrapper de framework; as de um accordion aninhado são
 * dele). Por padrão fica uma seção aberta por vez: quando a pessoa abre uma, a
 * que estava aberta fecha e emite o próprio `ark-toggle`; um `open` gravado
 * pelo app fecha as outras em silêncio. `multiple` deixa várias abertas.
 * Setas, Home e End movem o foco entre os cabeçalhos. `size`, `intent`,
 * `theme`, `heading-level` e `animated` (a altura animada ao abrir e fechar,
 * opt-in) do accordion valem para todas as seções.
 */
export class ArkAccordion extends HTMLElementBase {
  static readonly tagName = "ark-accordion";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkAccordionItem];

  private observer: MutationObserver | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  /** Seções já arrumadas, para devolver os atributos a uma que saiu. */
  private known = new Set<Element>();

  static get observedAttributes(): string[] {
    return ["multiple", "variant", "rounded", ...PROPAGATED_ATTRS, "class", "testid"];
  }

  constructor() {
    super();
    this.addEventListener("ark-toggle", this.handleToggle);
    this.addEventListener("keydown", this.handleKeydown);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.observer) {
      // Seções que entram ou saem, um `open` gravado pelo app e um atributo propagado regravado numa seção.
      this.observer = new MutationObserver((records) => this.handleMutations(records));
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [...PROPAGATED_ATTRS, "open"]
      });
    }
    this.updateAppearance();
    this.syncItems(null);
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    this.updateAppearance();
    this.syncItems(null);
  }

  /** Várias seções abertas ao mesmo tempo. Padrão: uma por vez. */
  get multiple(): boolean {
    return this.hasAttribute("multiple");
  }

  set multiple(value: boolean | string | null | undefined) {
    this.toggleAttribute("multiple", coerceBooleanAttr(value));
  }

  /** Anima a altura das seções ao abrir e fechar; gravado em cada uma. Padrão: sem animação. */
  get animated(): boolean {
    return this.hasAttribute("animated");
  }

  set animated(value: boolean | string | null | undefined) {
    this.toggleAttribute("animated", coerceBooleanAttr(value));
  }

  /** Moldura: `outline` (borda e cantos) ou `ghost` (só as divisórias). Padrão: "outline". */
  get variant(): ArkAccordionVariant {
    return (this.getAttribute("variant") || "").toLowerCase() === "ghost" ? "ghost" : "outline";
  }

  set variant(value: string | null | undefined) {
    reflectAttr(this, "variant", value || null);
  }

  /** As seções deste accordion, em ordem de documento. */
  get items(): ArkAccordionItem[] {
    return Array.from(this.querySelectorAll<ArkAccordionItem>("ark-accordion-item")).filter(
      (item) => item.closest("ark-accordion") === this
    );
  }

  // A pessoa abriu uma seção: no modo de uma por vez, as outras fecham e avisam com o próprio ark-toggle, para quem
  // controla o `open` de cada uma (React, Vue) ver as duas mudanças.
  private readonly handleToggle = (event: Event): void => {
    const item = event.target as Element;
    if (item.localName !== "ark-accordion-item" || item.closest("ark-accordion") !== this) return;
    if (this.multiple || !(event as CustomEvent<{ open: boolean }>).detail?.open) return;
    for (const other of this.items) {
      if (other === item || !other.hasAttribute("open")) continue;
      other.removeAttribute("open");
      other.dispatchEvent(
        new CustomEvent("ark-toggle", {
          detail: { open: false, value: other.getAttribute("value") || "" },
          bubbles: true,
          composed: true
        })
      );
    }
  };

  // Setas, Home e End entre os cabeçalhos habilitados deste accordion (os de um aninhado ficam com ele).
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const trigger = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-ark-chrome="trigger"]');
    const item = trigger?.closest("ark-accordion-item");
    if (!trigger || !item || item.closest("ark-accordion") !== this) return;

    const triggers = this.items
      .map((section) => section.querySelector<HTMLButtonElement>(':scope > [data-ark-chrome="header"] > button'))
      .filter((button): button is HTMLButtonElement => button !== null && !button.disabled);
    const index = triggers.indexOf(trigger);
    if (index < 0) return;

    let next: HTMLButtonElement | undefined;
    if (event.key === "ArrowDown") next = triggers[(index + 1) % triggers.length];
    else if (event.key === "ArrowUp") next = triggers[(index - 1 + triggers.length) % triggers.length];
    else if (event.key === "Home") next = triggers[0];
    else if (event.key === "End") next = triggers[triggers.length - 1];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  // A última seção que ganhou `open` nesta leva de mutações é a que fica aberta no modo de uma por vez.
  private handleMutations(records: MutationRecord[]): void {
    let opened: Element | null = null;
    for (const record of records) {
      const target = record.target as Element;
      if (record.attributeName === "open" && target.localName === "ark-accordion-item" && target.hasAttribute("open")) {
        opened = target;
      }
    }
    this.syncItems(opened);
  }

  /** Grava os atributos do accordion em cada seção, marca a primeira e, numa por vez, deixa só uma aberta. */
  private syncItems(opened: Element | null): void {
    const items = this.items;
    for (const gone of Array.from(this.known)) {
      if (items.includes(gone as ArkAccordionItem)) continue;
      releaseGroupAttrs(gone);
      gone.removeAttribute("data-ark-first");
      this.known.delete(gone);
    }
    items.forEach((item, index) => {
      this.known.add(item);
      for (const name of PROPAGATED_ATTRS) stampGroupAttr(item, name, this.getAttribute(name));
      if (item.hasAttribute("data-ark-first") !== (index === 0)) item.toggleAttribute("data-ark-first", index === 0);
    });
    if (this.multiple) return;
    // Mudança do app (ou HTML inicial com várias abertas): fica a que acabou de abrir, senão a primeira aberta. Por
    // atributo: a seção pode ainda não ter feito o upgrade.
    const keep =
      opened && items.includes(opened as ArkAccordionItem) ? opened : items.find((item) => item.hasAttribute("open"));
    for (const item of items) {
      if (item !== keep && item.hasAttribute("open")) item.removeAttribute("open");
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
    const rounded = ROUNDED[normalizeRounded(this.getAttribute("rounded"), "lg")];
    // overflow-hidden: o fundo de hover das seções da ponta respeita os cantos da moldura.
    const host =
      this.variant === "ghost"
        ? "ark:block ark:text-fg"
        : `ark:block ark:overflow-hidden ark:border ark:border-border ark:bg-surface ark:text-fg ${rounded}`;
    this.applyOwnClasses(host.split(" "));
    applyTestHooks(this, "accordion", this);
  }
}

export default ArkAccordion;
