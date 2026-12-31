import { type ArkBreadcrumbSeparator, type ArkIntent, type ArkSize, coerceBooleanAttr } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { isRoutableClick, linkHref, syncLinkTarget } from "./link-rule";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

/** Separador antes de cada item menos o primeiro (chrome próprio, fora da leitura). */
const SEPARATOR_SVG = `<svg class="ark:h-3.5 ark:w-3.5" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M7.5 5l5 5-5 5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

/** Texto do item por size. */
const SIZES: Record<ArkSize, string> = {
  xs: "ark:gap-1 ark:text-xs",
  sm: "ark:gap-1 ark:text-xs",
  md: "ark:gap-1.5 ark:text-sm",
  lg: "ark:gap-2 ark:text-base",
  xl: "ark:gap-2 ark:text-lg"
};

/** Anel de foco do link por intent. */
const RINGS: Record<ArkIntent, string> = {
  primary: "ark:has-focus-visible:ring-primary-ring",
  secondary: "ark:has-focus-visible:ring-secondary-ring",
  success: "ark:has-focus-visible:ring-success-ring",
  warning: "ark:has-focus-visible:ring-warning-ring",
  danger: "ark:has-focus-visible:ring-danger-ring",
  info: "ark:has-focus-visible:ring-info-ring",
  neutral: "ark:has-focus-visible:ring-neutral-ring"
};

/** Contador para o id do host, que o `aria-labelledby` do link referencia. */
let breadcrumbItemSeq = 0;

/**
 * Um passo de um ark-breadcrumb. Os filhos do usuário são o rótulo (texto,
 * ícone) e ficam onde estão. Com `href`, um `<a>` próprio "esticado" cobre o
 * host, recebe o foco e é nomeado pelo conteúdo do host (`aria-labelledby`),
 * como no ark-nav-item: Ctrl/Cmd+clique e "abrir em nova aba" funcionam como
 * num link, e um clique simples emite `ark-navigate` cancelável antes de o
 * navegador seguir o `href`. A página atual (`current`, ou a última do
 * breadcrumb quando nenhuma tem `current`) não é link e leva
 * `aria-current="page"`. O separador antes do item é do componente, fora da
 * leitura e fora do clique.
 */
export class ArkBreadcrumbItem extends HTMLElementBase {
  static readonly tagName = "ark-breadcrumb-item";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private anchorEl: HTMLAnchorElement | null = null;
  private separatorEl: HTMLSpanElement | null = null;
  /** `aria-current` que o próprio componente escreveu, para não apagar um do usuário. */
  private ownCurrent = false;
  private observer: MutationObserver | null = null;

  static get observedAttributes(): string[] {
    return [
      "href",
      "target",
      "current",
      "size",
      "intent",
      "separator",
      "data-ark-first",
      "data-ark-current",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.observer) {
      // O React troca um filho único de texto por `textContent`, que apaga o link e o separador junto (um
      // `textContent =` do app também): os dois voltam ao lugar.
      this.observer = new MutationObserver(() => this.restoreChrome());
      this.observer.observe(this, { childList: true });
    }
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
  }

  private restoreChrome(): void {
    if (this.separatorEl && this.separatorEl.parentNode !== this) this.prepend(this.separatorEl);
    if (this.anchorEl && this.anchorEl.parentNode !== this) this.append(this.anchorEl);
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;
    this.updateAppearance();
  }

  /** Destino do link, como o app o escreveu; sem ele, ou com um `javascript:`, o item é só texto. */
  get href(): string {
    return this.getAttribute("href") || "";
  }

  set href(value: string | null | undefined) {
    reflectAttr(this, "href", value || null);
  }

  /** Página atual: sem link e com `aria-current="page"`. Padrão: a última do breadcrumb, quando nenhuma tem. */
  get current(): boolean {
    return this.hasAttribute("current");
  }

  set current(value: boolean | string | null | undefined) {
    this.toggleAttribute("current", coerceBooleanAttr(value));
  }

  // Página atual pelo atributo do item ou pelo breadcrumb, que marca a última quando nenhuma tem `current`.
  private isCurrent(): boolean {
    return this.hasAttribute("current") || this.hasAttribute("data-ark-current");
  }

  // Clique simples no link: `ark-navigate` cancelável antes de o navegador seguir o href, como no ark-nav-item.
  private readonly handleClick = (event: MouseEvent): void => {
    if (!this.anchorEl || !isRoutableClick(event, this.anchorEl)) return;
    const href = linkHref(this) ?? "";
    const accepted = this.dispatchEvent(
      new CustomEvent("ark-navigate", {
        detail: { href, value: href },
        bubbles: true,
        composed: true,
        cancelable: true
      })
    );
    if (!accepted) event.preventDefault();
  };

  private ensureId(): string {
    if (!this.id) this.id = `ark-breadcrumb-item-${++breadcrumbItemSeq}`;
    return this.id;
  }

  // Link próprio no fim do host, esticado por cima do rótulo; some na página atual e sem href.
  private syncAnchor(href: string | null): void {
    if (!href) {
      this.anchorEl?.remove();
      this.anchorEl = null;
      return;
    }
    if (!this.anchorEl) {
      const anchor = document.createElement("a");
      anchor.setAttribute("data-ark-chrome", "link");
      anchor.className = "ark:absolute ark:inset-0 ark:rounded-sm ark:outline-none";
      anchor.addEventListener("click", this.handleClick);
      this.anchorEl = anchor;
      this.append(anchor);
    }
    const anchor = this.anchorEl;
    if (anchor.getAttribute("href") !== href) anchor.setAttribute("href", href);
    syncLinkTarget(anchor, this.getAttribute("target"));
    anchor.setAttribute("aria-labelledby", this.ensureId());
    applyTestHooks(this, "breadcrumb-item", anchor, "link");
  }

  // Separador no início do host, por cima do link (z local), para o clique nele não navegar.
  private syncSeparator(visible: boolean): void {
    if (!visible) {
      this.separatorEl?.remove();
      this.separatorEl = null;
      return;
    }
    if (!this.separatorEl) {
      const separator = document.createElement("span");
      separator.setAttribute("data-ark-chrome", "separator");
      separator.setAttribute("aria-hidden", "true");
      separator.className = "ark:relative ark:z-1 ark:inline-flex ark:text-fg-muted";
      this.separatorEl = separator;
      this.prepend(separator);
    }
    // O glifo segue o `separator` (gravado pelo breadcrumb): chevron (padrão), barra ou ponto. Só reescreve quando muda.
    const kind = this.getSeparator();
    if (this.separatorEl.getAttribute("data-ark-separator") !== kind) {
      this.separatorEl.setAttribute("data-ark-separator", kind);
      if (kind === "chevron") this.separatorEl.innerHTML = SEPARATOR_SVG;
      else this.separatorEl.textContent = kind === "slash" ? "/" : "·";
    }
    applyTestHooks(this, "breadcrumb-item", this.separatorEl, "separator");
  }

  private getSeparator(): ArkBreadcrumbSeparator {
    const kind = (this.getAttribute("separator") || "").toLowerCase();
    return kind === "slash" || kind === "dot" ? kind : "chevron";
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
    const current = this.isCurrent();
    const inTrail = this.closest("ark-breadcrumb") !== null;
    this.syncSeparator(inTrail && !this.hasAttribute("data-ark-first"));
    this.syncAnchor(current ? null : linkHref(this));

    if (current) {
      if (this.getAttribute("aria-current") !== "page") this.setAttribute("aria-current", "page");
      this.ownCurrent = true;
    } else if (this.ownCurrent) {
      if (this.getAttribute("aria-current") === "page") this.removeAttribute("aria-current");
      this.ownCurrent = false;
    }

    const size = SIZES[normalizeSize(this.getAttribute("size"))];
    const linked = this.anchorEl !== null;
    this.applyOwnClasses(
      [
        "ark:relative ark:inline-flex ark:min-w-0 ark:items-center ark:rounded-sm ark:[overflow-wrap:anywhere]",
        size,
        current ? "ark:font-medium ark:text-fg" : "ark:text-fg-muted",
        linked ? "ark:cursor-pointer ark:hover:text-fg ark:has-focus-visible:ring-2" : "",
        linked ? RINGS[normalizeIntent(this.getAttribute("intent"))] : ""
      ]
        .join(" ")
        .split(/\s+/)
        .filter(Boolean)
    );
    applyTestHooks(this, "breadcrumb-item", this);
  }
}

export default ArkBreadcrumbItem;
