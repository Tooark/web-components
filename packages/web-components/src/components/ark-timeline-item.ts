import type { ArkIntent, ArkTimeFormat } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkTime } from "./ark-time";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { OwnNodes } from "./own-nodes";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Cor do marcador por intent. */
const MARKER: Record<ArkIntent, string> = {
  primary: "ark:bg-primary",
  secondary: "ark:bg-secondary",
  success: "ark:bg-success",
  warning: "ark:bg-warning",
  danger: "ark:bg-danger",
  info: "ark:bg-info",
  neutral: "ark:bg-neutral"
};

/**
 * Evento de um ark-timeline: o PRÓPRIO host é o `role="listitem"` e os filhos do usuário são a descrição. O componente
 * acrescenta, no início do host, o marcador (um ponto na cor do `intent`, ou o `slot="icon"` do usuário no lugar dele),
 * o título (`heading`) e a data (`datetime`, num `ark-time` com o formato de `time-format`). A linha que liga os
 * marcadores é do ark-timeline, que marca o último item.
 */
export class ArkTimelineItem extends HTMLElementBase {
  static readonly tagName = "ark-timeline-item";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkTime];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private observer: MutationObserver | null = null;
  private markerEl: HTMLSpanElement | null = null;
  private headingEl: HTMLParagraphElement | null = null;
  private timeEl: HTMLElement | null = null;
  /** Marcador, título e data voltam ao início quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.markerEl, this.headingEl, this.timeEl] }));

  static get observedAttributes(): string[] {
    return ["heading", "datetime", "time-format", "intent", "lang", "data-ark-orientation", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.ownNodes.connect();
    if (!this.observer) {
      // Um ícone que chega depois (frameworks) troca o ponto do marcador.
      this.observer = new MutationObserver(() => this.syncMarker());
      this.observer.observe(this, { childList: true });
    }
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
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
  }

  /** Título do evento. */
  get heading(): string {
    return this.getAttribute("heading") ?? "";
  }

  set heading(value: string | null | undefined) {
    if (value === null || value === undefined) this.removeAttribute("heading");
    else this.setAttribute("heading", String(value));
  }

  /** Data e hora do evento (`YYYY-MM-DD[THH:mm]`, local, ou ISO com fuso). */
  get datetime(): string {
    return this.getAttribute("datetime") ?? "";
  }

  set datetime(value: string | null | undefined) {
    if (value === null || value === undefined) this.removeAttribute("datetime");
    else this.setAttribute("datetime", String(value));
  }

  // O marcador fica sempre na primeira coluna; com um `slot="icon"` do usuário, o ponto some e o ícone ocupa o lugar.
  private syncMarker(): void {
    if (!this.markerEl) {
      const marker = document.createElement("span");
      marker.setAttribute("data-ark-chrome", "marker");
      marker.setAttribute("aria-hidden", "true");
      this.prepend(marker);
      this.markerEl = marker;
    }
    const icon = this.querySelector<HTMLElement>(':scope > [slot="icon"]');
    const intent = normalizeIntent(this.getAttribute("intent"), "neutral");
    // Na vertical o ponto desce até a primeira linha do título; na horizontal ele tem a própria linha, em cima.
    const horizontal = this.getAttribute("data-ark-orientation") === "horizontal";
    // A cor do ponto fica também nas cores forçadas, com o anel, que o separa da linha, na cor da página do sistema.
    const dot = `ark:inline-block ark:size-2.5 ark:shrink-0 ark:rounded-full ark:ring-4 ark:ring-surface ark:forced-color-adjust-none ark:forced-colors:ring-[Canvas] ${MARKER[intent]}`;
    const classes = icon ? "ark:hidden" : horizontal ? dot : `ark:mt-1.5 ${dot}`;
    if (this.markerEl.className !== classes) this.markerEl.className = classes;
    if (icon) applyTestHooks(this, "timeline-item", icon, "icon");
  }

  private syncHeading(): void {
    const heading = this.getAttribute("heading");
    if (!heading) {
      this.headingEl?.remove();
      this.headingEl = null;
      return;
    }
    if (!this.headingEl) {
      const el = document.createElement("p");
      el.setAttribute("data-ark-chrome", "heading");
      el.className = "ark:font-medium ark:break-words ark:text-fg";
      (this.markerEl ?? this).after(el);
      this.headingEl = el;
    }
    if (this.headingEl.textContent !== heading) this.headingEl.textContent = heading;
  }

  // Data por um ark-time próprio (formato e idioma dele), depois do título.
  private syncTime(): void {
    const datetime = this.getAttribute("datetime");
    if (!datetime) {
      this.timeEl?.remove();
      this.timeEl = null;
      return;
    }
    if (!this.timeEl) {
      const el = document.createElement("ark-time");
      el.setAttribute("data-ark-chrome", "time");
      el.className = "ark:text-xs ark:text-fg-muted";
      (this.headingEl ?? this.markerEl ?? this).after(el);
      this.timeEl = el;
    }
    const format = (this.getAttribute("time-format") || "date") as ArkTimeFormat;
    for (const [name, value] of [
      ["datetime", datetime],
      ["format", format],
      ["lang", this.getAttribute("lang")]
    ] as const) {
      if (value === null) this.timeEl.removeAttribute(name);
      else if (this.timeEl.getAttribute(name) !== value) this.timeEl.setAttribute(name, value);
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
    if (this.getAttribute("role") !== "listitem") this.setAttribute("role", "listitem");
    this.syncMarker();
    this.syncHeading();
    this.syncTime();
    // A grid (marcador | conteúdo) e a linha ficam em components.css, que alcança os filhos do usuário.
    this.applyOwnClasses(["ark:text-sm", "ark:text-fg-muted"]);
    applyTestHooks(this, "timeline-item", this);
    if (this.markerEl) applyTestHooks(this, "timeline-item", this.markerEl, "marker");
    if (this.headingEl) applyTestHooks(this, "timeline-item", this.headingEl, "heading");
    if (this.timeEl) applyTestHooks(this, "timeline-item", this.timeEl, "time");
  }
}

export default ArkTimelineItem;
