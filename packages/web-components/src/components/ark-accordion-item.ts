import { ARK_EASING_CSS, type ArkIntent, type ArkSize, coerceBooleanAttr, readArkDuration } from "@tooark/core";
import { headingTag, retagHeading } from "./heading-level";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

/** Chevron do cabeçalho (chrome próprio); gira 180° com o painel aberto. */
const CHEVRON_SVG = `
  <svg class="ark:h-4 ark:w-4 ark:shrink-0 ark:text-fg-muted ark:transition-transform" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 7.5l5 5 5-5"></path>
  </svg>`;

/** Recuo do botão com um `slot="icon"`, que fica por cima dele (as medidas vêm do components.css, por size). */
const ICON_INSET = "ark:ps-[calc(var(--ark-accordion-px)+var(--ark-accordion-icon)+0.5rem)]";

/** Altura (token --ark-size-*), recuo e texto do botão do cabeçalho por size. */
const SIZES: Record<ArkSize, string> = {
  xs: "ark:min-h-(--ark-size-xs) ark:gap-1.5 ark:px-2.5 ark:py-1 ark:text-xs",
  sm: "ark:min-h-(--ark-size-sm) ark:gap-2 ark:px-3 ark:py-1.5 ark:text-sm",
  md: "ark:min-h-(--ark-size-md) ark:gap-2 ark:px-4 ark:py-2 ark:text-sm",
  lg: "ark:min-h-(--ark-size-lg) ark:gap-2.5 ark:px-4 ark:py-2.5 ark:text-base",
  xl: "ark:min-h-(--ark-size-xl) ark:gap-3 ark:px-5 ark:py-3 ark:text-lg"
};

/** Anel de foco do botão do cabeçalho por intent. */
const RINGS: Record<ArkIntent, string> = {
  primary: "ark:focus-visible:ring-primary-ring",
  secondary: "ark:focus-visible:ring-secondary-ring",
  success: "ark:focus-visible:ring-success-ring",
  warning: "ark:focus-visible:ring-warning-ring",
  danger: "ark:focus-visible:ring-danger-ring",
  info: "ark:focus-visible:ring-info-ring",
  neutral: "ark:focus-visible:ring-neutral-ring"
};

/** Contador para os ids do botão e dos filhos do painel sem id. */
let accordionItemSeq = 0;

/**
 * Seção de um ark-accordion (ou solta, como um disclosure). O PRÓPRIO host é a
 * seção, uma grid montada pelo components.css: o cabeçalho é um nó próprio no
 * início (`<h3>`, ou o nível de `heading-level`, com um `<button
 * aria-expanded>` que abre e fecha), um filho `slot="actions"` fica na linha
 * do cabeçalho, FORA do botão (um controle não pode ficar dentro de outro), um
 * filho `slot="icon"` aparece antes do texto do botão, e os outros filhos são o
 * painel, onde estão: fechado, ele sai do layout, da leitura e do Tab. O clique
 * emite `ark-toggle` com `detail: { open, value }`. Tamanho, intent, tema e
 * nível do título chegam propagados do ark-accordion.
 * `animated` (opt-in, também propagado) anima a altura ao abrir e fechar.
 */
export class ArkAccordionItem extends HTMLElementBase {
  static readonly tagName = "ark-accordion-item";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private headerEl: HTMLHeadingElement | null = null;
  private triggerEl: HTMLButtonElement | null = null;
  private labelEl: HTMLSpanElement | null = null;
  private observer: MutationObserver | null = null;
  private readonly baseId = `ark-accordion-item-${++accordionItemSeq}`;
  /** Filhos do painel que receberam do componente o id do `aria-controls`, para tirá-lo quando saem do painel. */
  private givenIds = new Map<Element, string>();
  private panelSeq = 0;
  /** Animação de altura em curso (`animated`), para uma nova partir de onde ela está. */
  private heightAnimation: Animation | null = null;
  /** Conectada há mais de um passo: antes disso um `open` é o estado com que a seção nasce, e não anima. */
  private settled = false;

  static get observedAttributes(): string[] {
    return [
      "heading",
      "open",
      "animated",
      "disabled",
      "value",
      "heading-level",
      "size",
      "intent",
      "theme",
      "data-ark-first",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.headerEl) this.render();
    if (!this.observer) {
      // Filhos que entram ou saem (frameworks) refazem o aria-controls do botão e devolvem o cabeçalho, se ele saiu.
      this.observer = new MutationObserver(() => {
        this.syncPanel();
        this.syncTrigger();
      });
      this.observer.observe(this, { childList: true });
    }
    this.updateAppearance();
    this.syncPanel();
    // Um framework insere o elemento e grava os atributos no mesmo passo (o Angular, `open` depois de conectar): só o
    // que muda depois disso é uma abertura a animar.
    queueMicrotask(() => {
      this.settled = this.isConnected;
    });
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.settled = false;
    this.stopHeightAnimation();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected || !this.headerEl) return;
    this.updateAppearance();
    if (name === "open" && (oldValue === null) !== (newValue === null)) this.animateHeight(newValue !== null);
  }

  /** Texto do cabeçalho, o botão que abre e fecha o painel. */
  get heading(): string {
    return this.getAttribute("heading") || "";
  }

  set heading(value: string | null | undefined) {
    reflectAttr(this, "heading", value || null);
  }

  /** Painel aberto. Padrão: fechado. */
  get open(): boolean {
    return this.hasAttribute("open");
  }

  set open(value: boolean | string | null | undefined) {
    this.toggleAttribute("open", coerceBooleanAttr(value));
  }

  /** Anima a altura ao abrir e fechar, na duração do token `--ark-duration-default`. Padrão: sem animação. */
  get animated(): boolean {
    return this.hasAttribute("animated");
  }

  set animated(value: boolean | string | null | undefined) {
    this.toggleAttribute("animated", coerceBooleanAttr(value));
  }

  /** Desabilita o botão do cabeçalho; o painel fica como está. */
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  /** Identificador da seção, devolvido no `detail` do `ark-toggle`. */
  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value || null);
  }

  /** Abre ou fecha o painel como um clique no cabeçalho e emite `ark-toggle`; nada com `disabled`. */
  toggle(): void {
    if (this.disabled) return;
    const open = !this.open;
    this.toggleAttribute("open", open);
    this.dispatchEvent(
      new CustomEvent("ark-toggle", { detail: { open, value: this.value }, bubbles: true, composed: true })
    );
  }

  /** Foca o botão do cabeçalho. */
  focus(options?: FocusOptions): void {
    this.triggerEl?.focus(options);
  }

  // Com `animated`, a altura do host vai da linha do cabeçalho à altura inteira (ou o contrário). `open`,
  // `aria-expanded` e `ark-toggle` já mudaram quando ela começa: ao fechar, `data-ark-closing` só segura o painel
  // visível até o fim (o components.css esconde o painel de uma seção sem `open` e sem a marca).
  private animateHeight(opening: boolean): void {
    // No meio de outra animação, a nova parte da altura em que ela está.
    const current = this.heightAnimation ? this.getBoundingClientRect().height : null;
    this.stopHeightAnimation();
    if (!this.settled || !this.animated || typeof this.animate !== "function") return;
    const style = getComputedStyle(this);
    const duration = readArkDuration(this, "default");
    if (duration <= 0) return;

    if (!opening) this.setAttribute("data-ark-closing", "");
    const expanded = this.getBoundingClientRect().height;
    // Fechada, a seção é a linha do cabeçalho (o maior entre ele e o slot actions) mais as bordas do host.
    const actions = this.querySelector<HTMLElement>(':scope > [slot="actions"]');
    const collapsed =
      Math.max(this.headerEl?.offsetHeight ?? 0, actions?.offsetHeight ?? 0) +
      (Number.parseFloat(style.borderTopWidth) || 0) +
      (Number.parseFloat(style.borderBottomWidth) || 0) +
      (Number.parseFloat(style.paddingTop) || 0);
    const from = current ?? (opening ? collapsed : expanded);
    const to = opening ? expanded : collapsed;
    if (Math.abs(from - to) < 1) {
      this.removeAttribute("data-ark-closing");
      return;
    }

    const animation = this.animate(
      [
        { height: `${from}px`, overflow: "hidden" },
        { height: `${to}px`, overflow: "hidden" }
      ],
      { duration, easing: style.getPropertyValue("--ark-ease-out").trim() || ARK_EASING_CSS.out }
    );
    this.heightAnimation = animation;
    animation.finished.then(
      () => {
        if (this.heightAnimation !== animation) return;
        this.heightAnimation = null;
        this.removeAttribute("data-ark-closing");
      },
      // Cancelada por outra mudança de `open` ou pela saída do DOM: quem cancelou já arrumou o estado.
      () => undefined
    );
  }

  private stopHeightAnimation(): void {
    const running = this.heightAnimation;
    this.heightAnimation = null;
    running?.cancel();
    if (this.hasAttribute("data-ark-closing")) this.removeAttribute("data-ark-closing");
  }

  // Cabeçalho montado inteiro antes de entrar no host: título, botão, rótulo e chevron.
  private render(): void {
    const header = document.createElement(headingTag(this, 3)) as HTMLHeadingElement;
    header.setAttribute("data-ark-chrome", "header");
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.id = `${this.baseId}-trigger`;
    trigger.setAttribute("data-ark-chrome", "trigger");
    trigger.addEventListener("click", () => this.toggle());
    const label = document.createElement("span");
    label.className = "ark:min-w-0 ark:flex-1 ark:break-words";
    trigger.append(label);
    // Sem os espaços do template entre as tags: o texto do título (textContent) fica só o rótulo.
    trigger.insertAdjacentHTML("beforeend", CHEVRON_SVG.trim().replace(/>\s+</g, "><"));
    header.append(trigger);
    this.headerEl = header;
    this.triggerEl = trigger;
    this.labelEl = label;
    this.prepend(header);
  }

  // Os filhos do painel (tudo menos o cabeçalho e os slots icon e actions) entram no aria-controls do botão; um filho
  // sem id recebe um do componente, e o perde quando sai do painel.
  private syncPanel(): void {
    const trigger = this.triggerEl;
    if (!trigger) return;
    // O React troca um filho único de texto por `textContent`, que apaga o cabeçalho junto (um `textContent =` do app
    // também): ele volta ao início do host.
    if (this.headerEl && this.headerEl.parentNode !== this) this.prepend(this.headerEl);
    const panel = Array.from(this.children).filter(
      (child) => !child.matches('[data-ark-chrome], [slot="icon"], [slot="actions"]')
    );
    for (const [el, id] of Array.from(this.givenIds)) {
      if (panel.includes(el)) continue;
      if (el.id === id) el.removeAttribute("id");
      this.givenIds.delete(el);
    }
    const ids = panel.map((el) => {
      if (!el.id) {
        el.id = `${this.baseId}-panel-${++this.panelSeq}`;
        this.givenIds.set(el, el.id);
      }
      return el.id;
    });
    const controls = ids.join(" ");
    if (!controls) {
      trigger.removeAttribute("aria-controls");
    } else if (trigger.getAttribute("aria-controls") !== controls) {
      trigger.setAttribute("aria-controls", controls);
    }
    const actions = this.querySelector(':scope > [slot="actions"]');
    if (actions) applyTestHooks(this, "accordion-item", actions, "actions");
  }

  // Classes do botão. Um ícone do app entra ou sai com o elemento já montado (frameworks): o recuo acompanha.
  private syncTrigger(): void {
    if (!this.triggerEl) return;
    const icon = this.querySelector(':scope > [slot="icon"]');
    const classes = [
      "ark:flex ark:w-full ark:cursor-pointer ark:items-center ark:text-start ark:font-medium ark:text-fg",
      "ark:outline-none ark:ring-inset ark:transition-colors ark:hover:bg-surface-muted ark:focus-visible:ring-2",
      "ark:disabled:cursor-not-allowed ark:disabled:opacity-50 ark:disabled:hover:bg-transparent",
      SIZES[normalizeSize(this.getAttribute("size"))],
      RINGS[normalizeIntent(this.getAttribute("intent"))],
      icon ? ICON_INSET : ""
    ]
      .filter(Boolean)
      .join(" ");
    if (this.triggerEl.className !== classes) this.triggerEl.className = classes;
    if (icon) applyTestHooks(this, "accordion-item", icon, "icon");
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
    if (!this.headerEl || !this.triggerEl || !this.labelEl) return;
    this.headerEl = retagHeading(this.headerEl, headingTag(this, 3));
    const open = this.open;

    this.labelEl.textContent = this.heading;
    this.triggerEl.disabled = this.disabled;
    this.triggerEl.setAttribute("aria-expanded", open ? "true" : "false");
    this.syncTrigger();
    this.triggerEl.querySelector("svg")?.classList.toggle("ark:rotate-180", open);

    // Divisória entre as seções: o accordion marca a primeira; uma seção solta não tem borda.
    const divided = this.closest("ark-accordion") !== null && !this.hasAttribute("data-ark-first");
    this.applyOwnClasses(divided ? ["ark:border-t", "ark:border-border"] : []);

    applyTestHooks(this, "accordion-item", this);
    applyTestHooks(this, "accordion-item", this.headerEl, "header");
    applyTestHooks(this, "accordion-item", this.triggerEl, "trigger");
  }
}

export default ArkAccordionItem;
