import { type ArkIntent, type ArkOtpType, type ArkSize, coerceBooleanAttr } from "@tooark/core";
import { FIELD_STATE_ATTRS, noteError, syncRefs, writeLabel } from "./field-state";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

let otpSeq = 0;

/** Caixa por tamanho: altura e largura do token de controle, e o texto. */
const BOX: Record<ArkSize, string> = {
  xs: "ark:min-h-(--ark-size-xs) ark:min-w-(--ark-size-xs) ark:text-xs",
  sm: "ark:min-h-(--ark-size-sm) ark:min-w-(--ark-size-sm) ark:text-sm",
  md: "ark:min-h-(--ark-size-md) ark:min-w-(--ark-size-md) ark:text-base",
  lg: "ark:min-h-(--ark-size-lg) ark:min-w-(--ark-size-lg) ark:text-lg",
  xl: "ark:min-h-(--ark-size-xl) ark:min-w-(--ark-size-xl) ark:text-xl"
};

/** Caixa ativa (a próxima a preencher, com o foco no campo), por intent. */
const ACTIVE: Record<ArkIntent, string> = {
  primary: "ark:border-primary ark:ring-2 ark:ring-primary-ring",
  secondary: "ark:border-secondary ark:ring-2 ark:ring-secondary-ring",
  success: "ark:border-success ark:ring-2 ark:ring-success-ring",
  warning: "ark:border-warning ark:ring-2 ark:ring-warning-ring",
  danger: "ark:border-danger ark:ring-2 ark:ring-danger-ring",
  info: "ark:border-info ark:ring-2 ark:ring-info-ring",
  neutral: "ark:border-neutral ark:ring-2 ark:ring-neutral-ring"
};

/**
 * Código de uso único (confirmação de e-mail, 2FA): um só `<input>` com `autocomplete="one-time-code"`, por cima de N
 * caixas visuais (`length`, padrão 6). Colar distribui o código, o teclado do celular sugere o código do SMS e o leitor
 * de tela lê um campo só, com o rótulo de `label`. `type` (`numeric`, padrão, ou `alphanumeric`) filtra o que é
 * digitado; `name` vai ao formulário pelo próprio campo. Emite `ark-complete` com `{ value }` quando o código fica
 * completo; `input` e `change` são os nativos do campo. `rows` (padrão 1) distribui as caixas em até esse número de linhas, para
 * um código longo caber numa tela estreita: o campo continua um só, por cima de todas. `helper` e `error-message` são a
 * mensagem embaixo das caixas, como nos outros campos, e `required` o do próprio campo.
 */
export class ArkOtpInput extends HTMLElementBase {
  static readonly tagName = "ark-otp-input";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private syncingValue = false;
  private labelEl: HTMLLabelElement | null = null;
  private fieldEl: HTMLDivElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private boxesEl: HTMLDivElement | null = null;
  /** Dica ou erro embaixo das caixas; só existe com texto. */
  private messageEl: HTMLParagraphElement | null = null;
  private focused = false;
  private resetForm: HTMLFormElement | null = null;

  static get observedAttributes(): string[] {
    return [
      "value",
      "length",
      "rows",
      "type",
      "name",
      "label",
      "helper",
      "error",
      "error-message",
      "required",
      "disabled",
      "aria-label",
      ...FIELD_STATE_ATTRS,
      "size",
      "intent",
      "theme",
      "class",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.inputEl) this.render();
    this.updateAppearance();
    this.resetForm = this.inputEl?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected || !this.inputEl) return;
    if (name === "value" && this.syncingValue) return;
    this.updateAppearance();
  }

  /** Quantidade de caracteres. Padrão: 6. */
  get length(): number {
    const raw = Math.floor(Number(this.getAttribute("length")));
    return Number.isFinite(raw) && raw >= 1 ? Math.min(raw, 24) : 6;
  }

  set length(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("length");
    else this.setAttribute("length", String(value));
  }

  /** Máximo de linhas em que as caixas se distribuem (de 1 até `length`). Padrão: 1. */
  get rows(): number {
    const raw = Math.floor(Number(this.getAttribute("rows")));
    return Number.isFinite(raw) && raw >= 1 ? Math.min(raw, this.length) : 1;
  }

  set rows(value: number | string | null | undefined) {
    if (value === null || value === undefined || value === "") this.removeAttribute("rows");
    else this.setAttribute("rows", String(value));
  }

  /** O que entra: `numeric` (padrão, só dígitos) ou `alphanumeric` (letras e dígitos). */
  get type(): ArkOtpType {
    return (this.getAttribute("type") || "").toLowerCase() === "alphanumeric" ? "alphanumeric" : "numeric";
  }

  set type(value: string | null | undefined) {
    if (value) this.setAttribute("type", value);
    else this.removeAttribute("type");
  }

  /** O código digitado (filtrado e cortado no tamanho). Atribuir não emite eventos. */
  get value(): string {
    return this.clean(this.getAttribute("value") || "");
  }

  set value(next: string | null | undefined) {
    if (next === null || next === undefined || next === "") this.removeAttribute("value");
    else this.setAttribute("value", String(next));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  /** O campo recebe o foco. */
  focus(options?: FocusOptions): void {
    this.inputEl?.focus(options);
  }

  /** Se o campo está em erro, com mensagem ou sem. */
  private isInvalid(): boolean {
    return this.hasAttribute("error") || Boolean(this.getAttribute("error-message"));
  }

  private clean(text: string): string {
    const allowed = this.type === "alphanumeric" ? /[^0-9A-Za-z]/g : /\D/g;
    return text.replace(allowed, "").slice(0, this.length);
  }

  private render(): void {
    const id = `ark-otp-${++otpSeq}`;
    const label = document.createElement("label");
    label.setAttribute("data-ark-chrome", "label");
    label.htmlFor = id;
    const field = document.createElement("div");
    field.setAttribute("data-ark-chrome", "field");
    const boxes = document.createElement("div");
    boxes.setAttribute("aria-hidden", "true");
    const input = document.createElement("input");
    input.id = id;
    input.type = "text";
    input.autocomplete = "one-time-code";
    input.spellcheck = false;
    input.addEventListener("input", this.handleInput);
    input.addEventListener("focus", this.handleFocus);
    input.addEventListener("click", this.handleFocus);
    input.addEventListener("blur", this.handleBlur);
    input.addEventListener("select", this.handleCaret);
    input.addEventListener("keyup", this.handleCaret);
    field.append(boxes, input);
    this.append(label, field);
    this.labelEl = label;
    this.fieldEl = field;
    this.inputEl = input;
    this.boxesEl = boxes;
  }

  // Filtra o que entrou, grava o `value` e, quando o código fica completo, emite `ark-complete`.
  private readonly handleInput = (): void => {
    const input = this.inputEl;
    if (!input) return;
    const before = this.value;
    const next = this.clean(input.value);
    if (input.value !== next) input.value = next;
    if (next !== before) {
      this.syncingValue = true;
      if (next) this.setAttribute("value", next);
      else this.removeAttribute("value");
      this.syncingValue = false;
    }
    this.renderBoxes();
    if (next.length === this.length && next !== before) {
      this.dispatchEvent(new CustomEvent("ark-complete", { detail: { value: next }, bubbles: true, composed: true }));
    }
  };

  // No foco e no clique o cursor vai para o fim: a próxima caixa a preencher é a ativa, onde quer que a pessoa toque.
  private readonly handleFocus = (): void => {
    this.focused = true;
    const input = this.inputEl;
    if (input) input.setSelectionRange(input.value.length, input.value.length);
    this.renderBoxes();
  };

  private readonly handleBlur = (): void => {
    this.focused = false;
    this.renderBoxes();
  };

  private readonly handleCaret = (): void => this.renderBoxes();

  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented || !this.inputEl) return;
      if (this.inputEl.value === this.value) return;
      this.syncingValue = true;
      if (this.inputEl.value) this.setAttribute("value", this.inputEl.value);
      else this.removeAttribute("value");
      this.syncingValue = false;
      this.renderBoxes();
    }, 0);
  };

  private renderBoxes(): void {
    const boxes = this.boxesEl;
    const input = this.inputEl;
    if (!boxes || !input) return;
    const size = normalizeSize(this.getAttribute("size"));
    const error = this.isInvalid();
    const intent = error ? "danger" : normalizeIntent(this.getAttribute("intent"), "primary");
    const value = this.value;
    const length = this.length;
    while (boxes.children.length < length) boxes.appendChild(document.createElement("span"));
    while (boxes.children.length > length) boxes.lastElementChild?.remove();
    const active = Math.min(input.selectionStart ?? value.length, length - 1);
    Array.from(boxes.children).forEach((box, index) => {
      const char = value[index] ?? "";
      if (box.textContent !== char) box.textContent = char;
      const isActive = this.focused && index === active;
      box.className = [
        "ark:inline-flex ark:items-center ark:justify-center ark:rounded-md ark:border ark:bg-surface ark:font-semibold ark:tabular-nums ark:text-fg ark:transition-colors",
        BOX[size],
        ...(error ? ["ark:forced-colors:border-2"] : []),
        // Com a de `border-strong` ao lado, a borda de `danger` vence: ela vem depois no CSS.
        ...(error && !isActive ? ["ark:border-danger"] : []),
        // Quem tem o foco é o campo invisível por cima: nas cores forçadas o contorno vai na caixa, como o anel.
        isActive
          ? `${ACTIVE[intent]} ark:forced-colors:outline-2 ark:forced-colors:outline-offset-2 ark:forced-colors:outline-[color:Highlight]`
          : "ark:border-border-strong"
      ].join(" ");
    });
  }

  // Dica, ou o erro no lugar dela, embaixo das caixas. O host tem a largura delas: o texto quebra nessa largura em vez
  // de a aumentar, senão um erro que aparece empurraria o que está ao lado.
  private syncMessage(): void {
    const { inputEl } = this;
    if (!inputEl) return;
    const errorMessage = this.getAttribute("error-message") || "";
    const text = errorMessage || this.getAttribute("helper");
    if (!text) {
      this.messageEl?.remove();
      this.messageEl = null;
    } else {
      if (!this.messageEl) {
        const message = document.createElement("p");
        message.setAttribute("data-ark-chrome", "message");
        message.id = `${inputEl.id}-message`;
        this.append(message);
        this.messageEl = message;
      }
      this.messageEl.textContent = text;
      this.messageEl.className = [
        "ark:w-0 ark:min-w-full ark:text-xs ark:break-words",
        errorMessage ? "ark:text-danger-soft-fg" : "ark:text-fg-muted"
      ].join(" ");
      applyTestHooks(this, "otp-input", this.messageEl, errorMessage ? "error" : "helper");
    }
    syncRefs(this, inputEl, this.messageEl ? [this.messageEl.id] : []);
    reflectAttr(inputEl, "aria-invalid", this.isInvalid() ? "true" : null);
    noteError(this, errorMessage);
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
    const { labelEl, fieldEl, inputEl, boxesEl } = this;
    if (!labelEl || !fieldEl || !inputEl || !boxesEl) return;
    const value = this.value;
    const length = this.length;
    const numeric = this.type === "numeric";
    const disabled = this.disabled;

    if (inputEl.value !== value) inputEl.value = value;
    // Sem maxlength: o corte é feito depois do filtro, então "123-456" colado vira "123456" e não "12345".
    inputEl.inputMode = numeric ? "numeric" : "text";
    inputEl.pattern = numeric ? `\\d{${length}}` : `[0-9A-Za-z]{${length}}`;
    inputEl.disabled = disabled;
    inputEl.required = this.hasAttribute("required");
    const name = this.getAttribute("name");
    if (name) inputEl.name = name;
    else inputEl.removeAttribute("name");
    const ariaLabel = this.getAttribute("aria-label");
    if (ariaLabel) inputEl.setAttribute("aria-label", ariaLabel);
    else inputEl.removeAttribute("aria-label");

    const label = this.getAttribute("label") || "";
    writeLabel(this, "otp-input", labelEl, label);
    labelEl.className = label ? "ark:text-sm ark:font-medium ark:text-fg" : "ark:hidden";

    this.applyOwnClasses([
      "ark:inline-flex",
      "ark:flex-col",
      "ark:gap-1.5",
      ...(disabled ? ["ark:opacity-50", "ark:pointer-events-none"] : [])
    ]);
    fieldEl.className = "ark:relative ark:inline-flex";
    // Uma linha: a faixa de sempre. Com `rows`, uma grade de linhas iguais (a última pode ficar mais curta); o número
    // de colunas é do código, então vai inline.
    const rows = this.rows;
    boxesEl.className = rows > 1 ? "ark:inline-grid ark:gap-2" : "ark:inline-flex ark:gap-2";
    const columns = rows > 1 ? `repeat(${Math.ceil(length / rows)}, max-content)` : "";
    if (boxesEl.style.gridTemplateColumns !== columns) boxesEl.style.gridTemplateColumns = columns;
    // O campo cobre as caixas, invisível: recebe clique, foco, colagem e o código do SMS; o texto de 1rem evita o zoom do iOS.
    inputEl.className =
      "ark:absolute ark:inset-0 ark:h-full ark:w-full ark:cursor-text ark:opacity-0 ark:text-base ark:outline-none";
    this.renderBoxes();
    this.syncMessage();

    applyTestHooks(this, "otp-input", this);
    applyTestHooks(this, "otp-input", labelEl, "label");
    applyTestHooks(this, "otp-input", inputEl, "input");
    applyTestHooks(this, "otp-input", boxesEl, "boxes");
  }
}

export default ArkOtpInput;
