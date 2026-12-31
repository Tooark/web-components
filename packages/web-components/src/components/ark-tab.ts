import {
  type ArkIntent,
  type ArkLocale,
  type ArkRounded,
  type ArkSize,
  type ArkTabsFill,
  type ArkTabsVariant,
  coerceBooleanAttr,
  resolveLocale
} from "@tooark/core";
import { blockDisabledClick } from "./disabled-click";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { clickOnKeys } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded, normalizeSize } from "./valid-values";

/** Ícone do "x" de fechar (chrome próprio do componente). */
const CLOSE_SVG = `
  <svg class="ark:h-full ark:w-full" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
    <path d="M6 6l8 8M14 6l-8 8"></path>
  </svg>`;

type ArkTabPalette = {
  ring: string;
  /** Anel na aba pintada (`fill="solid"`): o do intent sumiria no próprio fundo. */
  solidRing: string;
  underline: string;
  editorTop: string;
  /** Contorno interno de 1 px da aba em chip com `indicator`, no tom do texto suave: passa de 4,5:1 nos dois temas. */
  outline: string;
  soft: string;
  solid: string;
};

/**
 * Aba de um ark-tabs. O PRÓPRIO host é o controle (`role="tab"`, foco,
 * teclado): os filhos do usuário — ícone, texto, badge — ficam onde estão.
 * Na variante `editor` pode ser fechável (`closable`, com um "x" próprio,
 * clique do meio e tecla Delete) e marcar alterações não salvas (`dirty`).
 * Seleção e roving tabindex são coordenados pelo ark-tabs; `variant`,
 * `size`, `intent`, `theme` e idioma chegam propagados dele.
 */
export class ArkTab extends HTMLElementBase {
  static readonly tagName = "ark-tab";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private closeEl: HTMLSpanElement | null = null;
  private dirtyEl: HTMLSpanElement | null = null;
  /** Ponto de não salvo e "x" de fechar voltam ao fim quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ end: [this.dirtyEl, this.closeEl] }));
  /** Atributos aria-* de como fechar que o próprio componente gravou, para não mexer nos que o app deu à aba. */
  private readonly ownAria = new Map<string, string>();

  static get observedAttributes(): string[] {
    return [
      "value",
      "selected",
      "disabled",
      "controls",
      "closable",
      "dirty",
      "variant",
      "size",
      "intent",
      "indicator",
      "rounded",
      "fill",
      "theme",
      "lang",
      "locale-json",
      "data-ark-tabstop",
      "class",
      "testid",
      "tabindex"
    ];
  }

  constructor() {
    super();
    blockDisabledClick(this, () => this.disabled);
    this.addEventListener("click", this.handleClick);
    this.addEventListener("auxclick", this.handleAuxClick);
    this.addEventListener("keydown", this.handleKeydown);
    clickOnKeys(this, () => !this.disabled);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.ownNodes.connect();
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    unfollowArkLocale(this);
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    // O `tabindex` do app fica; quando ele o tira, volta o do componente.
    if (!this.isConnected || (name === "tabindex" && this.hasAttribute(name))) return;
    this.updateAppearance();
  }

  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** Aba ativa; o ark-tabs reflete aqui o seu `value`. */
  get selected(): boolean {
    return this.hasAttribute("selected");
  }

  set selected(value: boolean | string | null | undefined) {
    this.toggleAttribute("selected", coerceBooleanAttr(value));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  get dirty(): boolean {
    return this.hasAttribute("dirty");
  }

  set dirty(value: boolean | string | null | undefined) {
    this.toggleAttribute("dirty", coerceBooleanAttr(value));
  }

  /** Marca a aba selecionada também pela forma, e não só pela cor. Padrão: desligado, ou o do ark-tabs. */
  get indicator(): boolean {
    return this.hasAttribute("indicator");
  }

  set indicator(value: boolean | string | null | undefined) {
    this.toggleAttribute("indicator", coerceBooleanAttr(value));
  }

  /** Fechável só na variante `editor`; nas outras o atributo é ignorado. */
  get closable(): boolean {
    return this.hasAttribute("closable") && this.getVariant() === "editor";
  }

  set closable(value: boolean | string | null | undefined) {
    this.toggleAttribute("closable", coerceBooleanAttr(value));
  }

  /** Pede a seleção desta aba: emite `change` com o valor, que o ark-tabs consolida. */
  select(): void {
    if (this.disabled || this.selected) return;
    this.dispatchEvent(new CustomEvent("change", { detail: { value: this.value }, bubbles: true, composed: true }));
  }

  /** Pede o fechamento: emite `ark-close`; remover a aba do DOM é do app. */
  close(): void {
    if (!this.closable || this.disabled) return;
    this.dispatchEvent(new CustomEvent("ark-close", { detail: { value: this.value }, bubbles: true, composed: true }));
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.closeEl && event.composedPath().includes(this.closeEl)) {
      event.stopPropagation();
      this.close();
      return;
    }
    this.select();
  };

  // Clique do meio fecha, como nas abas do navegador.
  private readonly handleAuxClick = (event: MouseEvent): void => {
    if (event.button !== 1 || !this.closable || this.disabled) return;
    event.preventDefault();
    this.close();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.target !== this || this.disabled || event.key !== "Delete") return;
    event.preventDefault();
    this.close();
  };

  private getVariant(): ArkTabsVariant {
    const variant = (this.getAttribute("variant") || "").toLowerCase();
    return variant === "chips" || variant === "editor" ? variant : "underline";
  }

  private getFill(variant: ArkTabsVariant): ArkTabsFill {
    const fill = (this.getAttribute("fill") || "").toLowerCase();
    if (fill === "none" || fill === "soft" || fill === "solid") return fill;
    return variant === "chips" ? "soft" : "none";
  }

  private getLocale(): ArkLocale {
    const tabs = this.closest("ark-tabs");
    const lang = this.getAttribute("lang") || tabs?.getAttribute("lang") || null;
    const customJson = this.getAttribute("locale-json") || tabs?.getAttribute("locale-json") || undefined;
    return resolveLocale(lang, customJson);
  }

  private getPalette(intent: ArkIntent, indicator: boolean): ArkTabPalette {
    const palettes: Record<ArkIntent, ArkTabPalette> = {
      primary: {
        ring: "ark:ring-primary-ring",
        solidRing: "ark:ring-primary-fg",
        underline: "ark:border-primary",
        editorTop: "ark:border-t-primary",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-primary-soft-fg)]",
        soft: "ark:bg-primary-soft ark:text-primary-soft-fg",
        solid: "ark:bg-primary ark:text-primary-fg"
      },
      secondary: {
        ring: "ark:ring-secondary-ring",
        solidRing: "ark:ring-secondary-fg",
        underline: "ark:border-secondary",
        editorTop: "ark:border-t-secondary",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-secondary-soft-fg)]",
        soft: "ark:bg-secondary-soft ark:text-secondary-soft-fg",
        solid: "ark:bg-secondary ark:text-secondary-fg"
      },
      success: {
        ring: "ark:ring-success-ring",
        solidRing: "ark:ring-success-fg",
        underline: "ark:border-success",
        editorTop: "ark:border-t-success",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-success-soft-fg)]",
        soft: "ark:bg-success-soft ark:text-success-soft-fg",
        solid: "ark:bg-success ark:text-success-fg"
      },
      warning: {
        ring: "ark:ring-warning-ring",
        solidRing: "ark:ring-warning-fg",
        // O amarelo da linha tem 1,9:1 no tema claro: com `indicator` ela fica no tom do texto, com mais de 4,5:1.
        underline: indicator ? "ark:border-warning-soft-fg" : "ark:border-warning",
        editorTop: indicator ? "ark:border-t-warning-soft-fg" : "ark:border-t-warning",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-warning-soft-fg)]",
        soft: "ark:bg-warning-soft ark:text-warning-soft-fg",
        solid: "ark:bg-warning ark:text-warning-fg"
      },
      danger: {
        ring: "ark:ring-danger-ring",
        solidRing: "ark:ring-danger-fg",
        underline: "ark:border-danger",
        editorTop: "ark:border-t-danger",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-danger-soft-fg)]",
        soft: "ark:bg-danger-soft ark:text-danger-soft-fg",
        solid: "ark:bg-danger ark:text-danger-fg"
      },
      info: {
        ring: "ark:ring-info-ring",
        solidRing: "ark:ring-info-fg",
        underline: "ark:border-info",
        editorTop: "ark:border-t-info",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-info-soft-fg)]",
        soft: "ark:bg-info-soft ark:text-info-soft-fg",
        solid: "ark:bg-info ark:text-info-fg"
      },
      neutral: {
        ring: "ark:ring-neutral-ring",
        solidRing: "ark:ring-neutral-fg",
        underline: "ark:border-neutral",
        editorTop: "ark:border-t-neutral",
        outline: "ark:shadow-[inset_0_0_0_1px_var(--ark-color-neutral-soft-fg)]",
        soft: "ark:bg-neutral-soft ark:text-neutral-soft-fg",
        solid: "ark:bg-neutral ark:text-neutral-fg"
      }
    };

    return palettes[intent];
  }

  private computeClasses(): { host: string[]; close: string } {
    const base =
      "ark:relative ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:select-none ark:items-center ark:gap-2 ark:whitespace-nowrap ark:font-medium ark:transition ark:outline-none ark:ring-inset ark:focus-visible:ring-2 ark:aria-disabled:cursor-not-allowed ark:aria-disabled:opacity-50 ark:aria-disabled:pointer-events-none";

    // Altura pelo token --ark-size-* (min-height): chips alinham com botões e toggles da mesma toolbar.
    const sizes: Record<ArkSize, { host: string; close: string }> = {
      xs: { host: "ark:min-h-(--ark-size-xs) ark:px-2 ark:text-xs", close: "ark:h-3.5 ark:w-3.5" },
      sm: { host: "ark:min-h-(--ark-size-sm) ark:px-2.5 ark:text-xs", close: "ark:h-4 ark:w-4" },
      md: { host: "ark:min-h-(--ark-size-md) ark:px-3 ark:text-sm", close: "ark:h-4 ark:w-4" },
      lg: { host: "ark:min-h-(--ark-size-lg) ark:px-4 ark:text-base", close: "ark:h-5 ark:w-5" },
      xl: { host: "ark:min-h-(--ark-size-xl) ark:px-5 ark:text-lg", close: "ark:h-5 ark:w-5" }
    };
    const size = sizes[normalizeSize(this.getAttribute("size"))];

    const { indicator, selected } = this;
    const palette = this.getPalette(normalizeIntent(this.getAttribute("intent"), "primary"), indicator);

    // Cantos: chips são pílulas por padrão; editor arredonda só o topo, porque a aba senta na linha de base.
    const roundedMap: Record<ArkRounded, string> = {
      none: "ark:rounded-none",
      xs: "ark:rounded-xs",
      sm: "ark:rounded-sm",
      md: "ark:rounded-md",
      lg: "ark:rounded-lg",
      xl: "ark:rounded-xl",
      full: "ark:rounded-full"
    };
    const roundedTopMap: Record<ArkRounded, string> = {
      none: "ark:rounded-t-none",
      xs: "ark:rounded-t-xs",
      sm: "ark:rounded-t-sm",
      md: "ark:rounded-t-md",
      lg: "ark:rounded-t-lg",
      xl: "ark:rounded-t-xl",
      full: "ark:rounded-t-full"
    };
    const rounded = (target: ArkTabsVariant): string => {
      const map = target === "editor" ? roundedTopMap : roundedMap;
      return map[normalizeRounded(this.getAttribute("rounded"), target === "chips" ? "full" : "none")];
    };

    // Pintura da aba ativa: chips vêm suaves por padrão; nas outras variantes é opt-in (soft ou solid).
    const variant = this.getVariant();
    const fill = this.getFill(variant);
    const fillClasses = fill === "solid" ? palette.solid : fill === "soft" ? palette.soft : "";

    // Contorno do chip com `indicator`: sombra interna, que não muda o tamanho e deixa o anel de foco por cima. Nas cores
    // forçadas ele fica 2 px para dentro do fundo: na beirada sumiria na página e faria par com o contorno do foco.
    const outline = indicator
      ? `${palette.outline} ark:forced-colors:shadow-[inset_0_0_0_2px_Highlight,inset_0_0_0_3px_HighlightText]`
      : "";

    // Sem transição de seleção: trocar de aba é interação de alta frequência. A linha de base da faixa é um
    // box-shadow interno do ark-tabs, então a borda inferior (underline) ou o fundo (editor) da aba ativa a cobre.
    // A borda transparente fica só na aba inativa: ao lado da cor do intent, quem venceria seria a ordem das classes no
    // CSS gerado, e `border-transparent` vem depois de quase todas.
    // Nas cores forçadas uma borda transparente aparece: a da aba inativa fica na cor da página, e a da ativa, na de
    // destaque.
    const variants: Record<ArkTabsVariant, string> = {
      underline: [
        "ark:border-b-2",
        rounded("underline"),
        selected
          ? `${palette.underline} ark:forced-colors:border-[Highlight] ${fillClasses || "ark:text-fg"}`
          : "ark:border-transparent ark:forced-colors:border-[Canvas] ark:text-fg-muted ark:hover:text-fg"
      ].join(" "),
      chips: [
        rounded("chips"),
        selected
          ? `${fillClasses || "ark:bg-surface-muted ark:text-fg"} ark:forced-selected ${outline}`
          : "ark:text-fg-muted ark:hover:bg-surface-muted ark:hover:text-fg"
      ].join(" "),
      editor: [
        "ark:border-t-2 ark:border-r ark:border-r-border",
        rounded("editor"),
        selected
          ? `${palette.editorTop} ark:forced-colors:border-t-[Highlight] ${fillClasses || "ark:bg-surface ark:text-fg"}`
          : "ark:border-t-transparent ark:forced-colors:border-t-[Canvas] ark:text-fg-muted ark:hover:bg-surface ark:hover:text-fg"
      ].join(" ")
    };

    const ring = selected && fill === "solid" ? palette.solidRing : palette.ring;
    return {
      host: [base, size.host, ring, variants[variant]].join(" ").split(/\s+/).filter(Boolean),
      close: size.close
    };
  }

  // "x" de fechar: nó próprio, só na variante editor. Um controle dentro do `role="tab"` (o próprio host) seria controle
  // aninhado para a WAI-ARIA e o axe, mesmo escondido, e receberia o foco no clique: é um <span> sem papel, e quem trata
  // o clique é a aba. Pelo teclado quem fecha é a tecla Delete, dita ao leitor de tela por `syncCloseHint`.
  private syncClose(active: boolean, sizeClasses: string): void {
    this.syncCloseHint(active && !this.disabled);
    if (!active) {
      this.closeEl?.remove();
      this.closeEl = null;
      return;
    }

    if (!this.closeEl) {
      const close = document.createElement("span");
      close.setAttribute("aria-hidden", "true");
      close.innerHTML = CLOSE_SVG;
      this.appendChild(close);
      this.closeEl = close;
    }

    const label = this.getLocale().closeTab;
    // O `::after` é a área de clique: 24 por 24 px em volta do "x" (WCAG 2.5.8), sem mudar o desenho. Fica 1 px acima do
    // centro porque a borda de cima da aba empurra o "x" para baixo e, em `xs`, ele passaria do fim da faixa, que rolaria.
    this.closeEl.className = [
      "ark:relative ark:-mr-1 ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:items-center ark:justify-center ark:rounded-sm ark:p-0.5 ark:text-fg-muted ark:transition ark:hover:bg-surface-muted ark:hover:text-fg",
      "ark:after:absolute ark:after:top-[calc(50%-1px)] ark:after:left-1/2 ark:after:size-6 ark:after:-translate-1/2 ark:after:content-['']",
      sizeClasses
    ].join(" ");
    this.closeEl.title = label;
  }

  // Como fechar pelo teclado, na própria aba: a tecla (`aria-keyshortcuts`) e uma frase (`aria-description`).
  private syncCloseHint(active: boolean): void {
    this.writeAria("aria-keyshortcuts", active ? "Delete" : null);
    this.writeAria("aria-description", active ? this.getLocale().closeTabHint : null);
  }

  private writeAria(name: string, value: string | null): void {
    const current = this.getAttribute(name);
    // Um valor que não é o nosso é do app, e fica.
    if (current !== null && current !== this.ownAria.get(name)) return;
    if (value === null) {
      if (current !== null) this.removeAttribute(name);
      this.ownAria.delete(name);
      return;
    }
    if (current !== value) this.setAttribute(name, value);
    this.ownAria.set(name, value);
  }

  // Ponto de "não salvo": estático (D-056) e nomeado para o leitor de tela.
  private syncDirty(active: boolean): void {
    if (!active) {
      this.dirtyEl?.remove();
      this.dirtyEl = null;
      return;
    }

    if (!this.dirtyEl) {
      const dot = document.createElement("span");
      // Antes do "x" de fechar, quando ele existir.
      this.insertBefore(dot, this.closeEl);
      this.dirtyEl = dot;
    }

    this.dirtyEl.className = "ark:inline-block ark:h-2 ark:w-2 ark:shrink-0 ark:rounded-full ark:bg-current";
    this.dirtyEl.setAttribute("role", "img");
    this.dirtyEl.setAttribute("aria-label", this.getLocale().unsaved);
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
    const disabled = this.disabled;
    const selected = this.selected;

    this.setAttribute("role", "tab");
    this.setAttribute("aria-selected", selected ? "true" : "false");
    if (disabled) {
      this.setAttribute("aria-disabled", "true");
    } else {
      this.removeAttribute("aria-disabled");
    }
    const controls = this.getAttribute("controls");
    if (controls) {
      this.setAttribute("aria-controls", controls);
    } else {
      this.removeAttribute("aria-controls");
    }
    // Roving tabindex: a aba ativa é a parada de Tab; sem aba ativa o ark-tabs elege uma via data-ark-tabstop. Depois
    // dos outros: gravar um atributo observado roda aqui mesmo o que o navegador tinha na fila.
    this.setAttribute("tabindex", !disabled && (selected || this.hasAttribute("data-ark-tabstop")) ? "0" : "-1");

    const classes = this.computeClasses();
    this.applyOwnClasses(classes.host);
    this.syncClose(this.closable, classes.close);
    this.syncDirty(this.dirty);

    applyTestHooks(this, "tab", this);
    if (this.closeEl) applyTestHooks(this, "tab", this.closeEl, "close");
    if (this.dirtyEl) applyTestHooks(this, "tab", this.dirtyEl, "dirty");
  }
}

export default ArkTab;
