import { type ArkIntent, type ArkSize, type ArkStepStatus, coerceBooleanAttr } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { OwnNodes } from "./own-nodes";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

const CHECK_SVG = `<svg class="ark:size-[60%]" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5l4 4 8-9"></path></svg>`;

/** Círculo do indicador por tamanho (a linha que liga os passos usa a mesma medida, em components.css). */
const INDICATOR: Record<ArkSize, string> = {
  xs: "ark:size-5 ark:text-2xs",
  sm: "ark:size-6 ark:text-xs",
  md: "ark:size-8 ark:text-sm",
  lg: "ark:size-10 ark:text-base",
  xl: "ark:size-12 ark:text-lg"
};

/** Indicador do passo atual ou concluído, por intent. */
const ON: Record<ArkIntent, string> = {
  primary: "ark:border-primary ark:bg-primary ark:text-primary-fg",
  secondary: "ark:border-secondary ark:bg-secondary ark:text-secondary-fg",
  success: "ark:border-success ark:bg-success ark:text-success-fg",
  warning: "ark:border-warning ark:bg-warning ark:text-warning-fg",
  danger: "ark:border-danger ark:bg-danger ark:text-danger-fg",
  info: "ark:border-info ark:bg-info ark:text-info-fg",
  neutral: "ark:border-neutral ark:bg-neutral ark:text-neutral-fg"
};

/** Anel de foco do botão do passo, por intent. */
const RING: Record<ArkIntent, string> = {
  primary: "ark:focus-visible:ring-primary-ring",
  secondary: "ark:focus-visible:ring-secondary-ring",
  success: "ark:focus-visible:ring-success-ring",
  warning: "ark:focus-visible:ring-warning-ring",
  danger: "ark:focus-visible:ring-danger-ring",
  info: "ark:focus-visible:ring-info-ring",
  neutral: "ark:focus-visible:ring-neutral-ring"
};

/**
 * Passo de um ark-stepper: o componente desenha, no início do host, um botão com o indicador (o número, um check
 * quando `status="complete"`, um "!" com `error`, ou um ponto na variante `dots`, em que o rótulo aparece ao passar
 * o mouse) e o rótulo (`label`). Posição, estado
 * atual, navegação e nome acessível ("Passo 3 de 7: VPC") vêm do ark-stepper, que coordena os passos. Os filhos do
 * usuário são uma descrição embaixo do rótulo, na orientação vertical.
 */
export class ArkStep extends HTMLElementBase {
  static readonly tagName = "ark-step";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private buttonEl: HTMLButtonElement | null = null;
  private indicatorEl: HTMLSpanElement | null = null;
  private labelEl: HTMLSpanElement | null = null;
  /** O `title` do host é do componente (variante `dots`), e não um que o app pôs. */
  private ownsTitle = false;
  /** Botão do passo volta ao início quando um texto trocado pelo framework o apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.buttonEl] }));

  static get observedAttributes(): string[] {
    return [
      "label",
      "status",
      "disabled",
      "size",
      "intent",
      "data-ark-index",
      "data-ark-current",
      "data-ark-navigable",
      "data-ark-tabstop",
      "data-ark-variant",
      "data-ark-name",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.ownNodes.connect();
    if (!this.buttonEl) this.render();
    this.updateAppearance();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected || !this.buttonEl) return;
    this.updateAppearance();
  }

  /** Rótulo do passo. */
  get label(): string {
    return this.getAttribute("label") ?? "";
  }

  set label(value: string | null | undefined) {
    if (value === null || value === undefined) this.removeAttribute("label");
    else this.setAttribute("label", String(value));
  }

  /** Estado: `incomplete` (padrão), `complete` ou `error`. */
  get status(): ArkStepStatus {
    const status = (this.getAttribute("status") || "").toLowerCase();
    return status === "complete" || status === "error" ? status : "incomplete";
  }

  set status(value: string | null | undefined) {
    if (value) this.setAttribute("status", value);
    else this.removeAttribute("status");
  }

  /** Fora da navegação (não recebe clique nem foco). */
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  /** O botão do passo recebe o foco. */
  focus(options?: FocusOptions): void {
    this.buttonEl?.focus(options);
  }

  private render(): void {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-ark-chrome", "step");
    const indicator = document.createElement("span");
    indicator.setAttribute("aria-hidden", "true");
    const label = document.createElement("span");
    label.setAttribute("aria-hidden", "true");
    button.append(indicator, label);
    this.prepend(button);
    this.buttonEl = button;
    this.indicatorEl = indicator;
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
    const button = this.buttonEl;
    const indicator = this.indicatorEl;
    const label = this.labelEl;
    if (!button || !indicator || !label) return;

    const requested = (this.getAttribute("size") || "md").toLowerCase() as ArkSize;
    const size: ArkSize = requested in INDICATOR ? requested : "md";
    const intent = normalizeIntent(this.getAttribute("intent"), "primary");
    const dots = this.getAttribute("data-ark-variant") === "dots";
    const current = this.hasAttribute("data-ark-current");
    const status = this.status;
    const index = Number(this.getAttribute("data-ark-index") || "0");
    const navigable = this.hasAttribute("data-ark-navigable") && !this.disabled;

    // Indicador: número, check, "!" ou um ponto; só reescreve quando muda.
    const glyph = dots ? "" : status === "complete" ? "check" : status === "error" ? "!" : String(index + 1);
    if (indicator.getAttribute("data-ark-glyph") !== glyph) {
      indicator.setAttribute("data-ark-glyph", glyph);
      if (glyph === "check") indicator.innerHTML = CHECK_SVG;
      else indicator.textContent = glyph;
    }
    const tone =
      status === "error"
        ? "ark:border-danger ark:bg-danger-soft ark:text-danger-soft-fg"
        : status === "complete" || current
          ? ON[intent]
          : "ark:border-border-strong ark:bg-surface ark:text-fg-muted";
    indicator.className = [
      "ark:inline-flex ark:shrink-0 ark:items-center ark:justify-center ark:rounded-full ark:border-2 ark:font-medium ark:tabular-nums ark:transition-colors",
      dots ? "ark:size-2.5" : INDICATOR[size],
      tone
    ].join(" ");
    if (label.textContent !== this.label) label.textContent = this.label;
    label.className = dots
      ? "ark:sr-only"
      : `ark:text-start ark:text-sm ${current ? "ark:font-medium ark:text-fg" : "ark:text-fg-muted"}`;

    button.className = [
      "ark:inline-flex ark:min-w-0 ark:items-center ark:gap-2 ark:rounded-md ark:outline-none ark:focus-visible:ring-2 ark:enabled:cursor-pointer ark:disabled:cursor-default",
      RING[intent]
    ].join(" ");
    // Só quando muda: o ark-stepper observa `disabled` na subárvore, e um valor regravado igual também conta.
    if (button.disabled !== !navigable) button.disabled = !navigable;
    const tabIndex = this.hasAttribute("data-ark-tabstop") ? 0 : -1;
    if (button.tabIndex !== tabIndex) button.tabIndex = tabIndex;
    const name = this.getAttribute("data-ark-name") || this.label;
    if (button.getAttribute("aria-label") !== name) button.setAttribute("aria-label", name);
    if (current) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");

    // Em `dots` o rótulo só existe para o leitor de tela: o `title` no host (role="none") mostra-o ao passar o mouse
    // sem entrar no nome nem na descrição do botão. No próprio botão, nomeado por aria-label, o Chromium o exporia
    // como descrição e o passo seria lido duas vezes. Um `title` que o app pôs no host fica como está.
    const tip = dots ? this.label : "";
    if (tip && (this.ownsTitle || !this.hasAttribute("title"))) {
      if (this.getAttribute("title") !== tip) this.setAttribute("title", tip);
      this.ownsTitle = true;
    } else if (!tip && this.ownsTitle) {
      this.removeAttribute("title");
      this.ownsTitle = false;
    }

    if (this.getAttribute("role") !== "none") this.setAttribute("role", "none");
    // A disposição (linha entre os passos, descrição na vertical) fica em components.css.
    this.applyOwnClasses(["ark:min-w-0"]);
    applyTestHooks(this, "step", this);
    applyTestHooks(this, "step", button, "button");
    applyTestHooks(this, "step", indicator, "indicator");
  }
}

export default ArkStep;
