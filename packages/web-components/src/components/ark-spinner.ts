import { type ArkIntent, type ArkLocale, type ArkSize, resolveLocale } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";
import { WrittenAttrs } from "./written-attrs";

/** Mesmo SVG do ark-button: gira pelo preset `.ark-animate-spin` do core, isento de movimento reduzido. */
const SPINNER_SVG = `
  <svg class="ark:h-full ark:w-full ark-animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle class="ark:opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
    <path class="ark:opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
  </svg>`;

/**
 * Indicador de carregamento solto: o PRÓPRIO host é o `role="status"`, com o
 * mesmo SVG do ark-button girando pelo preset `.ark-animate-spin` (o único
 * spinner da lib) e um rótulo só para leitores de tela (`label`, senão o
 * `aria-label` do app, senão a string `loading` do idioma). Gira sempre,
 * inclusive sob movimento reduzido: é o único sinal de progresso. Sem `intent`
 * herda a cor do texto ao redor.
 */
export class ArkSpinner extends HTMLElementBase {
  static readonly tagName = "ark-spinner";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly ownAttrs = new WrittenAttrs(this);
  private iconEl: HTMLSpanElement | null = null;
  private labelEl: HTMLSpanElement | null = null;

  static get observedAttributes(): string[] {
    return ["size", "intent", "label", "aria-label", "lang", "locale-json", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.iconEl) this.render();
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    if (!this.iconEl || !this.isConnected) return;
    this.updateAppearance();
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private getSizeClass(): string {
    const size = normalizeSize(this.getAttribute("size"));
    const sizes: Record<ArkSize, string> = {
      xs: "ark:h-3 ark:w-3",
      sm: "ark:h-4 ark:w-4",
      md: "ark:h-5 ark:w-5",
      lg: "ark:h-6 ark:w-6",
      xl: "ark:h-8 ark:w-8"
    };
    return sizes[size];
  }

  // Sem intent a cor é a do texto ao redor (currentColor), para o spinner caber em qualquer contexto.
  private getColorClass(): string {
    const intent = (this.getAttribute("intent") || "").toLowerCase() as ArkIntent;
    const colors: Record<ArkIntent, string> = {
      primary: "ark:text-primary",
      secondary: "ark:text-secondary",
      success: "ark:text-success",
      warning: "ark:text-warning",
      danger: "ark:text-danger",
      info: "ark:text-info",
      neutral: "ark:text-neutral"
    };
    // Só as cores da tabela: `colors["constructor"]` acharia o que todo objeto traz.
    return Object.keys(colors).includes(intent) ? colors[intent] : "";
  }

  private render(): void {
    const icon = document.createElement("span");
    icon.setAttribute("data-ark-chrome", "icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = SPINNER_SVG;
    const label = document.createElement("span");
    label.setAttribute("data-ark-chrome", "label");
    this.append(icon, label);
    this.iconEl = icon;
    this.labelEl = label;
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
    if (!this.iconEl || !this.labelEl) return;

    this.setAttribute("role", "status");
    this.applyOwnClasses(
      ["ark:inline-flex", "ark:items-center", "ark:justify-center", "ark:align-middle", this.getColorClass()].filter(
        Boolean
      )
    );

    this.iconEl.className = ["ark:inline-flex ark:shrink-0", this.getSizeClass()].join(" ");
    // O aria-label dá nome ao host (status não nomeia pelo conteúdo): o `label`, que vence, senão o do app, senão a
    // string do idioma. O texto oculto é o mesmo, porque é o conteúdo da live region.
    const label = this.getAttribute("label");
    if (label) this.ownAttrs.set("aria-label", label);
    else this.ownAttrs.offer("aria-label", this.getLocale().loading);
    const name = this.getAttribute("aria-label") || "";
    this.labelEl.className = "ark:sr-only";
    if (this.labelEl.textContent !== name) this.labelEl.textContent = name;

    applyTestHooks(this, "spinner", this);
    applyTestHooks(this, "spinner", this.iconEl, "icon");
    applyTestHooks(this, "spinner", this.labelEl, "label");
  }
}

export default ArkSpinner;
