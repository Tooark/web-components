import {
  type ArkIntent,
  type ArkLocale,
  type ArkSize,
  type ArkSliderMark,
  coerceBooleanAttr,
  getArkLocale,
  resolveIntlLocale,
  resolveLocale
} from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { intlFormat } from "./intl-format";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { noteAttributeWrite, notePropertyWrite, trackInitialState, writtenSince } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

let sliderSeq = 0;

type ArkSliderSizing = { track: string; thumb: string; text: string };

const SIZING: Record<ArkSize, ArkSliderSizing> = {
  xs: { track: "ark:h-1", thumb: "ark:size-3", text: "ark:text-xs" },
  sm: { track: "ark:h-1", thumb: "ark:size-3.5", text: "ark:text-xs" },
  md: { track: "ark:h-1.5", thumb: "ark:size-4", text: "ark:text-sm" },
  lg: { track: "ark:h-2", thumb: "ark:size-5", text: "ark:text-sm" },
  xl: { track: "ark:h-2.5", thumb: "ark:size-6", text: "ark:text-base" }
};

/** Preenchimento e alça por intent. */
const PALETTE: Record<ArkIntent, { fill: string; thumb: string }> = {
  primary: { fill: "ark:bg-primary", thumb: "ark:border-primary ark:focus-visible:ring-primary-ring" },
  secondary: { fill: "ark:bg-secondary", thumb: "ark:border-secondary ark:focus-visible:ring-secondary-ring" },
  success: { fill: "ark:bg-success", thumb: "ark:border-success ark:focus-visible:ring-success-ring" },
  warning: { fill: "ark:bg-warning", thumb: "ark:border-warning ark:focus-visible:ring-warning-ring" },
  danger: { fill: "ark:bg-danger", thumb: "ark:border-danger ark:focus-visible:ring-danger-ring" },
  info: { fill: "ark:bg-info", thumb: "ark:border-info ark:focus-visible:ring-info-ring" },
  neutral: { fill: "ark:bg-neutral", thumb: "ark:border-neutral ark:focus-visible:ring-neutral-ring" }
};

/** Quanto o dedo anda para o lado até o gesto ser de ajuste. Antes disso ele ainda pode ser de rolar a página. */
const TOUCH_SLOP_PX = 6;

/** O gesto do ponteiro em andamento na faixa. */
type SliderDrag = {
  /** Índice da alça. */
  index: number;
  /** Valores do começo, para emitir `change` só quando mudaram. */
  from: number[];
  /** Distância do ponteiro ao centro da alça, quando foi ela que ele pegou; null na faixa. */
  grip: number | null;
  /** Onde o dedo encostou, enquanto o gesto não se decide entre ajustar e rolar a página. */
  touch: { x: number; y: number } | null;
};

/**
 * Controle deslizante (padrão "slider" da WAI-ARIA): o componente desenha o rótulo (`label`), o valor (`show-value`) e
 * uma faixa com uma alça `role="slider"` (ou duas, com `range`) que respondem a setas, PageUp/PageDown, Home/End e ao
 * arraste; inputs ocultos levam `name` ao formulário. `min`, `max` e `step` (padrão 0, 100 e 1); `value` é o número (ou
 * "baixo,alto" com `range`); `marks` (JSON de números ou `{ value, label }`) desenha marcas embaixo. Emite `input`
 * durante o movimento e `change` ao soltar, com `{ value }` ou `{ values }`. `format` (propriedade JS) escreve o valor.
 * Com o dedo o valor muda depois de um movimento para o lado, ou ao soltar: a página rola também a partir da faixa.
 */
export class ArkSlider extends HTMLElementBase {
  static readonly tagName = "ark-slider";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkSlider & string)[] = ["showValue"];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private syncingValue = false;
  private labelEl: HTMLDivElement | null = null;
  private labelTextEl: HTMLSpanElement | null = null;
  private outputEl: HTMLSpanElement | null = null;
  private trackEl: HTMLDivElement | null = null;
  private fillEl: HTMLDivElement | null = null;
  private thumbEls: HTMLDivElement[] = [];
  private inputEls: HTMLInputElement[] = [];
  private marksEl: HTMLDivElement | null = null;
  private drag: SliderDrag | null = null;
  private formatter: ((value: number) => string) | null = null;
  /** `value` do HTML ao conectar, devolvido por um `reset` do formulário sem um `defaultValue` dado. */
  private firstValue: string | null = null;
  /** O `defaultValue` dado pelo app (`undefined` = não dado). */
  private explicitDefaultValue: string | undefined;
  /** Desabilitado por um `<fieldset disabled>` em volta (fora do primeiro `<legend>`); o host é form-associated. */
  private formDisabled = false;
  /** Há um `updateAppearance` em andamento, e outro foi pedido no meio dele. */
  private updating = false;
  private updateAgain = false;

  static readonly formAssociated = true;
  private resetForm: HTMLFormElement | null = null;

  static get observedAttributes(): string[] {
    return [
      "value",
      "min",
      "max",
      "step",
      "range",
      "marks",
      "show-value",
      "label",
      "name",
      "disabled",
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

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.trackEl) this.render();
    // Um <label> do slider (em volta ou com `for`) dispara o clique no próprio host: a primeira alça recebe o foco, como
    // o input de faixa nativo.
    this.addEventListener("click", this.handleHostClick);
    if (this.firstValue === null) this.firstValue = this.getAttribute("value");
    this.updateAppearance();
    trackInitialState(this, () => {
      this.firstValue = this.getAttribute("value");
    });
    this.resetForm = this.inputEls[0]?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    noteAttributeWrite(this, name);
    if (!this.isConnected || !this.trackEl) return;
    if (name === "value" && this.syncingValue) return;
    this.updateAppearance();
  }

  // --- Propriedades ---

  /** Mínimo. Padrão: 0. */
  get min(): number {
    const raw = Number(this.getAttribute("min") || "0");
    return Number.isFinite(raw) ? raw : 0;
  }

  set min(value: number | string | null | undefined) {
    this.writeNumberAttr("min", value);
  }

  /** Máximo. Padrão: 100. */
  get max(): number {
    const raw = Number(this.getAttribute("max") || "100");
    return Math.max(Number.isFinite(raw) ? raw : 100, this.min);
  }

  set max(value: number | string | null | undefined) {
    this.writeNumberAttr("max", value);
  }

  /** Passo. Padrão: 1. */
  get step(): number {
    const raw = Number(this.getAttribute("step"));
    return Number.isFinite(raw) && raw > 0 ? raw : 1;
  }

  set step(value: number | string | null | undefined) {
    this.writeNumberAttr("step", value);
  }

  /** Duas alças (um intervalo); `value` fica "baixo,alto". */
  get range(): boolean {
    return this.hasAttribute("range");
  }

  set range(value: boolean | string | null | undefined) {
    this.toggleAttribute("range", coerceBooleanAttr(value));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  // Cobre o atributo e o <fieldset disabled>, que chega pelo formDisabledCallback (o host é form-associated: o
  // navegador já trata o primeiro <legend> e um fieldset de fora). Não lê o :disabled dos inputs ocultos: o próprio
  // componente grava `disabled` neles, e a leitura o prenderia desligado depois de o fieldset voltar.
  private isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  /** O `<fieldset disabled>` em volta ligou ou desligou: as alças saem (ou voltam) da ordem de Tab. */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    if (this.isConnected && this.trackEl) this.updateAppearance();
  }

  /**
   * Valor que um `reset` do formulário devolve: o dado pelo app, senão o `value` do primeiro connect (`null` = sem
   * `value`). `null` ou `undefined` voltam ao do primeiro connect.
   */
  get defaultValue(): string | null {
    return this.explicitDefaultValue ?? this.firstValue;
  }

  set defaultValue(value: string | null | undefined) {
    this.explicitDefaultValue = value === null || value === undefined ? undefined : String(value);
  }

  get showValue(): boolean {
    return this.hasAttribute("show-value");
  }

  set showValue(value: boolean | string | null | undefined) {
    this.toggleAttribute("show-value", coerceBooleanAttr(value));
  }

  /** O valor: o número da alça, ou "baixo,alto" com `range`. Atribuir não emite eventos. */
  get value(): string {
    return this.values.join(",");
  }

  set value(next: number | string | null | undefined) {
    notePropertyWrite(this, "value");
    if (next === null || next === undefined || next === "") this.removeAttribute("value");
    else this.setAttribute("value", String(next));
  }

  /** Os valores das alças, em ordem (um só sem `range`), já limitados e no passo. O que falta em `value` é a ponta. */
  get values(): number[] {
    const raw = (this.getAttribute("value") || "").split(",").map((part) => Number(part.trim() || Number.NaN));
    const count = this.range ? 2 : 1;
    const min = this.min;
    const max = this.max;
    const fallback = this.range ? [min, max] : [min];
    const list = Array.from({ length: count }, (_, index) =>
      this.snap(Number.isFinite(raw[index]) ? raw[index] : fallback[index])
    );
    if (count === 2 && list[0] > list[1]) list.reverse();
    return list.map((value) => Math.min(max, Math.max(min, value)));
  }

  set values(next: number[] | string | null | undefined) {
    notePropertyWrite(this, "value");
    if (next === null || next === undefined) this.removeAttribute("value");
    else this.setAttribute("value", Array.isArray(next) ? next.join(",") : String(next));
  }

  /** Marcas embaixo da faixa (JSON de números ou `{ value, label }`). */
  get marks(): ArkSliderMark[] {
    try {
      const parsed = JSON.parse(this.getAttribute("marks") || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((mark) => (typeof mark === "number" ? { value: mark } : mark))
        .filter((mark): mark is ArkSliderMark => typeof mark?.value === "number");
    } catch {
      return [];
    }
  }

  set marks(next: ArkSliderMark[] | Array<number | ArkSliderMark> | string | null | undefined) {
    if (next === null || next === undefined) this.removeAttribute("marks");
    else this.setAttribute("marks", typeof next === "string" ? next : JSON.stringify(next));
  }

  /** Escreve o valor mostrado e lido (`aria-valuetext`); sem ele, o número no idioma. */
  get format(): ((value: number) => string) | null {
    return this.formatter;
  }

  set format(next: ((value: number) => string) | null | undefined) {
    this.formatter = typeof next === "function" ? next : null;
    if (this.isConnected) this.updateAppearance();
  }

  private readonly handleHostClick = (event: MouseEvent): void => {
    // Dentro de um <label> que rotula o próprio slider, o Firefox repete no host o clique feito nele (a ativação do
    // rótulo de um elemento form-associated, medida nos três motores; Chromium e WebKit não repetem). Um clique
    // cancelado não ativa o rótulo, e a primeira alça roubaria o foco da que foi clicada. O clique no texto do rótulo continua
    // chegando ao host, uma vez.
    if (this.closest("label")?.control === this) event.preventDefault();
    if (event.target === this && !this.isDisabled()) this.focus();
  };

  /** A primeira alça recebe o foco. */
  focus(options?: FocusOptions): void {
    this.thumbEls[0]?.focus(options);
  }

  // --- Interno ---

  private writeNumberAttr(name: string, value: number | string | null | undefined): void {
    if (value === null || value === undefined || value === "") this.removeAttribute(name);
    else this.setAttribute(name, String(value));
  }

  private snap(value: number): number {
    const step = this.step;
    const min = this.min;
    const snapped = min + Math.round((value - min) / step) * step;
    // Casas do passo e do mínimo, de onde a escala parte, para 0.1 + 0.2 não virar 0.30000000000000004.
    const decimals = Math.max(...[step, min].map((part) => (String(part).split(".")[1] || "").length));
    return Number(snapped.toFixed(decimals));
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private formatValue(value: number): string {
    if (this.formatter) return this.formatter(value);
    // Número no idioma do componente (o `lang` dele, senão o de setArkLocale); `custom` usa o do navegador.
    const lang = this.getAttribute("lang") || getArkLocale().lang;
    return intlFormat(Intl.NumberFormat, lang === "custom" ? undefined : resolveIntlLocale(lang)).format(value);
  }

  private percent(value: number): number {
    const span = this.max - this.min;
    return span > 0 ? ((value - this.min) / span) * 100 : 0;
  }

  // Grava os valores por uma ação da pessoa: `input` sempre que mudam, `change` quando a ação termina.
  private commit(values: number[], kind: "input" | "change"): void {
    const before = this.value;
    const next = values.join(",");
    if (next !== before) {
      this.syncingValue = true;
      this.value = next;
      this.syncingValue = false;
      this.updateAppearance();
    }
    if (kind === "input" && next === before) return;
    const detail = this.range ? { values: this.values } : { value: this.values[0] };
    this.dispatchEvent(new CustomEvent(kind, { detail, bubbles: true, composed: true }));
  }

  private render(): void {
    const id = `ark-slider-${++sliderSeq}`;
    const label = document.createElement("div");
    label.setAttribute("data-ark-chrome", "label");
    const labelText = document.createElement("span");
    labelText.id = `${id}-label`;
    const output = document.createElement("span");
    output.setAttribute("aria-hidden", "true");
    label.append(labelText, output);

    const track = document.createElement("div");
    track.setAttribute("data-ark-chrome", "track");
    track.addEventListener("pointerdown", this.handlePointerDown);
    track.addEventListener("pointermove", this.handlePointerMove);
    track.addEventListener("pointerup", this.handlePointerUp);
    track.addEventListener("pointercancel", this.handlePointerUp);
    const fill = document.createElement("div");
    fill.setAttribute("aria-hidden", "true");
    track.appendChild(fill);

    this.append(label, track);
    this.labelEl = label;
    this.labelTextEl = labelText;
    this.outputEl = output;
    this.trackEl = track;
    this.fillEl = fill;
  }

  // Alças e inputs ocultos na quantidade certa (uma ou duas).
  private ensureThumbs(count: number): void {
    const track = this.trackEl;
    if (!track) return;
    while (this.thumbEls.length < count) {
      const thumb = document.createElement("div");
      thumb.setAttribute("role", "slider");
      thumb.tabIndex = 0;
      thumb.addEventListener("keydown", this.handleKeydown);
      track.appendChild(thumb);
      this.thumbEls.push(thumb);
      const input = document.createElement("input");
      input.type = "hidden";
      input.setAttribute("data-ark-chrome", "input");
      this.appendChild(input);
      this.inputEls.push(input);
    }
    while (this.thumbEls.length > count) {
      this.thumbEls.pop()?.remove();
      this.inputEls.pop()?.remove();
    }
  }

  private syncMarks(): void {
    const marks = this.marks;
    if (marks.length === 0) {
      this.marksEl?.remove();
      this.marksEl = null;
      return;
    }
    if (!this.marksEl) {
      const box = document.createElement("div");
      box.setAttribute("data-ark-chrome", "marks");
      box.setAttribute("aria-hidden", "true");
      box.className = "ark:relative ark:h-5 ark:text-xs ark:text-fg-muted";
      this.appendChild(box);
      this.marksEl = box;
    }
    // O texto entra na comparação: ele muda também com `format` e com o idioma, que podem chegar depois das marcas.
    const ticks = marks.map((mark) => ({
      at: this.percent(Math.min(this.max, Math.max(this.min, mark.value))),
      text: mark.label ?? this.formatValue(mark.value)
    }));
    const signature = JSON.stringify(ticks);
    if (this.marksEl.getAttribute("data-ark-signature") === signature) return;
    this.marksEl.setAttribute("data-ark-signature", signature);
    this.marksEl.replaceChildren(
      ...ticks.map(({ at, text }) => {
        const tick = document.createElement("span");
        // Centrada no ponto. Nas pontas o texto passa no máximo 0.5rem da faixa, para não sair da tela.
        tick.className = [
          "ark:absolute ark:top-0 ark:whitespace-nowrap",
          at === 0
            ? "ark:translate-x-[max(-50%,-0.5rem)]"
            : at === 100
              ? "ark:translate-x-[min(-50%,-100%+0.5rem)]"
              : "ark:-translate-x-1/2"
        ].join(" ");
        tick.style.left = `${at}%`;
        tick.textContent = text;
        return tick;
      })
    );
  }

  // --- Interação ---

  private valueAt(clientX: number): number {
    const rect = this.trackEl?.getBoundingClientRect();
    if (!rect || rect.width === 0) return this.min;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return this.snap(this.min + ratio * (this.max - this.min));
  }

  // Com duas alças, cada uma não passa da outra.
  private withValue(index: number, value: number): number[] {
    const values = this.values;
    let next = Math.min(this.max, Math.max(this.min, value));
    if (values.length === 2) {
      next = index === 0 ? Math.min(next, values[1]) : Math.max(next, values[0]);
    }
    values[index] = next;
    return values;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (this.isDisabled() || event.button !== 0 || !this.trackEl) return;
    const value = this.valueAt(event.clientX);
    const from = this.values;
    // A alça mais perto do ponto (no empate, a que ainda pode ir para lá).
    let index = 0;
    if (from.length === 2) {
      const toLow = Math.abs(value - from[0]);
      const toHigh = Math.abs(value - from[1]);
      index = toHigh < toLow || (toHigh === toLow && value > from[1]) ? 1 : 0;
    }
    event.preventDefault();
    const { left, width } = this.trackEl.getBoundingClientRect();
    const onThumb = this.thumbEls.some((thumb) => thumb === event.target);
    const touch = event.pointerType === "touch" || event.pointerType === "pen";
    const drag: SliderDrag = {
      index,
      from,
      grip: onThumb ? event.clientX - left - (this.percent(from[index]) / 100) * width : null,
      touch: touch ? { x: event.clientX, y: event.clientY } : null
    };
    this.drag = drag;
    try {
      this.trackEl.setPointerCapture(event.pointerId);
    } catch {
      // Sem captura o arraste segue enquanto o ponteiro está na faixa.
    }
    if (!touch) this.grab(drag, event.clientX);
  };

  // O gesto é de ajuste: a alça recebe o foco e, apertada a faixa, vai até o ponto. Quem pega a própria alça não a move.
  private grab(drag: SliderDrag, clientX: number): void {
    drag.touch = null;
    this.thumbEls[drag.index]?.focus({ preventScroll: true });
    if (drag.grip === null) this.commit(this.withValue(drag.index, this.valueAt(clientX)), "input");
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;
    if (drag.touch) {
      const aside = Math.abs(event.clientX - drag.touch.x);
      if (aside < TOUCH_SLOP_PX || aside <= Math.abs(event.clientY - drag.touch.y)) return;
      this.grab(drag, event.clientX);
    }
    this.commit(this.withValue(drag.index, this.valueAt(event.clientX - (drag.grip ?? 0))), "input");
  };

  // Um toque sem arrasto vale ao soltar. No `pointercancel` de um gesto sem decisão o navegador ficou com ele para rolar
  // a página, e nada muda.
  private readonly handlePointerUp = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    if (drag.touch && event.type === "pointerup") this.grab(drag, drag.touch.x);
    if (drag.from.join(",") !== this.value) this.commit(this.values, "change");
  };

  // Setas mudam um passo, PageUp/PageDown dez, Home/End vão às pontas (ou até a outra alça).
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.isDisabled()) return;
    const index = this.thumbEls.indexOf(event.currentTarget as HTMLDivElement);
    if (index < 0) return;
    const step = this.step;
    const current = this.values[index];
    const moves: Record<string, number> = {
      ArrowRight: current + step,
      ArrowUp: current + step,
      ArrowLeft: current - step,
      ArrowDown: current - step,
      PageUp: current + step * 10,
      PageDown: current - step * 10,
      Home: this.min,
      End: this.max
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = this.withValue(index, moves[event.key]);
    if (next.join(",") === this.value) return;
    this.commit(next, "input");
    this.commit(next, "change");
  };

  private readonly handleFormReset = (event: Event): void => {
    // Depois do reset (o navegador mexe nos inputs depois do evento); um reset cancelado não muda nada, e o valor que o app
    // gravou depois dele fica.
    setTimeout(() => {
      if (event.defaultPrevented || writtenSince(event, this, "value")) return;
      const target = this.defaultValue;
      if (target === null) this.removeAttribute("value");
      else this.setAttribute("value", target);
    }, 0);
  };

  // --- Aparência ---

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

  // Escrever a classe do host pode rodar ali mesmo um callback que estava na fila: no Chromium e no Firefox, o
  // `formDisabledCallback` de um slider criado já dentro de um <fieldset disabled>. O desenho que ele pede espera este
  // acabar; senão este terminaria por cima, com o estado antigo.
  private updateAppearance(): void {
    if (this.updating) {
      this.updateAgain = true;
      return;
    }
    this.updating = true;
    try {
      this.paint();
    } finally {
      this.updating = false;
    }
    if (!this.updateAgain) return;
    this.updateAgain = false;
    this.updateAppearance();
  }

  private paint(): void {
    const { labelEl, labelTextEl, outputEl, trackEl, fillEl } = this;
    if (!labelEl || !labelTextEl || !outputEl || !trackEl || !fillEl) return;

    const sizing = SIZING[normalizeSize(this.getAttribute("size"))];
    const palette = PALETTE[normalizeIntent(this.getAttribute("intent"), "primary")];
    const values = this.values;
    const locale = this.getLocale();
    const disabled = this.isDisabled();
    this.ensureThumbs(values.length);

    this.applyOwnClasses([
      "ark:flex",
      "ark:w-full",
      "ark:flex-col",
      "ark:gap-2",
      "ark:select-none",
      // Dentro de um <fieldset disabled> os inputs ocultos ficam :disabled e o host esmaece por CSS, sem redesenhar.
      "ark:has-disabled:opacity-50",
      ...(disabled ? ["ark:opacity-50"] : [])
    ]);

    // Rótulo e valor na linha de cima; sem os dois, a linha some.
    const label = this.getAttribute("label") || "";
    labelTextEl.textContent = label;
    labelTextEl.className = "ark:font-medium ark:text-fg";
    const shown = values.map((value) => this.formatValue(value)).join(" – ");
    outputEl.textContent = this.showValue ? shown : "";
    outputEl.className = "ark:tabular-nums ark:text-fg-muted";
    // Sem rótulo e sem valor a linha some (por classe: um `hidden` perderia para o display da utilitária).
    labelEl.className =
      !label && !this.showValue
        ? "ark:hidden"
        : `ark:flex ark:items-baseline ark:justify-between ark:gap-2 ${sizing.text}`;

    this.syncMarks();
    // A área de clique vai a 12 px do centro da faixa, que tem de 4 a 10 px de altura, sem mudar o desenho. Do lado sem
    // rótulo ou sem marcas ela para na borda do host (a margem da faixa), para não cobrir o vizinho nem criar rolagem.
    trackEl.className = [
      "ark:relative ark:my-2 ark:w-full ark:touch-pan-y ark:rounded-full ark:bg-muted ark:before:absolute ark:before:inset-x-0 ark:before:content-['']",
      // Nas cores forçadas o fundo da faixa some: um fio a contorna, e a parte cheia fica na cor de destaque.
      "ark:forced-colors:outline",
      label || this.showValue ? "ark:before:top-[calc(50%-0.75rem)]" : "ark:before:top-[max(50%-0.75rem,-0.5rem)]",
      this.marksEl ? "ark:before:bottom-[calc(50%-0.75rem)]" : "ark:before:bottom-[max(50%-0.75rem,-0.5rem)]",
      sizing.track,
      disabled ? "ark:cursor-not-allowed" : "ark:cursor-pointer"
    ].join(" ");
    const start = values.length === 2 ? this.percent(values[0]) : 0;
    const end = this.percent(values[values.length - 1]);
    fillEl.className = `ark:absolute ark:inset-y-0 ark:rounded-full ark:forced-colors:bg-[Highlight] ${palette.fill}`;
    fillEl.style.left = `${start}%`;
    fillEl.style.width = `${Math.max(0, end - start)}%`;

    const ariaLabel = this.getAttribute("aria-label");
    const name = this.getAttribute("name");
    this.thumbEls.forEach((thumb, index) => {
      const value = values[index];
      const low = values.length === 2 && index === 1 ? values[0] : this.min;
      const high = values.length === 2 && index === 0 ? values[1] : this.max;
      thumb.className = [
        "ark:absolute ark:top-1/2 ark:-translate-x-1/2 ark:-translate-y-1/2 ark:rounded-full ark:border-2 ark:bg-surface ark:shadow ark:outline-none ark:transition-shadow ark:focus-visible:ring-4",
        sizing.thumb,
        palette.thumb
      ].join(" ");
      thumb.style.left = `${this.percent(value)}%`;
      const set = (attr: string, next: string | null): void => {
        if (next === null) thumb.removeAttribute(attr);
        else if (thumb.getAttribute(attr) !== next) thumb.setAttribute(attr, next);
      };
      set("aria-valuemin", String(low));
      set("aria-valuemax", String(high));
      set("aria-valuenow", String(value));
      set("aria-valuetext", this.formatValue(value));
      set("aria-disabled", disabled ? "true" : null);
      if (thumb.tabIndex !== (disabled ? -1 : 0)) thumb.tabIndex = disabled ? -1 : 0;
      // Nome: o rótulo visível (aria-labelledby), ou o aria-label do host; com duas alças, "mínimo" e "máximo".
      if (values.length === 2) {
        const base = label || ariaLabel || "";
        // Uma função: num texto, o `replace` daria sentido próprio a um `$&` ou `$$` do rótulo.
        set(
          "aria-label",
          (index === 0 ? locale.rangeMinimum : locale.rangeMaximum).replace("{label}", () => base)
        );
        set("aria-labelledby", null);
      } else if (label) {
        set("aria-labelledby", labelTextEl.id);
        set("aria-label", null);
      } else {
        set("aria-label", ariaLabel);
        set("aria-labelledby", null);
      }
      applyTestHooks(this, "slider", thumb, values.length === 2 ? (index === 0 ? "thumb-min" : "thumb-max") : "thumb");
      const input = this.inputEls[index];
      if (input) {
        if (input.value !== String(value)) input.value = String(value);
        if (name) input.name = name;
        else input.removeAttribute("name");
        input.disabled = disabled;
      }
    });

    applyTestHooks(this, "slider", this);
    applyTestHooks(this, "slider", labelEl, "label");
    applyTestHooks(this, "slider", trackEl, "track");
    applyTestHooks(this, "slider", fillEl, "fill");
    if (this.marksEl) applyTestHooks(this, "slider", this.marksEl, "marks");
  }
}

export default ArkSlider;
