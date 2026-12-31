import type { ArkIntent, ArkRounded, ArkSize } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded, normalizeSize } from "./valid-values";

/** Atributos do host espelhados no <textarea> nativo sem interpretação. */
const PASS_THROUGH_ATTRS = ["autocomplete", "autofocus", "maxlength", "minlength", "spellcheck", "wrap", "aria-label"];

let arkTextareaIdCounter = 0;

/**
 * Área de texto padronizada: a mesma grid label / campo / mensagem do
 * ark-input (ver components.css) e os mesmos atributos de label, helper e
 * erro. `rows` dá a altura inicial, `autosize` cresce com o conteúdo
 * (`field-sizing: content` nativo, com fallback por JS) a partir de uma
 * linha, ou das linhas de um `rows` explícito, até `max-rows` linhas quando
 * o atributo existe, `monospace` e `resize` atendem edição de código e de
 * dados.
 */
export class ArkTextarea extends HTMLElementBase {
  static readonly tagName = "ark-textarea";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkTextarea & string)[] = [
    "autosize",
    "disabled",
    "error",
    "monospace",
    "readonly",
    "required"
  ];

  /** Cresce com o conteúdo. */
  declare autosize: boolean;
  /** Desabilita o controle e o tira do envio do formulário. */
  declare disabled: boolean;
  /** Estado de erro, sem mensagem. */
  declare error: boolean;
  /** Fonte monoespaçada. */
  declare monospace: boolean;
  /** Somente leitura: o valor não muda, mas o campo continua focável. */
  declare readonly: boolean;
  /** Campo obrigatório. */
  declare required: boolean;

  private textareaEl: HTMLTextAreaElement | null = null;
  private labelEl: HTMLLabelElement | null = null;
  private messageEl: HTMLParagraphElement | null = null;
  /** Autosize por JS quando o navegador não tem field-sizing: a altura é medida a cada input. */
  private autosizeByJs = false;
  /** Formulário cujo `reset` devolve o texto padrão: a altura do autosize precisa acompanhar. */
  private resetForm: HTMLFormElement | null = null;

  static get observedAttributes(): string[] {
    return [
      "label",
      "placeholder",
      "value",
      "name",
      "rows",
      "max-rows",
      "autosize",
      "monospace",
      "resize",
      "size",
      "intent",
      "theme",
      "rounded",
      "helper",
      "error",
      "error-message",
      "disabled",
      "required",
      "readonly",
      "testid",
      ...PASS_THROUGH_ATTRS
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.textareaEl) {
      this.render();
    }
    this.updateAppearance();
    if (this.hasAttribute("autofocus")) this.textareaEl?.focus();
    this.resetForm = this.textareaEl?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.textareaEl) return;

    if (name === "value") {
      // O atributo é o valor padrão do campo, como no <textarea> nativo: um reset do formulário volta a ele.
      this.textareaEl.defaultValue = newValue ?? "";
      this.textareaEl.value = newValue ?? "";
      this.fitHeight();
      return;
    }

    this.updateAppearance();
  }

  /** O <textarea> nativo interno, para composição por outros componentes. */
  get textareaElement(): HTMLTextAreaElement | null {
    return this.textareaEl;
  }

  get value(): string {
    return this.textareaEl?.value ?? this.getAttribute("value") ?? "";
  }

  set value(next: string | null | undefined) {
    if (this.textareaEl) {
      this.textareaEl.value = String(next ?? "");
      this.fitHeight();
    } else {
      reflectAttr(this, "value", next);
    }
  }

  focus(options?: FocusOptions): void {
    this.textareaEl?.focus(options);
  }

  private render(): void {
    const id = this.getAttribute("id")
      ? `${this.getAttribute("id")}-textarea`
      : `ark-textarea-${++arkTextareaIdCounter}`;

    const label = document.createElement("label");
    const textarea = document.createElement("textarea");
    textarea.id = id;
    textarea.defaultValue = this.getAttribute("value") ?? "";
    textarea.value = textarea.defaultValue;
    textarea.addEventListener("input", () => this.fitHeight());

    const message = document.createElement("p");

    // Ordem visual (label, campo, mensagem) vem das grid-areas em components.css.
    this.appendChild(label);
    this.appendChild(textarea);
    this.appendChild(message);

    this.textareaEl = textarea;
    this.labelEl = label;
    this.messageEl = message;
  }

  private supportsFieldSizing(): boolean {
    return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");
  }

  // O navegador devolve o texto padrão depois do evento `reset` (e só se ninguém o cancelou); a altura do autosize
  // por JS é medida de novo nessa hora.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (!event.defaultPrevented) this.fitHeight();
    }, 0);
  };

  // Fallback do autosize: mede o conteúdo e fixa a altura. Com field-sizing nativo não faz nada.
  private fitHeight(): void {
    if (!this.textareaEl || !this.autosizeByJs) return;
    this.textareaEl.style.height = "auto";
    this.textareaEl.style.height = `${this.textareaEl.scrollHeight}px`;
  }

  private updateAppearance(): void {
    if (!this.textareaEl || !this.labelEl || !this.messageEl) return;

    const intent = normalizeIntent(this.getAttribute("intent"), "primary");
    // Decide pelo texto: um app que guarda a mensagem no estado grava "" enquanto não há erro.
    const errorMessage = this.getAttribute("error-message") || "";
    const error = this.hasAttribute("error") || errorMessage !== "";
    const autosize = this.hasAttribute("autosize");

    this.textareaEl.placeholder = this.getAttribute("placeholder") || "";
    this.textareaEl.name = this.getAttribute("name") || "";
    this.textareaEl.disabled = this.hasAttribute("disabled");
    this.textareaEl.required = this.hasAttribute("required");
    this.textareaEl.readOnly = this.hasAttribute("readonly");
    const rows = Number.parseInt(this.getAttribute("rows") || "", 10);
    const hasRows = Number.isFinite(rows) && rows > 0;
    this.textareaEl.rows = hasRows ? rows : 3;

    for (const name of PASS_THROUGH_ATTRS) {
      const value = this.getAttribute(name);
      if (value === null) {
        this.textareaEl.removeAttribute(name);
      } else {
        this.textareaEl.setAttribute(name, value);
      }
    }

    this.autosizeByJs = autosize && !this.supportsFieldSizing();
    if (!this.autosizeByJs) this.textareaEl.style.removeProperty("height");

    // Fonte e padding por size; a altura mínima segue o token para uma linha alinhar com o ark-input. `padY` repete
    // o ark:py-* da mesma linha, em passos da escala de espaçamento, para a altura mínima do autosize com `rows`.
    const sizes: Record<ArkSize, { field: string; label: string; token: string; padY: number }> = {
      xs: {
        field: "ark:min-h-(--ark-size-xs) ark:px-2 ark:py-0.5 ark:text-xs",
        label: "ark:text-2xs",
        token: "--ark-size-xs",
        padY: 0.5
      },
      sm: {
        field: "ark:min-h-(--ark-size-sm) ark:px-2.5 ark:py-1 ark:text-xs",
        label: "ark:text-2xs",
        token: "--ark-size-sm",
        padY: 1
      },
      md: {
        field: "ark:min-h-(--ark-size-md) ark:px-3 ark:py-1.5 ark:text-sm",
        label: "ark:text-xs",
        token: "--ark-size-md",
        padY: 1.5
      },
      lg: {
        field: "ark:min-h-(--ark-size-lg) ark:px-4 ark:py-2 ark:text-base",
        label: "ark:text-sm",
        token: "--ark-size-lg",
        padY: 2
      },
      xl: {
        field: "ark:min-h-(--ark-size-xl) ark:px-5 ark:py-2.5 ark:text-lg",
        label: "ark:text-base",
        token: "--ark-size-xl",
        padY: 2.5
      }
    };
    const size = sizes[normalizeSize(this.getAttribute("size"))];

    // Com autosize a caixa mede o conteúdo e o `rows` do <textarea> deixa de contar (field-sizing: content o ignora):
    // um `rows` explícito vira a altura mínima, em linhas mais o padding e a borda da caixa, sem ficar abaixo do
    // token. Sem o atributo o autosize segue começando em uma linha, como sempre foi. Inline porque a utility
    // ark:min-h-* da caixa venceria uma regra de components.css.
    if (autosize && hasRows) {
      this.textareaEl.style.minHeight = `max(var(${size.token}), calc(${rows}lh + var(--ark-spacing, 0.25rem) * ${size.padY * 2} + 2px))`;
    } else {
      this.textareaEl.style.removeProperty("min-height");
    }
    // Teto do autosize (`max-rows`), na mesma conta: dali em diante a caixa rola. Vale nos dois caminhos, porque o
    // max-height também limita a altura que o fallback por JS fixa; abaixo do `rows` não conta (min-height vence).
    const maxRows = Number.parseInt(this.getAttribute("max-rows") || "", 10);
    if (autosize && Number.isFinite(maxRows) && maxRows > 0) {
      this.textareaEl.style.maxHeight = `calc(${maxRows}lh + var(--ark-spacing, 0.25rem) * ${size.padY * 2} + 2px)`;
    } else {
      this.textareaEl.style.removeProperty("max-height");
    }

    const roundedMap: Record<ArkRounded, string> = {
      none: "ark:rounded-none",
      xs: "ark:rounded-xs",
      sm: "ark:rounded-sm",
      md: "ark:rounded-md",
      lg: "ark:rounded-lg",
      xl: "ark:rounded-xl",
      full: "ark:rounded-full"
    };
    const rounded = roundedMap[normalizeRounded(this.getAttribute("rounded"), "lg")];

    const focusRings: Record<ArkIntent, string> = {
      primary: "ark:focus:ring-primary-ring",
      secondary: "ark:focus:ring-secondary-ring",
      success: "ark:focus:ring-success-ring",
      warning: "ark:focus:ring-warning-ring",
      danger: "ark:focus:ring-danger-ring",
      info: "ark:focus:ring-info-ring",
      neutral: "ark:focus:ring-neutral-ring"
    };
    const focusRing = error ? focusRings.danger : focusRings[intent];

    const resize =
      (this.getAttribute("resize") || "vertical").toLowerCase() === "none" ? "ark:resize-none" : "ark:resize-y";

    this.textareaEl.className = [
      "ark:block ark:w-full ark:min-w-0 ark:border ark:transition ark:focus:outline-none ark:focus:ring-2 ark:disabled:cursor-not-allowed ark:disabled:opacity-50",
      rounded,
      size.field,
      resize,
      autosize && !this.autosizeByJs ? "ark:field-sizing-content" : "",
      this.hasAttribute("monospace") ? "ark:font-mono" : "",
      "ark:border-border-strong ark:bg-surface ark:text-fg ark:placeholder:text-fg-placeholder",
      error ? "ark:border-danger" : "",
      focusRing
    ]
      .join(" ")
      .trim()
      .replace(/\s+/g, " ");

    // Label, ligado ao campo só com texto (vazio e ligado, o Chromium não chega ao `placeholder`: ver ark-input).
    const labelText = this.getAttribute("label") || "";
    if (labelText) {
      this.labelEl.htmlFor = this.textareaEl.id;
    } else {
      this.labelEl.removeAttribute("for");
    }
    this.labelEl.textContent = labelText;
    this.labelEl.hidden = !labelText;
    this.labelEl.className = [
      "ark:mb-1 ark:block ark:font-medium ark:break-words",
      size.label,
      "ark:text-fg-soft"
    ].join(" ");

    // Mensagem (erro tem precedência sobre helper)
    const helper = this.getAttribute("helper") || "";
    const message = errorMessage || helper;
    this.messageEl.textContent = message;
    this.messageEl.hidden = !message;
    this.messageEl.className = [
      "ark:mt-1 ark:text-xs ark:break-words",
      errorMessage ? "ark:text-danger-soft-fg" : "ark:text-fg-muted"
    ].join(" ");

    if (message) {
      this.messageEl.id = this.messageEl.id || `${this.textareaEl.id}-message`;
      this.textareaEl.setAttribute("aria-describedby", this.messageEl.id);
    } else {
      this.textareaEl.removeAttribute("aria-describedby");
    }
    this.textareaEl.setAttribute("aria-invalid", error ? "true" : "false");

    applyTestHooks(this, "textarea", this.textareaEl);
    applyTestHooks(this, "textarea", this.labelEl, "label");
    applyTestHooks(this, "textarea", this.messageEl, errorMessage ? "error" : "helper");

    this.fitHeight();
  }
}

export default ArkTextarea;
