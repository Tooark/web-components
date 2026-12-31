import {
  type ArkComboboxOption,
  type ArkIntent,
  type ArkLocale,
  type ArkRounded,
  type ArkSize,
  announce,
  closePopover,
  coerceBooleanAttr,
  openPopover,
  positionAnchored,
  resolveLocale
} from "@tooark/core";
import { objectItems } from "./data-items";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { isComposingKey } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { noteAttributeWrite, notePropertyWrite, trackInitialState, writtenSince } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded, normalizeSize } from "./valid-values";

/** Chevron do botão que abre a lista (chrome próprio). */
const CHEVRON_SVG = `<svg class="ark:h-full ark:w-full" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 8l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

/** X do botão que limpa a escolha (com `clearable`). */
const CLEAR_SVG = `<svg class="ark:h-full ark:w-full" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"></path></svg>`;

/** Marca da opção escolhida na lista. */
const CHECK_SVG = `<svg class="ark:h-4 ark:w-4 ark:shrink-0" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 10.5l3.5 3.5L15 7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

/**
 * Altura do campo (token --ark-size-*), recuo e texto por size. Os botões têm 24 px de lado em todos (o alvo mínimo da
 * WCAG 2.5.8), que o recuo direito do campo reserva; `button` é a folga em volta do ícone, que muda de tamanho.
 */
const SIZES: Record<ArkSize, { field: string; clearable: string; label: string; button: string; option: string }> = {
  xs: {
    field: "ark:min-h-(--ark-size-xs) ark:py-0.5 ark:pr-8 ark:pl-2 ark:text-xs",
    clearable: "ark:pr-14.5",
    label: "ark:text-2xs",
    button: "ark:p-1.75",
    option: "ark:px-2 ark:py-1 ark:text-xs"
  },
  sm: {
    field: "ark:min-h-(--ark-size-sm) ark:py-1 ark:pr-8 ark:pl-2.5 ark:text-xs",
    clearable: "ark:pr-14.5",
    label: "ark:text-2xs",
    button: "ark:p-1.75",
    option: "ark:px-2.5 ark:py-1.5 ark:text-xs"
  },
  md: {
    field: "ark:min-h-(--ark-size-md) ark:py-1.5 ark:pr-9 ark:pl-3 ark:text-sm",
    clearable: "ark:pr-16",
    label: "ark:text-xs",
    button: "ark:p-1.5",
    option: "ark:px-3 ark:py-1.5 ark:text-sm"
  },
  lg: {
    field: "ark:min-h-(--ark-size-lg) ark:py-2 ark:pr-10 ark:pl-4 ark:text-base",
    clearable: "ark:pr-18",
    label: "ark:text-sm",
    button: "ark:p-1.5",
    option: "ark:px-4 ark:py-2 ark:text-base"
  },
  xl: {
    field: "ark:min-h-(--ark-size-xl) ark:py-2.5 ark:pr-12 ark:pl-5 ark:text-lg",
    clearable: "ark:pr-20",
    label: "ark:text-base",
    button: "ark:p-1",
    option: "ark:px-5 ark:py-2.5 ark:text-lg"
  }
};

const ROUNDED: Record<ArkRounded, string> = {
  none: "ark:rounded-none",
  xs: "ark:rounded-xs",
  sm: "ark:rounded-sm",
  md: "ark:rounded-md",
  lg: "ark:rounded-lg",
  xl: "ark:rounded-xl",
  full: "ark:rounded-full"
};

const FOCUS_RINGS: Record<ArkIntent, string> = {
  primary: "ark:focus:ring-primary-ring",
  secondary: "ark:focus:ring-secondary-ring",
  success: "ark:focus:ring-success-ring",
  warning: "ark:focus:ring-warning-ring",
  danger: "ark:focus:ring-danger-ring",
  info: "ark:focus:ring-info-ring",
  neutral: "ark:focus:ring-neutral-ring"
};

/** Fundo da opção ativa (a do `aria-activedescendant`) por intent. */
const ACTIVE: Record<ArkIntent, string> = {
  primary: "ark:bg-primary-soft ark:text-primary-soft-fg",
  secondary: "ark:bg-secondary-soft ark:text-secondary-soft-fg",
  success: "ark:bg-success-soft ark:text-success-soft-fg",
  warning: "ark:bg-warning-soft ark:text-warning-soft-fg",
  danger: "ark:bg-danger-soft ark:text-danger-soft-fg",
  info: "ark:bg-info-soft ark:text-info-soft-fg",
  neutral: "ark:bg-neutral-soft ark:text-neutral-soft-fg"
};

let arkComboboxSeq = 0;

// Comparação da busca: sem caixa e sem acento ("Joao" acha "João").
function fold(text: string): string {
  // String(): o rótulo de uma opção vinda de uma API pode ser um número (um ano).
  return String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * Campo com busca e lista: a pessoa digita, a lista filtra (sem caixa e sem
 * acento, no rótulo e na descrição) e o valor só pode ser uma das opções, ao
 * contrário do `list` do ark-input, que só sugere. Segue o padrão combobox da
 * WAI-ARIA: o `<input role="combobox">` fica com o foco e aponta a opção ativa
 * por `aria-activedescendant`; a lista é um `role="listbox"` num popover
 * manual próprio, ancorado no campo. Layout em grid no PRÓPRIO host, como o
 * ark-select. Um `<input type="hidden">` leva `name` e o valor ao formulário.
 * Emite `change` com `detail: { value, option }` quando a escolha muda e
 * `ark-query` com `detail: { query }` a cada digitação; `mode="server"` não
 * filtra (o app troca as opções a partir do `ark-query`).
 */
export class ArkCombobox extends HTMLElementBase {
  static readonly tagName = "ark-combobox";

  private inputEl: HTMLInputElement | null = null;
  private hiddenEl: HTMLInputElement | null = null;
  private labelEl: HTMLLabelElement | null = null;
  private buttonsEl: HTMLSpanElement | null = null;
  private toggleEl: HTMLButtonElement | null = null;
  private clearEl: HTMLButtonElement | null = null;
  private popupEl: HTMLDivElement | null = null;
  private listEl: HTMLUListElement | null = null;
  private emptyEl: HTMLParagraphElement | null = null;
  private messageEl: HTMLParagraphElement | null = null;
  private optionsProp: ArkComboboxOption[] | null = null;
  /** Opções que já foram a escolhida, por valor: a lista pode mudar depois (uma busca) sem levar o rótulo da escolha. */
  private readonly known = new Map<string, ArkComboboxOption>();
  private readonly baseId = `ark-combobox-${++arkComboboxSeq}`;
  /** Texto digitado desde a última escolha; `null` quando o campo mostra o rótulo da opção escolhida. */
  private query: string | null = null;
  /** Opções mostradas na lista agora (já filtradas). */
  private shown: ArkComboboxOption[] = [];
  /** Posição da opção ativa em `shown`; -1 sem nenhuma. */
  private active = -1;
  /** O item da opção ativa, com as classes que recebeu por isso. */
  private painted: { item: Element; classes: string[] } | null = null;
  private popupOpen = false;
  private disposePosition: (() => void) | null = null;
  private announceTimer: ReturnType<typeof setTimeout> | null = null;
  /** Grava o atributo `value` a partir de uma escolha: o attributeChangedCallback não refaz o texto. */
  private committing = false;
  private resetForm: HTMLFormElement | null = null;
  /** `value` do HTML ao conectar pela primeira vez (`undefined` antes disso): a que um `reset` do formulário volta. */
  private defaultValue: string | null | undefined;

  static get observedAttributes(): string[] {
    return [
      "label",
      "placeholder",
      "options",
      "value",
      "name",
      "mode",
      "loading",
      "clearable",
      "size",
      "intent",
      "theme",
      "rounded",
      "helper",
      "error",
      "error-message",
      "disabled",
      "required",
      "aria-label",
      "lang",
      "locale-json",
      "testid"
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.inputEl) this.render();
    if (this.defaultValue === undefined) this.defaultValue = this.getAttribute("value");
    this.updateAppearance();
    this.syncText();
    trackInitialState(this, () => {
      this.defaultValue = this.getAttribute("value");
    });
    this.resetForm = this.inputEl?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.closePopup();
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
    if (this.announceTimer) clearTimeout(this.announceTimer);
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    noteAttributeWrite(this, name);
    if (oldValue === newValue || !this.inputEl) return;
    this.updateAppearance();
    if (name === "value" && !this.committing) {
      this.query = null;
      this.syncText();
    } else if (name === "options") {
      this.syncText();
      if (this.popupOpen) this.renderList(this.query !== null);
    } else if (name === "disabled" && this.hasAttribute("disabled")) {
      this.closePopup();
    } else if ((name === "loading" || name === "lang" || name === "locale-json") && this.popupOpen) {
      // Opções que chegam (ou acabam de carregar) durante a digitação: a primeira fica ativa, como a cada tecla.
      this.renderList(this.query !== null);
    }
  }

  /** O `<input role="combobox">` interno, para composição e testes. */
  get inputElement(): HTMLInputElement | null {
    return this.inputEl;
  }

  /** Opções (propriedade JS; tem precedência sobre o atributo `options`). */
  get options(): ArkComboboxOption[] {
    return this.optionsProp ?? this.parseOptionsAttr();
  }

  set options(list: ArkComboboxOption[] | string | null | undefined) {
    // React 19 e Vue entregam aqui o JSON que o wrapper põe no atributo.
    if (typeof list === "string") {
      this.optionsProp = null;
      this.setAttribute("options", list);
      return;
    }
    this.optionsProp = Array.isArray(list) ? objectItems(list) : null;
    if (!this.inputEl) return;
    this.syncText();
    if (this.popupOpen) this.renderList(this.query !== null);
  }

  /** Valor da opção escolhida ("" sem escolha). */
  get value(): string {
    return this.getAttribute("value") ?? "";
  }

  set value(next: string | null | undefined) {
    notePropertyWrite(this, "value");
    if (next) {
      this.setAttribute("value", next);
    } else {
      this.removeAttribute("value");
    }
  }

  /** A opção escolhida, também depois de sair da lista; `null` sem escolha, ou com um `value` que nunca esteve nela. */
  get selectedOption(): ArkComboboxOption | null {
    const value = this.value;
    if (!value) return null;
    return this.options.find((option) => String(option.value) === value) ?? this.known.get(value) ?? null;
  }

  /** Mostra o botão que limpa a escolha. Padrão: desligado. */
  get clearable(): boolean {
    return this.hasAttribute("clearable");
  }

  set clearable(value: boolean | string | null | undefined) {
    this.toggleAttribute("clearable", coerceBooleanAttr(value));
  }

  /** A lista mostra `searching` no lugar das opções (busca do app em andamento). */
  get loading(): boolean {
    return this.hasAttribute("loading");
  }

  set loading(value: boolean | string | null | undefined) {
    this.toggleAttribute("loading", coerceBooleanAttr(value));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  get required(): boolean {
    return this.hasAttribute("required");
  }

  set required(value: boolean | string | null | undefined) {
    this.toggleAttribute("required", coerceBooleanAttr(value));
  }

  focus(options?: FocusOptions): void {
    this.inputEl?.focus(options);
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private parseOptionsAttr(): ArkComboboxOption[] {
    const raw = this.getAttribute("options");
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? objectItems(parsed as ArkComboboxOption[]) : [];
    } catch {
      return [];
    }
  }

  // Campo, botões, popup com a lista, mensagem e o input oculto do formulário, montados antes de entrar no host.
  private render(): void {
    const label = document.createElement("label");
    label.htmlFor = `${this.baseId}-input`;

    const input = document.createElement("input");
    input.type = "text";
    input.id = `${this.baseId}-input`;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", `${this.baseId}-listbox`);
    input.addEventListener("input", this.handleInput);
    input.addEventListener("keydown", this.handleKeydown);
    input.addEventListener("change", this.handleNativeChange);

    const buttons = document.createElement("span");
    const clear = document.createElement("button");
    clear.type = "button";
    clear.tabIndex = -1;
    clear.innerHTML = CLEAR_SVG;
    clear.addEventListener("click", () => {
      this.choose(null);
      this.inputEl?.focus();
    });
    // Fora do Tab, porque no teclado a seta abre a lista, mas à vista do leitor de tela: num celular ele não tem seta, e
    // nada dizia que digitar abriria a lista.
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.tabIndex = -1;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", `${this.baseId}-listbox`);
    toggle.innerHTML = CHEVRON_SVG;
    toggle.addEventListener("click", () => {
      if (this.popupOpen) {
        this.closePopup();
      } else {
        this.openPopup();
      }
      this.inputEl?.focus();
    });
    // Os botões não tiram o foco do campo.
    buttons.addEventListener("pointerdown", (event) => event.preventDefault());
    buttons.append(clear, toggle);

    const list = document.createElement("ul");
    list.id = `${this.baseId}-listbox`;
    list.setAttribute("role", "listbox");
    list.addEventListener("pointerdown", (event) => event.preventDefault());
    list.addEventListener("click", this.handleOptionClick);
    const empty = document.createElement("p");
    // Redefine o que o UA dá a [popover]; left/top vêm inline do posicionamento e o display, fechado, do components.css.
    // Da largura da maior opção (`w-max`, onde quer que o campo esteja na janela) até a janela menos 8 px de cada lado:
    // só um rótulo mais longo que isso quebra a linha.
    const popup = document.createElement("div");
    popup.setAttribute("popover", "manual");
    popup.className =
      "ark:fixed ark:inset-auto ark:m-0 ark:w-max ark:max-w-[calc(100%-1rem)] ark:overflow-hidden ark:rounded-lg ark:border ark:border-border ark:bg-surface ark:p-0 ark:text-fg ark:shadow-lg";
    popup.append(list, empty);

    const message = document.createElement("p");
    const hidden = document.createElement("input");
    hidden.type = "hidden";

    this.append(label, input, buttons, popup, message, hidden);
    this.labelEl = label;
    this.inputEl = input;
    this.buttonsEl = buttons;
    this.clearEl = clear;
    this.toggleEl = toggle;
    this.popupEl = popup;
    this.listEl = list;
    this.emptyEl = empty;
    this.messageEl = message;
    this.hiddenEl = hidden;
    this.addEventListener("focusout", this.handleFocusOut);
  }

  // --- Interação ---

  private readonly handleInput = (event: Event): void => {
    // O input nativo não sobe: quem escuta a digitação usa o ark-query.
    event.stopPropagation();
    if (!this.inputEl) return;
    this.query = this.inputEl.value;
    this.dispatchEvent(new CustomEvent("ark-query", { detail: { query: this.query }, bubbles: true, composed: true }));
    // Uma vez por tecla: a lista que estava fechada já abre com o que casa com o texto.
    if (this.popupOpen) this.renderList(true);
    else this.openPopup(true);
  };

  // O change nativo do texto não sobe: o host emite o próprio, com a opção escolhida. O preenchimento automático do
  // navegador escreve no campo sem passar pelo foco, então é aqui que o texto dele vira escolha.
  private readonly handleNativeChange = (event: Event): void => {
    event.stopPropagation();
    this.commitQuery(this.inputEl?.matches(":autofill"));
    this.closePopup();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (isComposingKey(event)) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const down = event.key === "ArrowDown";
        if (!this.popupOpen) {
          this.openPopup();
          // Alt+seta só abre; sem Alt a ativa é a escolhida, senão a primeira (ou a última, para cima).
          if (!event.altKey && this.active < 0) this.moveActive(down ? 1 : -1);
          return;
        }
        this.moveActive(down ? 1 : -1);
        return;
      }
      case "Enter": {
        if (!this.popupOpen) {
          // Fechado: o texto digitado vira escolha (ou volta ao rótulo); sem mudança, o Enter segue para o formulário.
          if (this.query !== null) {
            event.preventDefault();
            this.commitQuery();
          }
          return;
        }
        // Aberto, o Enter é da lista: sem o preventDefault o ark-button enviaria o formulário.
        event.preventDefault();
        const option = this.shown[this.active];
        if (option && !option.disabled) {
          this.choose(option);
        } else {
          this.commitQuery();
        }
        this.closePopup();
        return;
      }
      case "Escape": {
        if (!this.popupOpen && this.query === null) return;
        // Consumido aqui: um Esc que fecha a lista não fecha o diálogo em volta.
        event.preventDefault();
        event.stopPropagation();
        this.closePopup();
        this.query = null;
        this.syncText();
        return;
      }
      default:
    }
  };

  private readonly handleOptionClick = (event: Event): void => {
    const item = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (!item || item.getAttribute("aria-disabled") === "true") return;
    const option = this.shown[Number(item.dataset.index)];
    if (!option) return;
    this.choose(option);
    this.closePopup();
  };

  // O foco saiu do componente (Tab, clique fora): a lista fecha e o texto digitado vira escolha ou volta ao rótulo.
  private readonly handleFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && this.contains(next)) return;
    this.closePopup();
    this.commitQuery();
  };

  private readonly handleOutsidePointer = (event: Event): void => {
    if (!this.contains(event.target as Node)) this.closePopup();
  };

  // O formulário limpa o campo de texto sem evento. A escolha volta ao `value` do HTML (o do primeiro connect), sem
  // `change`, como nos outros campos, ou fica a que o app gravou depois do `reset`, e o texto é o rótulo dela; um reset
  // cancelado não muda nada.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented) return;
      if (this.defaultValue !== undefined && !writtenSince(event, this, "value")) this.value = this.defaultValue;
      this.query = null;
      this.syncText();
    }, 0);
  };

  /** Escolhe uma opção (ou nenhuma, com `null`) e emite `change` quando o valor muda. */
  private choose(option: ArkComboboxOption | null): void {
    const value = option ? String(option.value) : "";
    const changed = value !== this.value;
    this.query = null;
    if (option) this.known.set(value, option);
    if (changed) {
      this.committing = true;
      this.value = value;
      this.committing = false;
    }
    this.syncText();
    if (changed) {
      this.dispatchEvent(
        new CustomEvent("change", { detail: { value, option: option ?? null }, bubbles: true, composed: true })
      );
    }
  }

  // O texto digitado vale como escolha só quando é o rótulo de uma opção habilitada (sem caixa e sem acento); vazio
  // limpa a escolha; qualquer outro volta ao rótulo da escolhida. Com `autofilled` vale também o `value` da opção: o
  // navegador pode preencher "SP" onde o rótulo é "São Paulo", e digitado "SP" não é uma escolha.
  private commitQuery(autofilled = false): void {
    if (this.query === null) return;
    const typed = fold(this.query.trim());
    if (!typed) {
      this.choose(null);
      return;
    }
    const enabled = this.options.filter((option) => !option.disabled);
    const match =
      enabled.find((option) => fold(option.label ?? String(option.value)) === typed) ??
      (autofilled ? enabled.find((option) => fold(String(option.value)) === typed) : undefined);
    if (match) {
      this.choose(match);
      return;
    }
    this.query = null;
    this.syncText();
  }

  private moveActive(step: number): void {
    const enabled = this.shown.map((option, index) => (option.disabled ? -1 : index)).filter((index) => index >= 0);
    if (enabled.length === 0) return;
    const at = enabled.indexOf(this.active);
    const next =
      at < 0 ? enabled[step > 0 ? 0 : enabled.length - 1] : enabled[(at + step + enabled.length) % enabled.length];
    this.setActive(next);
  }

  private setActive(index: number): void {
    this.active = index;
    this.paintActive();
  }

  // --- Popup e lista ---

  /** Abre a lista; `typed` como em `renderList`. */
  private openPopup(typed = false): void {
    if (!this.popupEl || !this.inputEl || this.popupOpen) return;
    if (this.hasAttribute("disabled") || this.inputEl.readOnly) return;
    this.popupOpen = true;
    this.syncExpanded();
    this.renderList(typed);
    document.addEventListener("pointerdown", this.handleOutsidePointer, true);
    // A lista acompanha a largura do campo, sem passar da janela quando ele vai de ponta a ponta (`min-width` vence
    // `max-width`); showPopover() antes de medir, para o painel ter caixa.
    this.popupEl.style.minWidth = `min(${this.inputEl.offsetWidth}px, 100% - 1rem)`;
    void openPopover(this.popupEl, "fade", { duration: "quick" });
    this.disposePosition?.();
    this.disposePosition = positionAnchored(this.popupEl, this.inputEl, { side: "bottom", align: "start", offset: 4 });
    // De novo com a lista à vista: escondida ela não rola, e a escolhida longe do começo ficava fora da caixa.
    this.paintActive();
  }

  private closePopup(): void {
    if (!this.popupEl || !this.popupOpen) return;
    this.popupOpen = false;
    this.syncExpanded();
    this.inputEl?.removeAttribute("aria-activedescendant");
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.disposePosition?.();
    this.disposePosition = null;
    void closePopover(this.popupEl, "fade", { duration: "quick" });
  }

  private syncExpanded(): void {
    const expanded = this.popupOpen ? "true" : "false";
    this.inputEl?.setAttribute("aria-expanded", expanded);
    this.toggleEl?.setAttribute("aria-expanded", expanded);
  }

  // Opções da lista agora: todas sem texto digitado (ou em `mode="server"`), senão as que contêm o texto no rótulo
  // ou na descrição.
  private filtered(): ArkComboboxOption[] {
    const options = this.options;
    const query = this.query === null ? "" : fold(this.query.trim());
    if (!query || (this.getAttribute("mode") || "").toLowerCase() === "server") return options;
    return options.filter((option) =>
      fold(`${option.label ?? option.value} ${option.description ?? ""}`).includes(query)
    );
  }

  /** Redesenha a lista; `typed` (digitação) ativa a primeira habilitada, senão a escolhida. */
  private renderList(typed = false): void {
    if (!this.listEl || !this.emptyEl) return;
    const locale = this.getLocale();
    const loading = this.hasAttribute("loading");
    this.shown = loading ? [] : this.filtered();
    const selected = this.value;
    const size = SIZES[normalizeSize(this.getAttribute("size"))];

    const items = this.shown.map((option, index) => {
      const item = document.createElement("li");
      item.id = `${this.baseId}-option-${index}`;
      item.dataset.index = String(index);
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
      if (option.disabled) item.setAttribute("aria-disabled", "true");
      item.className = [
        "ark:group ark:flex ark:cursor-pointer ark:items-center ark:gap-2 ark:select-none",
        size.option,
        option.disabled ? "ark:cursor-not-allowed ark:opacity-50" : ""
      ].join(" ");
      const text = document.createElement("span");
      text.className = "ark:flex ark:min-w-0 ark:flex-1 ark:flex-col";
      const name = document.createElement("span");
      name.className = "ark:break-words";
      name.textContent = option.label ?? String(option.value);
      // Um rótulo noutro idioma é lido com a pronúncia dele (WCAG 3.1.2), como no ark-select.
      if (option.lang) name.lang = option.lang;
      text.append(name);
      if (option.description) {
        const description = document.createElement("span");
        // Na opção ativa, a cor do nome: o cinza não chega a 4,5:1 sobre o tom suave de `danger` e `info`.
        description.className = "ark:break-words ark:text-xs ark:text-fg-muted ark:group-aria-selected:text-inherit";
        description.textContent = option.description;
        text.append(description);
      }
      item.append(text);
      // Marca visual da escolhida; para a tecnologia assistiva, a escolhida é o texto do campo.
      if (String(option.value) === selected) item.insertAdjacentHTML("beforeend", CHECK_SVG);
      applyTestHooks(this, "combobox", item, "option");
      return item;
    });
    this.listEl.replaceChildren(...items);
    this.painted = null;
    this.listEl.hidden = items.length === 0;

    const emptyText = loading ? locale.searching : items.length === 0 ? locale.noResults : "";
    this.emptyEl.textContent = emptyText;
    this.emptyEl.hidden = !emptyText;
    this.emptyEl.className = ["ark:text-fg-muted", size.option].join(" ");

    const enabled = this.shown.findIndex((option) => !option.disabled);
    const chosen = this.shown.findIndex((option) => String(option.value) === selected && !option.disabled);
    this.active = typed ? enabled : chosen;
    this.paintActive();
    if (typed) this.announceResults(locale);
  }

  // Fundo da ativa, aria-selected e aria-activedescendant; a ativa rola para a vista. Só mexe na que deixou de ser e na
  // que passou a ser: numa lista longa, percorrer todas a cada seta atrasava a tecla.
  private paintActive(): void {
    if (!this.listEl || !this.inputEl) return;
    if (this.painted) {
      this.painted.item.setAttribute("aria-selected", "false");
      this.painted.item.classList.remove(...this.painted.classes);
      this.painted = null;
    }
    const item = this.listEl.children[this.active];
    if (item) {
      const classes = `${ACTIVE[normalizeIntent(this.getAttribute("intent"))]} ark:forced-selected`.split(" ");
      item.setAttribute("aria-selected", "true");
      item.classList.add(...classes);
      item.scrollIntoView?.({ block: "nearest" });
      this.painted = { item, classes };
    }
    const id = this.active >= 0 ? `${this.baseId}-option-${this.active}` : "";
    if (id && this.popupOpen) {
      this.inputEl.setAttribute("aria-activedescendant", id);
    } else {
      this.inputEl.removeAttribute("aria-activedescendant");
    }
  }

  // Quantas opções sobraram, anunciado depois de uma pausa na digitação (uma região viva por tecla seria ruído). Com
  // `loading` a lista está vazia à espera do app, e o anúncio é o texto que ela mostra, não "nenhum resultado".
  private announceResults(locale: ArkLocale): void {
    if (this.announceTimer) clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      this.announceTimer = null;
      if (!this.popupOpen) return;
      const count = this.shown.length;
      announce(
        this.loading
          ? locale.searching
          : count === 0
            ? locale.noResults
            : locale.resultCount.replace("{count}", String(count))
      );
    }, 400);
  }

  // O campo mostra o rótulo da escolhida enquanto a pessoa não digita; o input oculto leva o valor.
  private syncText(): void {
    if (!this.inputEl || !this.hiddenEl) return;
    const option = this.selectedOption;
    if (option) this.known.set(this.value, option);
    if (this.query === null) this.inputEl.value = option ? (option.label ?? String(option.value)) : "";
    this.hiddenEl.value = this.value;
    if (this.clearEl) this.clearEl.hidden = !(this.clearable && this.value && !this.hasAttribute("disabled"));
  }

  private updateAppearance(): void {
    const input = this.inputEl;
    if (!input || !this.labelEl || !this.messageEl || !this.hiddenEl || !this.buttonsEl || !this.listEl) return;
    const locale = this.getLocale();
    const size = SIZES[normalizeSize(this.getAttribute("size"))];
    const rounded = ROUNDED[normalizeRounded(this.getAttribute("rounded"), "lg")];
    const intent = normalizeIntent(this.getAttribute("intent"));
    const error = this.hasAttribute("error") || Boolean(this.getAttribute("error-message"));
    const disabled = this.hasAttribute("disabled");

    input.disabled = disabled;
    input.required = this.hasAttribute("required");
    input.placeholder = this.getAttribute("placeholder") || "";
    this.hiddenEl.name = this.getAttribute("name") || "";
    this.hiddenEl.disabled = disabled;
    // Sem `label` visível o nome vem de um aria-label do host, espelhado no campo e na lista.
    const ariaLabel = this.getAttribute("aria-label");
    const labelText = this.getAttribute("label") || "";
    if (ariaLabel) {
      input.setAttribute("aria-label", ariaLabel);
    } else {
      input.removeAttribute("aria-label");
    }
    if (labelText || ariaLabel) {
      this.listEl.setAttribute("aria-label", labelText || ariaLabel || "");
    } else {
      this.listEl.removeAttribute("aria-label");
    }
    // Um rótulo ligado e vazio vale como nome para o Chromium, que para nele e não chega ao `placeholder`.
    if (labelText) {
      this.labelEl.htmlFor = input.id;
    } else {
      this.labelEl.removeAttribute("for");
    }

    input.className = [
      "ark:w-full ark:min-w-0 ark:border ark:bg-surface ark:transition ark:focus:outline-none ark:focus:ring-2",
      "ark:placeholder:text-fg-placeholder ark:disabled:cursor-not-allowed ark:disabled:opacity-50",
      rounded,
      size.field,
      this.clearable ? size.clearable : "",
      error ? "ark:border-danger" : "ark:border-border-strong",
      "ark:text-fg",
      error ? FOCUS_RINGS.danger : FOCUS_RINGS[intent]
    ]
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    this.buttonsEl.className = "ark:inline-flex ark:items-center ark:gap-0.5 ark:text-fg-muted";
    const button =
      "ark:inline-flex ark:size-6 ark:items-center ark:justify-center ark:rounded-sm ark:hover:text-fg ark:disabled:pointer-events-none";
    if (this.toggleEl) {
      this.toggleEl.className = [button, "ark:cursor-pointer", size.button].join(" ");
      this.toggleEl.disabled = disabled;
      this.toggleEl.setAttribute("aria-label", locale.showOptions);
    }
    if (this.clearEl) {
      this.clearEl.className = [button, "ark:cursor-pointer", size.button].join(" ");
      this.clearEl.setAttribute("aria-label", locale.clear);
      this.clearEl.title = locale.clear;
    }
    // Numa janela baixa, a altura dela menos 8 px em cima e embaixo e a borda do popup. Não é uma porcentagem porque o
    // popup tem a altura do conteúdo.
    this.listEl.className = "ark:max-h-[min(16rem,100dvh-1rem-2px)] ark:overflow-y-auto ark:py-1";

    this.labelEl.textContent = labelText;
    this.labelEl.hidden = !labelText;
    this.labelEl.className = ["ark:mb-1 ark:block ark:font-medium ark:break-words ark:text-fg-soft", size.label].join(
      " "
    );

    const errorMessage = this.getAttribute("error-message") || "";
    const message = errorMessage || this.getAttribute("helper") || "";
    this.messageEl.textContent = message;
    this.messageEl.hidden = !message;
    this.messageEl.className = [
      "ark:mt-1 ark:text-xs ark:break-words",
      errorMessage ? "ark:text-danger-soft-fg" : "ark:text-fg-muted"
    ].join(" ");
    if (message) {
      this.messageEl.id = `${this.baseId}-message`;
      input.setAttribute("aria-describedby", this.messageEl.id);
    } else {
      input.removeAttribute("aria-describedby");
    }
    input.setAttribute("aria-invalid", error ? "true" : "false");
    this.syncText();

    applyTestHooks(this, "combobox", input);
    applyTestHooks(this, "combobox", this.labelEl, "label");
    applyTestHooks(this, "combobox", this.buttonsEl, "buttons");
    if (this.toggleEl) applyTestHooks(this, "combobox", this.toggleEl, "toggle");
    if (this.clearEl) applyTestHooks(this, "combobox", this.clearEl, "clear");
    if (this.popupEl) applyTestHooks(this, "combobox", this.popupEl, "popup");
    applyTestHooks(this, "combobox", this.listEl, "listbox");
    if (this.emptyEl) applyTestHooks(this, "combobox", this.emptyEl, "empty");
    applyTestHooks(this, "combobox", this.messageEl, errorMessage ? "error" : "helper");
  }
}

export default ArkCombobox;
