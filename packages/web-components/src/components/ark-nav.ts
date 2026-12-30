import {
  type ArkIntent,
  type ArkLocale,
  type ArkNavCollapsible,
  type ArkNavSide,
  type ArkNavVariant,
  type ArkSize,
  coerceBooleanAttr,
  resolveLocale
} from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkNavGroup } from "./ark-nav-group";
import { ArkNavItem } from "./ark-nav-item";
import { CurrentInView } from "./current-in-view";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { RailLabel } from "./rail-label";
import { reflectAttr } from "./reflect-attr";
import { StickyBands } from "./sticky-bands";
import { StripEdges } from "./strip-edges";
import { applyTestHooks } from "./test-hooks";
import { TrackedChildren } from "./tracked-children";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";
import { WrittenAttrs } from "./written-attrs";

/** Atributos do nav propagados a cada item e grupo. */
const PROPAGATED_ATTRS = ["variant", "size", "intent", "theme"];

/** Chevron do botão de recolher (chrome próprio do componente), apontando para a borda em que a sidebar encosta. */
const CHEVRON_SVG = `
  <svg class="ark:h-4 ark:w-4 ark:shrink-0 ark:transition-transform" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12.5 5l-5 5 5 5"></path>
  </svg>`;

/**
 * Navegação do app. O PRÓPRIO host é o `role="navigation"` (classes, largura,
 * borda): os `ark-nav-item` e `ark-nav-group` do usuário ficam onde estão, um
 * filho `slot="header"` (logo) vai ao início e um `slot="footer"` (avatar,
 * seletor) ao fim, por CSS. Três apresentações: `sidebar` (coluna, padrão),
 * `navbar` (barra horizontal) e `tabbar` (abas de rodapé, ícone sobre o
 * texto). Na sidebar o cabeçalho, o rodapé e o botão de recolher ficam presos
 * nas pontas e só os itens rolam entre eles. Recolhida (`collapsed`) ela vira
 * um trilho de ícones ou, com `collapsible="hidden"`, só o logo e o botão de
 * expandir; `collapsible` também desenha o botão de recolher e o clique nele
 * emite `ark-collapse`. A navbar recolhida fica só com ícones (sem botão).
 * `value` marca o item atual pelo `value` (ou `href`) dele; o `ark-navigate`
 * cancelável de cada item sobe pelo host sem ser consolidado. O app posiciona
 * o componente (grid, `position: fixed` no tabbar): ele não faz layout de
 * página. Desligados por padrão: `overflow`, na navbar, avisa que há mais itens
 * ao lado, e `rail-labels` mostra o nome do item em foco na barra recolhida.
 */
export class ArkNav extends HTMLElementBase {
  static readonly tagName = "ark-nav";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkNavItem, ArkNavGroup];

  private observer: MutationObserver | null = null;
  /** Aviso de que há mais itens ao lado, na navbar com `overflow`. */
  private readonly edges = new StripEdges(this, "nav");
  /** O nome do item em foco, com `rail-labels` e a barra recolhida em ícones. */
  private readonly railLabel = new RailLabel(this, "nav");
  /** O botão de recolher, as pontas e o nome em foco voltam ao fim quando o app troca os itens de uma vez. */
  private readonly ownNodes = new OwnNodes(this, () => ({
    end: [...this.edges.own, this.railLabel.own, this.toggleEl]
  }));
  private toggleEl: HTMLButtonElement | null = null;
  private toggleLabelEl: HTMLSpanElement | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly tracked = new TrackedChildren(this, PROPAGATED_ATTRS);
  /** Alturas do cabeçalho e do rodapé da sidebar, para o `scroll-padding` (components.css). */
  private readonly bands = new StickyBands(this);
  /** O `label` vira o `aria-label` do host, por cima do que o app deu; sem ele volta o do app. */
  private readonly written = new WrittenAttrs(this);
  private readonly currentInView = new CurrentInView(this);

  static get observedAttributes(): string[] {
    return [
      "variant",
      "side",
      "value",
      "collapsed",
      "collapsible",
      "overflow",
      "rail-labels",
      "label",
      "aria-label",
      "size",
      "intent",
      "theme",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("focusin", this.handleFocusIn);
    this.addEventListener("focusout", this.handleFocusOut);
  }

  // A navbar mais larga que o contêiner rola por dentro; o tabbar só com o overflow-x que o app puser, porque os itens
  // dividem a largura. O foco por Tab chega a um item cortado sem o Chromium rolar a faixa (o link esticado do item é
  // absoluto), então o item focado é trazido para a vista.
  private readonly handleFocusIn = (event: FocusEvent): void => {
    this.showRailLabel(event.target as Element);
    if (this.variant === "sidebar") return;
    const item = (event.target as Element | null)?.closest?.("ark-nav-item, ark-nav-group");
    if (item && this.contains(item)) item.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  };

  private readonly handleFocusOut = (event: FocusEvent): void => {
    // De um item para outro, quem decide é o `focusin`: o nome só muda de lugar.
    if (!(event.relatedTarget instanceof Node && this.contains(event.relatedTarget))) this.railLabel.hide();
  };

  /**
   * Com `rail-labels` e só os ícones à vista, mostra o nome do item, ou do botão de recolher, que recebeu o foco do
   * teclado. O ponteiro continua com o `title`.
   */
  private showRailLabel(target: Element): void {
    const control = target.closest<HTMLElement>('ark-nav-item, [data-ark-chrome="toggle"]');
    const text = control?.getAttribute(control === this.toggleEl ? "aria-label" : "label");
    const wanted = this.hasAttribute("rail-labels") && this.isRail() && target.matches(":focus-visible");
    if (!control || !text || !wanted) {
      this.railLabel.hide();
      return;
    }
    const side = this.variant === "navbar" ? "bottom" : this.side === "left" ? "right" : "left";
    this.railLabel.show(control, text, side);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.ownNodes.connect();
    if (!this.observer) {
      // Itens, grupos e slots que chegam depois (frameworks) ganham os atributos propagados e os hooks. Sem `value` no
      // nav, o item atual muda pelo `current` de cada um.
      this.observer = new MutationObserver((records) => {
        if (records.some((record) => record.type === "childList")) this.syncChildren();
        else this.showCurrent();
      });
      this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["current"] });
    }
    this.updateAppearance();
    this.syncChildren();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    this.bands.disconnect();
    this.currentInView.disconnect();
    this.edges.disconnect();
    this.railLabel.hide();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.written.isOwnChange(name) || !this.isConnected) return;
    this.updateAppearance();
    if (name !== "aria-label") this.syncChildren();
  }

  /** sidebar (coluna), navbar (barra) ou tabbar (abas de rodapé). Padrão: "sidebar". */
  get variant(): ArkNavVariant {
    const variant = (this.getAttribute("variant") || "").toLowerCase();
    return variant === "navbar" || variant === "tabbar" ? variant : "sidebar";
  }

  set variant(value: ArkNavVariant | null | undefined) {
    reflectAttr(this, "variant", value);
  }

  /** Borda em que a sidebar encosta (borda desenhada e direção do chevron). Padrão: "left". */
  get side(): ArkNavSide {
    return (this.getAttribute("side") || "").toLowerCase() === "right" ? "right" : "left";
  }

  set side(value: ArkNavSide | null | undefined) {
    reflectAttr(this, "side", value);
  }

  /** `value` (ou `href`) do item atual; sem o atributo cada item mantém o próprio `current`. */
  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** Sidebar recolhida (atributo `collapsed`). */
  get collapsed(): boolean {
    return this.hasAttribute("collapsed");
  }

  set collapsed(value: boolean | string | null | undefined) {
    this.toggleAttribute("collapsed", coerceBooleanAttr(value));
  }

  /**
   * Botão de recolher e o que resta recolhida: "rail" (ícones) ou "hidden" (só o logo). `null` sem o atributo ou com
   * `"false"` escrito nele.
   */
  get collapsible(): ArkNavCollapsible | null {
    const value = this.getAttribute("collapsible")?.toLowerCase();
    if (value === undefined || value === "false") return null;
    return value === "hidden" ? "hidden" : "rail";
  }

  set collapsible(value: ArkNavCollapsible | boolean | string | null | undefined) {
    // true/"" ligam o trilho (como o atributo vazio); false, "false" e null tiram o botão.
    if (coerceBooleanAttr(value)) {
      this.setAttribute("collapsible", value === true ? "" : String(value));
    } else {
      this.removeAttribute("collapsible");
    }
  }

  /** Nome acessível da navegação (`aria-label`), para distinguir vários `role="navigation"` na página. */
  get label(): string | null {
    return this.getAttribute("label");
  }

  set label(value: string | null | undefined) {
    reflectAttr(this, "label", value);
  }

  /** Recolhe ou expande a sidebar e emite `ark-collapse` com `detail: { collapsed }`, como o botão faz. */
  toggle(): void {
    const collapsed = !this.collapsed;
    this.toggleAttribute("collapsed", collapsed);
    this.dispatchEvent(new CustomEvent("ark-collapse", { detail: { collapsed }, bubbles: true, composed: true }));
  }

  // --- Estado ---

  /** Trilho (só ícones): a sidebar recolhida sem `collapsible="hidden"`, ou a navbar recolhida; o tabbar não recolhe. */
  private isRail(): boolean {
    if (!this.collapsed) return false;
    const variant = this.variant;
    if (variant === "tabbar") return false;
    return variant === "navbar" || this.collapsible !== "hidden";
  }

  /** Só o cabeçalho e o botão: sidebar recolhida com `collapsible="hidden"`. */
  private isHidden(): boolean {
    return this.variant === "sidebar" && this.collapsed && this.collapsible === "hidden";
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>("ark-nav-item")).filter(
      (item) => item.closest("ark-nav") === this
    );
  }

  private getGroups(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>("ark-nav-group")).filter(
      (group) => group.closest("ark-nav") === this
    );
  }

  private showCurrent(): void {
    const current = this.getItems().find((item) => item.hasAttribute("current"));
    this.currentInView.sync(current ?? null, this.variant === "sidebar" ? "y" : "x");
  }

  /** Propaga variant/size/intent/theme e o estado de trilho a itens e grupos, marca o atual e os slots. */
  private syncChildren(): void {
    const rail = this.isRail();
    const value = this.getAttribute("value");
    const items = this.getItems();
    const children = [...items, ...this.getGroups()];

    this.tracked.sync(children);
    for (const el of children) {
      if (el.hasAttribute("data-ark-rail") !== rail) el.toggleAttribute("data-ark-rail", rail);
    }

    // Com `value`, o nav é a fonte do item atual: o item cujo value (ou href) coincide ganha `current`.
    if (value !== null) {
      for (const item of items) {
        const own = item.getAttribute("value") ?? item.getAttribute("href") ?? "";
        const current = value !== "" && own === value;
        if (item.hasAttribute("current") !== current) item.toggleAttribute("current", current);
      }
    }

    const header = this.querySelector<HTMLElement>(':scope > [slot="header"]');
    if (header) applyTestHooks(this, "nav", header, "header");
    const footer = this.querySelector<HTMLElement>(':scope > [slot="footer"]');
    if (footer) applyTestHooks(this, "nav", footer, "footer");
    // Só na sidebar os dois ficam presos por cima dos itens que rolam.
    const pinned = this.variant === "sidebar";
    this.bands.observe(pinned ? header : null, pinned ? footer : null);
    // Só a navbar rola para o lado: o tabbar divide a largura entre os itens.
    this.edges.sync(children, this.variant === "navbar");
    this.showCurrent();
  }

  // --- Aparência ---

  // Botão de recolher: nó próprio ao fim do host (o CSS o põe depois do rodapé), só na sidebar com `collapsible`.
  private syncToggle(active: boolean, collapsed: boolean, ring: string): void {
    if (!active) {
      this.toggleEl?.remove();
      this.toggleEl = null;
      this.toggleLabelEl = null;
      return;
    }

    if (!this.toggleEl) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-ark-chrome", "toggle");
      button.innerHTML = CHEVRON_SVG;
      const label = document.createElement("span");
      button.appendChild(label);
      button.addEventListener("click", () => this.toggle());
      this.appendChild(button);
      this.toggleEl = button;
      this.toggleLabelEl = label;
    }

    const locale = this.getLocale();
    const text = collapsed ? locale.expand : locale.collapse;
    const sizes: Record<ArkSize, string> = {
      xs: "ark:min-h-(--ark-size-xs) ark:gap-2 ark:px-2 ark:text-xs",
      sm: "ark:min-h-(--ark-size-sm) ark:gap-2 ark:px-2.5 ark:text-xs",
      md: "ark:min-h-(--ark-size-md) ark:gap-3 ark:px-3 ark:text-sm",
      lg: "ark:min-h-(--ark-size-lg) ark:gap-3 ark:px-3.5 ark:text-base",
      xl: "ark:min-h-(--ark-size-xl) ark:gap-3 ark:px-4 ark:text-lg"
    };
    const size = sizes[normalizeSize(this.getAttribute("size"))];

    this.toggleEl.className = [
      "ark:flex ark:w-full ark:shrink-0 ark:cursor-pointer ark:items-center ark:rounded-md ark:font-medium ark:text-fg-muted ark:transition-colors ark:outline-none ark:ring-inset ark:hover:bg-surface-muted ark:hover:text-fg ark:focus-visible:ring-2",
      ring,
      size,
      collapsed ? "ark:justify-center ark:gap-0 ark:px-0" : ""
    ]
      .join(" ")
      .trim();
    this.toggleEl.setAttribute("aria-label", text);
    this.toggleEl.title = text;
    this.toggleEl.setAttribute("aria-expanded", collapsed ? "false" : "true");
    // O chevron aponta para onde a sidebar vai: para a própria borda ao recolher, para o conteúdo ao expandir.
    const towardsEdge = this.side === "left" ? !collapsed : collapsed;
    this.toggleEl.querySelector("svg")?.classList.toggle("ark:rotate-180", !towardsEdge);

    if (this.toggleLabelEl) {
      this.toggleLabelEl.textContent = text;
      this.toggleLabelEl.className = collapsed ? "ark:hidden" : "ark:truncate";
    }
  }

  private computeClasses(): string[] {
    const variant = this.variant;
    const base = "ark:relative ark:flex ark:border-border ark:bg-surface ark:text-fg";

    if (variant === "navbar") {
      return `${base} ark:flex-row ark:items-center ark:gap-1 ark:overflow-x-auto ark:border-b ark:px-3 ark:py-1.5`.split(
        " "
      );
    }
    if (variant === "tabbar") {
      return `${base} ark:flex-row ark:items-stretch ark:border-t`.split(" ");
    }

    // Sidebar: coluna rolável; a largura vem das custom properties (components.css), com transição pelos tokens.
    return [
      base,
      "ark:shrink-0 ark:flex-col ark:gap-0.5 ark:overflow-x-hidden ark:overflow-y-auto ark:overscroll-contain ark:p-2",
      this.side === "right" ? "ark:border-l" : "ark:border-r",
      this.collapsed ? "ark:w-(--ark-nav-rail-width)" : "ark:w-(--ark-nav-width)"
    ]
      .join(" ")
      .split(" ");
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
    const variant = this.variant;
    const collapsed = this.collapsed;

    this.setAttribute("role", "navigation");
    this.written.set("aria-label", this.getAttribute("label") || null);

    // Estado para o components.css (ordem dos slots, largura, o que some em `hidden`).
    this.setAttribute("data-ark-variant", variant);
    this.setAttribute("data-ark-side", this.side);
    this.toggleAttribute("data-ark-rail", this.isRail());
    this.toggleAttribute("data-ark-hidden", this.isHidden());
    if (!this.isRail() || !this.hasAttribute("rail-labels")) this.railLabel.hide();

    this.syncToggle(variant === "sidebar" && this.collapsible !== null, collapsed, this.ringClass());

    this.applyOwnClasses(this.computeClasses());

    applyTestHooks(this, "nav", this);
    if (this.toggleEl) applyTestHooks(this, "nav", this.toggleEl, "toggle");
  }

  // Anel de foco do botão de recolher no intent do nav (strings completas, para o Tailwind gerá-las).
  private ringClass(): string {
    const rings: Record<ArkIntent, string> = {
      primary: "ark:ring-primary-ring",
      secondary: "ark:ring-secondary-ring",
      success: "ark:ring-success-ring",
      warning: "ark:ring-warning-ring",
      danger: "ark:ring-danger-ring",
      info: "ark:ring-info-ring",
      neutral: "ark:ring-neutral-ring"
    };
    return rings[normalizeIntent(this.getAttribute("intent"), "primary")];
  }
}

export default ArkNav;
