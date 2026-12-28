import type { ArkDatepickerMode } from "@tooark/core";
import { type ArkLocale, closePopover, getArkLocale, openPopover, positionAnchored, resolveLocale } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkCalendar } from "./ark-calendar";
import { ArkClock } from "./ark-clock";
import { ArkInput } from "./ark-input";
import { HTMLElementBase } from "./html-element-base";
import { isComposingKey } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Atributos repassados aos componentes internos. */
const CALENDAR_ATTRS = [
  "lang",
  "locale-json",
  "theme",
  "intent",
  "accent-color",
  "min",
  "max",
  "events",
  "event-display"
];
const CLOCK_ATTRS = ["lang", "locale-json", "theme", "intent", "seconds", "step-minutes", "hours-format"];
/**
 * Atributos do campo, repassados ao ark-input interno no modo `input` (o `name` fica no input oculto). Sem `intent`:
 * ele já vai aos painéis, e no campo mudaria a cor do foco de quem já usa.
 */
const FIELD_ATTRS = [
  "label",
  "helper",
  "error",
  "error-message",
  "required",
  "readonly",
  "size",
  "rounded",
  "autocomplete",
  "aria-label"
];

const CALENDAR_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
const CLOCK_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;

let arkDatepickerSeq = 0;

/**
 * Seletor de data/hora que compõe ark-input + ark-calendar + ark-clock.
 *
 * - `mode`: "datetime" (padrão, data + hora), "date" (só calendário) ou "time"
 *   (só relógio). O valor é ISO por modo: "YYYY-MM-DDTHH:mm:ss", "YYYY-MM-DD"
 *   ou "HH:mm:ss".
 * - Sem o atributo `input`, renderiza o(s) painel(is) inline.
 * - Com `input`, renderiza um ark-input com botão no sufixo e popup com o
 *   painel; suporta digitação com parse (`format` com tokens YYYY MM DD HH mm ss,
 *   sensível a maiúsculas), Esc/clique fora e formulário via input hidden. O
 *   popup é um `popover="manual"` próprio (top layer: nenhum `overflow` do
 *   app o corta, sem z-index), ancorado no campo por `positionAnchored` de
 *   core (abre abaixo, vira para cima sem espaço) e animado com `scale` a
 *   partir da origem. Os atributos de campo (`label`, `helper`, `error`,
 *   `error-message`, `required`, `readonly`, `size`, `rounded`,
 *   `autocomplete`, `aria-label`) vão ao ark-input; `full-width` estica o
 *   campo à largura do contêiner.
 */
export class ArkDatepicker extends HTMLElementBase {
  static readonly tagName = "ark-datepicker";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkInput, ArkCalendar, ArkClock];

  private calendarEl: ArkCalendar | null = null;
  private clockEl: ArkClock | null = null;
  private inputComp: ArkInput | null = null;
  /** Caixa do campo e do popup no modo input. */
  private wrapperEl: HTMLDivElement | null = null;
  private toggleEl: HTMLButtonElement | null = null;
  private popupEl: HTMLDivElement | null = null;
  private readonly popupId = `ark-datepicker-${++arkDatepickerSeq}-popup`;
  /** Calendário e/ou relógio: inline no host ou dentro do popup. */
  private panelEl: HTMLDivElement | null = null;
  /** Para de reposicionar o popup em scroll/resize; só existe enquanto aberto. */
  private disposePosition: (() => void) | null = null;
  private hiddenInputEl: HTMLInputElement | null = null;
  private popupOpen = false;
  /** Último texto que o componente escreveu no campo: só um diferente dele troca o que está sendo digitado. */
  private writtenText = "";
  private syncingValue = false;
  private syncingChild = false;
  /** `value` do HTML ao conectar pela primeira vez (`undefined` antes disso): a que um `reset` do formulário volta. */
  private defaultValue: string | null | undefined;
  private resetForm: HTMLFormElement | null = null;

  private dateISO: string | null = null;
  private timeISO: string | null = null;

  static get observedAttributes(): string[] {
    return [
      "mode",
      "input",
      "value",
      "placeholder",
      "name",
      "format",
      "seconds",
      "disabled",
      "testid",
      ...CALENDAR_ATTRS.filter((a) => a !== "events" && a !== "event-display"),
      "events",
      "event-display",
      "step-minutes",
      "hours-format",
      "full-width",
      ...FIELD_ATTRS
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.hasRendered()) {
      this.syncFromValue();
      this.render();
    }
    if (this.defaultValue === undefined) this.defaultValue = this.getAttribute("value");
    this.syncField();
    this.resetForm = this.hiddenInputEl?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
  }

  // O formulário limpa o campo de texto (um ark-input sem `value` próprio) e o input oculto sem avisar; o valor volta
  // ao do HTML (o do primeiro connect), sem `ark-change`, e painéis e texto seguem. Um reset cancelado não muda nada.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented || this.defaultValue === undefined) return;
      if (this.getAttribute("value") === this.defaultValue) {
        this.syncField();
      } else {
        this.value = this.defaultValue;
      }
      this.updateInputDisplay();
    }, 0);
  };

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (!this.hasRendered()) return;

    if (name === "mode" || name === "input") {
      // Troca de modo: reconstrói a estrutura inteira.
      this.teardown();
      this.syncFromValue();
      this.render();
      this.syncField();
      return;
    }

    if (name === "value") {
      if (this.syncingValue) return;
      this.syncFromValue();
      this.pushValueToChildren();
      this.syncField();
      return;
    }

    if (name === "testid") {
      this.applyHooks();
      return;
    }

    if (CALENDAR_ATTRS.includes(name) && this.calendarEl) {
      this.forwardAttr(this.calendarEl, name);
    }
    if (CLOCK_ATTRS.includes(name) && this.clockEl) {
      this.forwardAttr(this.clockEl, name);
    }
    this.syncField();
  }

  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  private hasRendered(): boolean {
    return this.calendarEl !== null || this.clockEl !== null;
  }

  private getMode(): ArkDatepickerMode {
    const mode = (this.getAttribute("mode") || "datetime").toLowerCase();
    return mode === "date" || mode === "time" ? mode : "datetime";
  }

  private isInputMode(): boolean {
    return this.hasAttribute("input");
  }

  private hasDatePanel(): boolean {
    return this.getMode() !== "time";
  }

  private hasTimePanel(): boolean {
    return this.getMode() !== "date";
  }

  private getLocale(): ArkLocale {
    const lang = this.getAttribute("lang");
    const customJson = this.getAttribute("locale-json") || undefined;
    return resolveLocale(lang, customJson);
  }

  // --- Valor: parse/compose por modo ---

  private normalizeTime(time: string | null | undefined): string | null {
    if (!time) return null;
    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    const s = Number(match[3] || "0");
    if (h > 23 || m > 59 || s > 59) return null;
    const pad = (n: number): string => String(n).padStart(2, "0");
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
  }

  private syncFromValue(): void {
    const value = (this.getAttribute("value") || "").trim();
    const mode = this.getMode();
    this.dateISO = null;
    this.timeISO = null;
    if (!value) return;

    if (mode === "time") {
      this.timeISO = this.normalizeTime(value);
      return;
    }

    const match = /^(\d{4}-\d{2}-\d{2})(?:[T ](.+))?$/.exec(value);
    if (!match) return;
    this.dateISO = match[1];
    if (mode === "datetime") {
      this.timeISO = this.normalizeTime(match[2]) || null;
    }
  }

  private composeValue(): string {
    const mode = this.getMode();
    if (mode === "date") return this.dateISO || "";
    if (mode === "time") return this.timeISO || "";
    if (!this.dateISO) return "";
    return `${this.dateISO}T${this.timeISO || "00:00:00"}`;
  }

  private toDate(): Date | null {
    const mode = this.getMode();
    const pad = this.dateISO ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.dateISO) : null;
    const time = this.timeISO ? /^(\d{2}):(\d{2}):(\d{2})$/.exec(this.timeISO) : null;

    if (mode === "time") {
      if (!time) return null;
      const now = new Date();
      return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        Number(time[1]),
        Number(time[2]),
        Number(time[3])
      );
    }

    if (!pad) return null;
    return new Date(
      Number(pad[1]),
      Number(pad[2]) - 1,
      Number(pad[3]),
      time ? Number(time[1]) : 0,
      time ? Number(time[2]) : 0,
      time ? Number(time[3]) : 0
    );
  }

  // --- Formato de exibição do campo (tokens YYYY MM DD HH mm ss, case-sensitive) ---

  private getFormat(): string {
    const custom = this.getAttribute("format");
    if (custom) return custom;

    // O lang próprio, senão o de setArkLocale(): MM/DD só para "en" exato.
    const lang = (this.getAttribute("lang") || getArkLocale().lang).toLowerCase();
    const datePart = lang === "en" ? "MM/DD/YYYY" : "DD/MM/YYYY";
    const timePart = this.hasAttribute("seconds") ? "HH:mm:ss" : "HH:mm";

    const mode = this.getMode();
    if (mode === "date") return datePart;
    if (mode === "time") return timePart;
    return `${datePart} ${timePart}`;
  }

  private formatDisplay(): string {
    const value = this.composeValue();
    if (!value) return "";

    const date = this.dateISO ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.dateISO) : null;
    const time = this.timeISO ? /^(\d{2}):(\d{2}):(\d{2})$/.exec(this.timeISO) : null;

    return this.getFormat()
      .replace("YYYY", date ? date[1] : "")
      .replace("MM", date ? date[2] : "")
      .replace("DD", date ? date[3] : "")
      .replace("HH", time ? time[1] : "00")
      .replace("mm", time ? time[2] : "00")
      .replace("ss", time ? time[3] : "00");
  }

  private parseDisplay(
    text: string,
    format: string = this.getFormat()
  ): { dateISO: string | null; timeISO: string | null } | null {
    const allTokens = ["YYYY", "MM", "DD", "HH", "mm", "ss"];
    const tokens = allTokens
      .filter((token) => format.includes(token))
      .sort((a, b) => format.indexOf(a) - format.indexOf(b));

    let pattern = format.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    for (const token of allTokens) {
      pattern = pattern.replace(token, token === "YYYY" ? "(\\d{4})" : "(\\d{1,2})");
    }

    const match = new RegExp(`^${pattern}$`).exec(text.trim());
    if (!match) return null;

    const parts: Record<string, number> = {};
    tokens.forEach((token, i) => {
      parts[token] = Number(match[i + 1]);
    });

    const pad = (n: number): string => String(n).padStart(2, "0");
    let dateISO: string | null = null;
    let timeISO: string | null = null;

    if (tokens.includes("YYYY")) {
      const candidate = new Date(parts.YYYY, (parts.MM || 1) - 1, parts.DD || 1);
      const valid =
        candidate.getFullYear() === parts.YYYY &&
        candidate.getMonth() === (parts.MM || 1) - 1 &&
        candidate.getDate() === (parts.DD || 1);
      if (!valid) return null;
      dateISO = `${parts.YYYY}-${pad(parts.MM || 1)}-${pad(parts.DD || 1)}`;
    }

    if (tokens.includes("HH")) {
      const h = parts.HH ?? 0;
      const m = parts.mm ?? 0;
      const s = parts.ss ?? 0;
      if (h > 23 || m > 59 || s > 59) return null;
      timeISO = `${pad(h)}:${pad(m)}:${pad(s)}`;
    }

    return { dateISO, timeISO };
  }

  // --- Estrutura ---

  private teardown(): void {
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.disposePosition?.();
    this.disposePosition = null;
    this.popupOpen = false;
    this.replaceChildren();
    this.calendarEl = null;
    this.clockEl = null;
    this.inputComp = null;
    this.wrapperEl = null;
    this.toggleEl = null;
    this.popupEl = null;
    this.panelEl = null;
    this.hiddenInputEl = null;
    this.writtenText = "";
  }

  private forwardAttr(target: HTMLElement, name: string): void {
    const value = this.getAttribute(name);
    if (value !== null) {
      target.setAttribute(name, value);
    } else {
      target.removeAttribute(name);
    }
  }

  private buildPanel(): HTMLDivElement {
    const panel = document.createElement("div");
    panel.className = "ark:flex ark:flex-wrap ark:items-start ark:gap-3";

    if (this.hasDatePanel()) {
      const calendar = document.createElement("ark-calendar") as ArkCalendar;
      for (const attr of CALENDAR_ATTRS) {
        if (this.hasAttribute(attr)) calendar.setAttribute(attr, this.getAttribute(attr)!);
      }
      if (this.dateISO) calendar.setAttribute("value", this.dateISO);
      calendar.addEventListener("ark-change", this.handleCalendarChange);
      panel.appendChild(calendar);
      this.calendarEl = calendar;
    }

    if (this.hasTimePanel()) {
      const clock = document.createElement("ark-clock") as ArkClock;
      for (const attr of CLOCK_ATTRS) {
        if (this.hasAttribute(attr)) clock.setAttribute(attr, this.getAttribute(attr)!);
      }
      if (this.timeISO) clock.setAttribute("value", this.timeISO);
      clock.addEventListener("ark-change", this.handleClockChange);
      panel.appendChild(clock);
      this.clockEl = clock;
    }

    return panel;
  }

  private render(): void {
    const panel = this.buildPanel();
    this.panelEl = panel;

    // O valor vai ao formulário por um input oculto nos dois modos (inline também participa de <form>).
    const hidden = document.createElement("input");
    hidden.type = "hidden";
    this.hiddenInputEl = hidden;

    if (!this.isInputMode()) {
      this.appendChild(panel);
      this.appendChild(hidden);
      this.applyHooks();
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "ark:relative ark:inline-block";
    wrapper.addEventListener("keydown", this.handleKeydown);

    const inputComp = document.createElement("ark-input") as ArkInput;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.tabIndex = -1;
    toggle.setAttribute("aria-haspopup", "dialog");
    toggle.setAttribute("aria-controls", this.popupId);
    toggle.innerHTML = this.getMode() === "time" ? CLOCK_ICON_SVG : CALENDAR_ICON_SVG;
    toggle.addEventListener("click", () => {
      if (this.popupOpen) {
        this.closePopup(true);
      } else {
        this.openPopup();
        this.focusPanel();
      }
    });

    const suffix = document.createElement("span");
    suffix.setAttribute("slot", "suffix");
    suffix.appendChild(toggle);
    inputComp.appendChild(suffix);

    // Abre por clique, ArrowDown ou pelo botão — nunca por focus, para que
    // devolver o foco ao campo (após selecionar/Esc) não reabra o popup.
    inputComp.addEventListener("click", (event) => {
      if ((event.target as HTMLElement | null)?.tagName === "INPUT") this.openPopup();
    });
    // O `change` nativo sai do <input> antes do focusout e sobe até o <form>: o texto digitado já vale quando ele chega, e
    // um formulário que salva a cada `change` lê a data nova.
    inputComp.addEventListener("change", () => this.commitTyped());
    inputComp.addEventListener("focusout", () => this.commitTyped());
    inputComp.addEventListener("keydown", (event) => {
      if ((event.target as HTMLElement | null)?.tagName !== "INPUT" || isComposingKey(event)) return;
      if (event.key === "Enter") {
        // Enter confirma o texto digitado. Com o popup fechado e o texto aceito, segue para o formulário (submissão
        // implícita), como num <input type="date">; texto inválido volta ao último valor e não submete.
        if (!this.commitTyped() || this.popupOpen) event.preventDefault();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        this.openPopup();
        this.focusPanel();
      }
    });

    // Redefine o que o UA dá a [popover] (inset, margin, border, padding, overflow, cores); left/top vêm inline do
    // posicionamento e o display, fechado, do components.css.
    const popup = document.createElement("div");
    popup.id = this.popupId;
    popup.className =
      "ark:fixed ark:inset-auto ark:m-0 ark:border-0 ark:bg-transparent ark:p-0 ark:text-inherit ark:overflow-visible";
    popup.setAttribute("popover", "manual");
    popup.setAttribute("role", "dialog");
    popup.appendChild(panel);

    wrapper.appendChild(inputComp);
    wrapper.appendChild(popup);
    this.appendChild(wrapper);
    this.appendChild(hidden);

    this.inputComp = inputComp;
    this.wrapperEl = wrapper;
    this.toggleEl = toggle;
    this.popupEl = popup;
    this.applyHooks();
  }

  private applyHooks(): void {
    const testid = this.getAttribute("testid");
    const inputMode = this.isInputMode();

    if (this.calendarEl) {
      const calendarTestid = testid ? (inputMode ? `${testid}-calendar` : testid) : null;
      if (calendarTestid) {
        this.calendarEl.setAttribute("testid", calendarTestid);
      } else {
        this.calendarEl.removeAttribute("testid");
      }
    }

    if (this.clockEl) {
      if (testid) {
        this.clockEl.setAttribute("testid", `${testid}-clock`);
      } else {
        this.clockEl.removeAttribute("testid");
      }
    }

    if (inputMode) {
      if (this.inputComp) {
        if (testid) {
          this.inputComp.setAttribute("testid", testid);
        } else {
          this.inputComp.removeAttribute("testid");
        }
      }
      if (this.toggleEl) applyTestHooks(this, "datepicker", this.toggleEl, "toggle");
      if (this.popupEl) applyTestHooks(this, "datepicker", this.popupEl, "popup");
    }
  }

  private pushValueToChildren(): void {
    this.syncingChild = true;
    if (this.calendarEl) {
      if (this.dateISO) {
        this.calendarEl.setAttribute("value", this.dateISO);
      } else {
        this.calendarEl.removeAttribute("value");
      }
    }
    if (this.clockEl) {
      if (this.timeISO) {
        this.clockEl.setAttribute("value", this.timeISO);
      } else {
        this.clockEl.removeAttribute("value");
      }
    }
    this.syncingChild = false;
  }

  /** Sincroniza aparência/estado do campo com os atributos atuais. */
  private syncField(): void {
    const disabled = this.hasAttribute("disabled");

    // Nos dois modos: o input oculto leva nome e valor ao formulário, e `disabled` tira os painéis de interação
    // (inline eles estão à vista; no modo input o campo e o botão também ficam desabilitados abaixo).
    if (this.hiddenInputEl) {
      this.hiddenInputEl.name = this.getAttribute("name") || "";
      this.hiddenInputEl.value = this.getAttribute("value") || "";
      this.hiddenInputEl.disabled = disabled;
    }
    if (this.panelEl) {
      this.panelEl.inert = disabled;
      this.panelEl.classList.toggle("ark:opacity-50", disabled);
    }

    if (!this.isInputMode() || !this.inputComp || !this.toggleEl || !this.popupEl) return;

    const loc = this.getLocale();

    this.forwardAttr(this.inputComp, "theme");
    for (const name of FIELD_ATTRS) this.forwardAttr(this.inputComp, name);
    this.inputComp.setAttribute("placeholder", this.getAttribute("placeholder") || this.getFormat().toLowerCase());
    if (disabled) {
      this.inputComp.setAttribute("disabled", "");
    } else {
      this.inputComp.removeAttribute("disabled");
    }

    // `full-width`: o campo acompanha a largura do contêiner (o host vira bloco pelo components.css). Sem ele, a
    // caixa de sempre, do tamanho do campo.
    const fullWidth = this.hasAttribute("full-width");
    if (this.wrapperEl) {
      this.wrapperEl.className = fullWidth ? "ark:relative ark:block ark:w-full" : "ark:relative ark:inline-block";
    }
    this.inputComp.classList.toggle("ark:w-full", fullWidth);

    // Só leitura: o texto não muda, e o calendário também não o mudaria.
    const readonly = this.hasAttribute("readonly");
    if (readonly && this.popupOpen) this.closePopup();
    this.toggleEl.disabled = disabled || readonly;
    this.toggleEl.setAttribute("aria-label", loc.openCalendar);
    this.toggleEl.className =
      "ark:rounded ark:p-0.5 ark:text-fg-muted ark:transition ark:hover:text-fg-soft ark:disabled:cursor-not-allowed ark:disabled:opacity-50";

    this.popupEl.setAttribute("aria-label", loc.openCalendar);
    this.inputComp.inputElement?.setAttribute("aria-haspopup", "dialog");
    this.syncExpanded();

    // Um atributo trocado no meio da digitação (a mensagem de erro limpa na primeira tecla, um `min` novo) não apaga o
    // texto ainda não confirmado: ele só cede a um valor ou formato novo.
    if (this.formatDisplay() !== this.writtenText) this.updateInputDisplay();
  }

  /** Escreve o valor no campo, por cima do que estiver digitado. */
  private updateInputDisplay(): void {
    if (!this.inputComp) return;
    this.writtenText = this.formatDisplay();
    this.inputComp.value = this.writtenText;
  }

  private emitChange(): void {
    const value = this.composeValue();

    this.syncingValue = true;
    if (value) {
      this.setAttribute("value", value);
    } else {
      this.removeAttribute("value");
    }
    this.syncingValue = false;

    if (this.hiddenInputEl) this.hiddenInputEl.value = value;
    this.updateInputDisplay();

    this.dispatchEvent(
      new CustomEvent("ark-change", {
        detail: { value: value || null, date: this.toDate() },
        bubbles: true,
        composed: true
      })
    );
  }

  private readonly handleCalendarChange = (event: Event): void => {
    // Consumidores recebem o ark-change consolidado do datepicker, não o interno.
    event.stopPropagation();
    if (this.syncingChild) return;

    const detail = (event as CustomEvent<{ value: string | null }>).detail;
    this.dateISO = detail.value;
    if (this.getMode() === "datetime" && this.dateISO && !this.timeISO) {
      this.timeISO = "00:00:00";
      this.pushValueToChildren();
    }
    this.emitChange();

    // Só data: selecionar fecha. Com hora junto, o popup fica aberto.
    if (this.popupOpen && this.getMode() === "date" && detail.value) {
      this.closePopup(true);
    }
  };

  private readonly handleClockChange = (event: Event): void => {
    event.stopPropagation();
    if (this.syncingChild) return;

    const detail = (event as CustomEvent<{ value: string }>).detail;
    this.timeISO = this.normalizeTime(detail.value);
    if (this.getMode() === "datetime" && !this.dateISO) {
      const now = new Date();
      const pad = (n: number): string => String(n).padStart(2, "0");
      this.dateISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      this.pushValueToChildren();
    }
    this.emitChange();
  };

  /** Aplica o texto digitado no campo; `false` quando ele era inválido e o campo voltou ao último valor válido. */
  private commitTyped(): boolean {
    const input = this.inputComp?.inputElement;
    if (!input) return true;

    const text = input.value.trim();
    const currentValue = this.getAttribute("value") || "";

    if (!text) {
      if (currentValue) {
        this.dateISO = null;
        this.timeISO = null;
        this.pushValueToChildren();
        this.emitChange();
      }
      return true;
    }

    // Em `datetime` sem `format` próprio, só a data digitada vale: a hora fica a que já havia, senão 00:00 (antes o
    // texto sumia em silêncio, sem valor e sem erro).
    const parsed =
      this.parseDisplay(text) ??
      (this.getMode() === "datetime" && !this.getAttribute("format")
        ? this.parseDisplay(text, this.getFormat().split(" ")[0])
        : null);
    if (!parsed) {
      // Entrada inválida: reverte para o último valor válido.
      this.updateInputDisplay();
      return false;
    }

    this.dateISO = parsed.dateISO ?? this.dateISO;
    this.timeISO = parsed.timeISO ?? this.timeISO;
    if (this.composeValue() === currentValue) {
      this.updateInputDisplay();
      return true;
    }

    this.pushValueToChildren();
    this.emitChange();
    return true;
  }

  // --- Popup ---

  private focusPanel(): void {
    if (!this.popupEl) return;
    const target =
      this.getMode() === "time"
        ? this.popupEl.querySelector<HTMLElement>('[data-ark="clock-hours"] button[tabindex="0"]')
        : this.popupEl.querySelector<HTMLElement>('[data-ark="calendar-day"][tabindex="0"]');
    // Sem dia para focar (um mês inteiro fora de `min` e `max`, ou a lista de meses aberta), o primeiro controle: a seta
    // que abriu o popup sempre entra nele.
    (target ?? this.popupEl.querySelector<HTMLElement>("button:not(:disabled)"))?.focus();
  }

  // No botão que abre o popup: o campo de texto não aceita `aria-expanded`, e o navegador o descarta.
  private syncExpanded(): void {
    const expanded = this.popupOpen ? "true" : "false";
    if (this.toggleEl?.getAttribute("aria-expanded") !== expanded) {
      this.toggleEl?.setAttribute("aria-expanded", expanded);
    }
  }

  private openPopup(): void {
    if (!this.popupEl || !this.inputComp || this.popupOpen) return;
    if (this.hasAttribute("disabled") || this.hasAttribute("readonly")) return;
    this.popupOpen = true;

    this.syncExpanded();
    document.addEventListener("pointerdown", this.handleOutsidePointer, true);
    // showPopover() primeiro: o painel só tem caixa para medir depois de entrar no top layer.
    void openPopover(this.popupEl, "scale", { duration: "quick" });
    this.disposePosition?.();
    // Ancorado no <input>, e não no ark-input inteiro: com rótulo e mensagem o popup abriria abaixo da mensagem. Sem
    // os dois a caixa é a mesma.
    this.disposePosition = positionAnchored(this.popupEl, this.inputComp.inputElement ?? this.inputComp, {
      side: "bottom",
      align: "start",
      offset: 8
    });
  }

  private closePopup(focusInput = false): void {
    if (!this.popupEl || !this.popupOpen) return;
    this.popupOpen = false;
    this.syncExpanded();
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.disposePosition?.();
    this.disposePosition = null;

    // A saída anima antes de sair do top layer; reabrir no meio a abandona.
    void closePopover(this.popupEl, "fade", { duration: "quick" });

    // Num microtask: ao escolher um dia, o ark-calendar ainda redesenha depois de emitir o ark-change e devolve o
    // foco ao dia escolhido. Com o campo focado antes disso o foco voltava para o popup que está saindo, e caía no
    // body quando ele sumia.
    if (focusInput) {
      queueMicrotask(() => {
        if (!this.popupOpen) this.inputComp?.focus();
      });
    }
  }

  private readonly handleOutsidePointer = (event: Event): void => {
    if (!this.contains(event.target as Node)) {
      this.closePopup();
    }
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && !isComposingKey(event) && this.popupOpen) {
      event.stopPropagation();
      this.closePopup(true);
    }
  };
}

export default ArkDatepicker;
