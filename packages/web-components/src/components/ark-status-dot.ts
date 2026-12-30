import type { ArkIntent, ArkSize } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";
import { WrittenAttrs } from "./written-attrs";

/**
 * Ponto de status: o PRÓPRIO host é o círculo na cor do intent (padrão
 * neutral). Com `label` (ou um `aria-label`/`aria-labelledby` do app) vira
 * `role="img"` nomeado; sem nome é decorativo (`aria-hidden`), para o texto ao
 * lado ser o que conta. Estático por design: nunca pulsa.
 */
export class ArkStatusDot extends HTMLElementBase {
  static readonly tagName = "ark-status-dot";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly ownAttrs = new WrittenAttrs(this);

  static get observedAttributes(): string[] {
    return ["intent", "label", "aria-label", "aria-labelledby", "aria-hidden", "size", "theme", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.updateAppearance();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    if (!this.isConnected) return;
    this.updateAppearance();
  }

  private getSizeClass(): string {
    const size = normalizeSize(this.getAttribute("size"));
    const sizes: Record<ArkSize, string> = {
      xs: "ark:h-1.5 ark:w-1.5",
      sm: "ark:h-2 ark:w-2",
      md: "ark:h-2.5 ark:w-2.5",
      lg: "ark:h-3 ark:w-3",
      xl: "ark:h-4 ark:w-4"
    };
    return sizes[size];
  }

  private getColorClass(intent: ArkIntent): string {
    const colors: Record<ArkIntent, string> = {
      primary: "ark:bg-primary",
      secondary: "ark:bg-secondary",
      success: "ark:bg-success",
      warning: "ark:bg-warning",
      danger: "ark:bg-danger",
      info: "ark:bg-info",
      neutral: "ark:bg-neutral"
    };
    return colors[intent];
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
    const intent = normalizeIntent(this.getAttribute("intent"), "neutral");
    this.applyOwnClasses(
      [
        // A cor é o que o ponto diz: ela fica também nas cores forçadas.
        "ark:inline-block ark:shrink-0 ark:rounded-full ark:align-middle ark:forced-color-adjust-none",
        this.getSizeClass(),
        this.getColorClass(intent)
      ]
        .join(" ")
        .split(" ")
    );

    // O nome é o `label`, que vence, ou o que o app pôs em `aria-label` ou `aria-labelledby`. Sem nenhum o ponto é
    // decorativo. O `aria-hidden` do app fica nos dois casos: ao lado de um texto que já diz o mesmo, não é para ler.
    this.ownAttrs.set("aria-label", this.getAttribute("label") || null);
    const named = Boolean(this.getAttribute("aria-label") || this.getAttribute("aria-labelledby"));
    this.ownAttrs.set("role", named ? "img" : null);
    this.ownAttrs.offer("aria-hidden", named ? null : "true");

    applyTestHooks(this, "status-dot", this);
  }
}

export default ArkStatusDot;
