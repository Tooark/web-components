import type { ArkOrientation } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkTimelineItem } from "./ark-timeline-item";
import { HTMLElementBase } from "./html-element-base";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/**
 * Linha do tempo: o PRÓPRIO host é a lista (`role="list"`) e os `ark-timeline-item` do usuário ficam onde estão, na
 * ordem do DOM (achados por descendência, também atrás de um wrapper de framework). O componente marca o último item
 * (`data-ark-last`), para a linha que liga os marcadores (components.css) parar nele. Com `orientation="horizontal"`
 * os itens ficam lado a lado, o marcador em cima do conteúdo e a linha entre os marcadores; o host rola na horizontal
 * quando eles não cabem, e só então recebe foco (`tabindex="0"`), para o teclado rolar. A direção vai gravada nos itens
 * (`data-ark-orientation`), que desenham o próprio marcador.
 */
export class ArkTimeline extends HTMLElementBase {
  static readonly tagName = "ark-timeline";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkTimelineItem];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private observer: MutationObserver | null = null;
  /** Mede se a linha horizontal cabe, com a largura do host e a de cada item. */
  private resizeObserver: ResizeObserver | null = null;
  /** O `tabindex` do host foi posto pelo componente, e não pelo app. */
  private ownTabIndex = false;

  static get observedAttributes(): string[] {
    return ["orientation", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.observer) {
      // Itens que entram ou saem (frameworks) mudam qual é o último.
      this.observer = new MutationObserver(() => this.syncItems());
      this.observer.observe(this, { childList: true, subtree: true });
    }
    this.updateAppearance();
    this.syncItems();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    this.updateAppearance();
    if (name === "orientation") this.syncItems();
  }

  /** Direção da linha: `vertical` (padrão) ou `horizontal`, com os itens lado a lado. */
  get orientation(): ArkOrientation {
    return (this.getAttribute("orientation") || "").toLowerCase() === "horizontal" ? "horizontal" : "vertical";
  }

  set orientation(value: ArkOrientation | null | undefined) {
    if (value === null || value === undefined || value === ("" as ArkOrientation)) this.removeAttribute("orientation");
    else this.setAttribute("orientation", String(value));
  }

  /** Os itens desta linha do tempo, na ordem do documento (os de uma linha do tempo aninhada ficam com ela). */
  get items(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>("ark-timeline-item")).filter(
      (item) => item.closest("ark-timeline") === this
    );
  }

  private syncItems(): void {
    const items = this.items;
    const horizontal = this.orientation === "horizontal";
    items.forEach((item, index) => {
      const last = index === items.length - 1;
      if (item.hasAttribute("data-ark-last") !== last) item.toggleAttribute("data-ark-last", last);
      // A direção vai nos itens, que desenham o marcador e a linha: só grava quando muda.
      if (horizontal) {
        if (item.getAttribute("data-ark-orientation") !== "horizontal") {
          item.setAttribute("data-ark-orientation", "horizontal");
        }
      } else if (item.hasAttribute("data-ark-orientation")) {
        item.removeAttribute("data-ark-orientation");
      }
    });

    this.resizeObserver?.disconnect();
    if (horizontal && typeof ResizeObserver !== "undefined") {
      this.resizeObserver ??= new ResizeObserver(() => this.syncScrollable());
      // O observe() já chama o retorno uma vez, com o layout pronto.
      for (const el of [this, ...items]) this.resizeObserver.observe(el);
    } else {
      this.syncScrollable();
    }
  }

  // Com itens fora da vista, o host entra na ordem de Tab, para o teclado rolar: o Chromium e o Firefox dão foco
  // sozinhos a uma área que rola, o WebKit não. Um tabindex do app fica como está.
  private syncScrollable(): void {
    const scrollable = this.orientation === "horizontal" && this.scrollWidth > this.clientWidth + 1;
    if (scrollable && !this.hasAttribute("tabindex")) {
      this.setAttribute("tabindex", "0");
      this.ownTabIndex = true;
    } else if (!scrollable && this.ownTabIndex) {
      if (this.getAttribute("tabindex") === "0") this.removeAttribute("tabindex");
      this.ownTabIndex = false;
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
    if (this.getAttribute("role") !== "list") this.setAttribute("role", "list");
    this.applyOwnClasses(
      this.orientation === "horizontal"
        ? ["ark:flex", "ark:flex-row", "ark:overflow-x-auto"]
        : ["ark:flex", "ark:flex-col"]
    );
    applyTestHooks(this, "timeline", this);
  }
}

export default ArkTimeline;
