import { resolveLocale } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkBreadcrumbItem } from "./ark-breadcrumb-item";
import { releaseGroupAttrs, stampGroupAttr } from "./group-attrs";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Atributos do breadcrumb gravados em cada item enquanto ele os tem. */
const PROPAGATED_ATTRS = ["size", "intent", "separator"];

/**
 * Trilha de navegação. O PRÓPRIO host é o landmark (`role="navigation"`,
 * nomeado por `label` ou pela string `breadcrumb` do idioma) e os
 * `ark-breadcrumb-item` do usuário ficam onde estão, achados por descendência
 * (mesmo atrás de um wrapper de framework). O breadcrumb marca o primeiro item
 * (sem separador) e, quando nenhum tem `current`, o último como a página
 * atual. `size` e `intent` valem para todos os itens. Os cliques nos links
 * emitem `ark-navigate` (cancelável) nos itens, e o evento borbulha até aqui.
 */
export class ArkBreadcrumb extends HTMLElementBase {
  static readonly tagName = "ark-breadcrumb";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkBreadcrumbItem];

  private observer: MutationObserver | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private known = new Set<Element>();
  /** `aria-label` que o próprio componente escreveu, para não apagar um do usuário. */
  private appliedLabel: string | null = null;

  static get observedAttributes(): string[] {
    // aria-label observado: um framework que o tira (o [attr.aria-label] vazio do Angular) recebe o nome de volta.
    return ["label", "aria-label", "size", "intent", "separator", "theme", "lang", "locale-json", "class", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.observer) {
      // Itens que entram ou saem, um `current` trocado e um atributo propagado regravado num item.
      this.observer = new MutationObserver(() => this.syncItems());
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: [...PROPAGATED_ATTRS, "current"]
      });
    }
    this.updateAppearance();
    this.syncItems();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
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
    this.syncItems();
  }

  /** Nome do landmark (vira `aria-label`). Padrão: a string `breadcrumb` do idioma. */
  get label(): string {
    return this.getAttribute("label") || "";
  }

  set label(value: string | null | undefined) {
    reflectAttr(this, "label", value || null);
  }

  /** Os itens deste breadcrumb, em ordem de documento. */
  get items(): ArkBreadcrumbItem[] {
    return Array.from(this.querySelectorAll<ArkBreadcrumbItem>("ark-breadcrumb-item")).filter(
      (item) => item.closest("ark-breadcrumb") === this
    );
  }

  private syncItems(): void {
    const items = this.items;
    for (const gone of Array.from(this.known)) {
      if (items.includes(gone as ArkBreadcrumbItem)) continue;
      releaseGroupAttrs(gone);
      gone.removeAttribute("data-ark-first");
      gone.removeAttribute("data-ark-current");
      this.known.delete(gone);
    }
    // Por atributo: um item pode ainda não ter feito o upgrade.
    const explicit = items.some((item) => item.hasAttribute("current"));
    items.forEach((item, index) => {
      this.known.add(item);
      for (const name of PROPAGATED_ATTRS) stampGroupAttr(item, name, this.getAttribute(name));
      const first = index === 0;
      if (item.hasAttribute("data-ark-first") !== first) item.toggleAttribute("data-ark-first", first);
      const auto = !explicit && index === items.length - 1;
      if (item.hasAttribute("data-ark-current") !== auto) item.toggleAttribute("data-ark-current", auto);
    });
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
    if (this.getAttribute("role") !== "navigation") this.setAttribute("role", "navigation");
    // `label`, senão a string do idioma; um aria-label que o app pôs por conta própria não é tocado.
    const locale = resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
    const label = this.getAttribute("label") || locale.breadcrumb;
    const current = this.getAttribute("aria-label");
    if (current === null || current === this.appliedLabel) {
      if (current !== label) this.setAttribute("aria-label", label);
      this.appliedLabel = label;
    }
    this.applyOwnClasses(["ark:flex", "ark:flex-wrap", "ark:items-center", "ark:gap-x-1.5", "ark:gap-y-1"]);
    applyTestHooks(this, "breadcrumb", this);
  }
}

export default ArkBreadcrumb;
