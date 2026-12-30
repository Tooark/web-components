import { type ArkChoiceVariant, type ArkIntent, type ArkSize, coerceBooleanAttr } from "@tooark/core";
import { choiceCardClasses, choiceVariant } from "./choice-card";
import { childrenText, clickOnInnerControl, labelContent, observeLabel, phraseClasses } from "./choice-label";
import { FIELD_STATE_ATTRS, idsOf, noteError, writeIds, writeLabel } from "./field-state";
import { HTMLElementBase } from "./html-element-base";
import { NativeRefusal } from "./native-refusal";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { noteAttributeWrite, notePropertyWrite, trackInitialState, writtenSince } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

type ArkCheckboxPalette = {
  ring: string;
  on: string;
};

type ArkCheckboxSizing = {
  box: string;
  label: string;
  helper: string;
};

/** Glifo de marcado (chrome próprio do componente). */
const CHECK_SVG =
  '<svg class="ark:h-full ark:w-full" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5l2.5 2.5 4.5-5"></path></svg>';
/** Glifo de indeterminado: um traço. */
const MIXED_SVG =
  '<svg class="ark:h-full ark:w-full" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h6"></path></svg>';

let nextId = 0;

/**
 * Caixa de seleção: o desenho é do componente (um <button role="checkbox">
 * com o glifo) e um <input type="checkbox"> oculto carrega name/value para o
 * formulário; os dois são controles nativos, então <fieldset disabled> os
 * desabilita sem JS. `label` vira um <label for> próprio; sem ele o host
 * precisa de aria-label, ou de filhos (texto livre, links), que dão nome à
 * caixa por aria-labelledby e a alternam ao clique. `helper` acrescenta uma
 * dica abaixo do rótulo, que descreve a caixa por aria-describedby, e
 * `error-message` entra no lugar dela. Com `required`, um envio com a caixa
 * desmarcada para nela: a caixa recebe o foco e a mensagem do navegador
 * aparece embaixo. Os nós próprios ficam no início do host, marcados
 * data-ark-chrome, antes dos filhos do usuário.
 */
export class ArkCheckbox extends HTMLElementBase {
  static readonly tagName = "ark-checkbox";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private boxEl: HTMLButtonElement | null = null;
  private iconEl: HTMLSpanElement | null = null;
  private labelEl: HTMLLabelElement | null = null;
  private helperEl: HTMLSpanElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  /** Um envio que parou na caixa `required` desmarcada. */
  private refusal: NativeRefusal | null = null;
  private observer: MutationObserver | null = null;
  /** `checked` do HTML ao conectar pela primeira vez: o estado a que um `reset` do formulário volta. */
  /** O `checked` do primeiro connect: o padrão do `reset` quando o app não dá um `defaultChecked`. */
  private firstChecked: boolean | null = null;
  /** O `defaultChecked` dado pelo app (`null` = não dado). */
  private explicitDefaultChecked: boolean | null = null;
  private resetForm: HTMLFormElement | null = null;
  /** Glifo em exibição; a troca depois do primeiro render entra com scale-in. */
  private iconKind: "none" | "check" | "mixed" | null = null;
  /** Caixa, input oculto, rótulo e texto de apoio voltam ao início quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({
    start: [this.boxEl, this.inputEl, this.labelEl, this.helperEl]
  }));

  static get observedAttributes(): string[] {
    return [
      "checked",
      "indeterminate",
      "disabled",
      "name",
      "value",
      "label",
      "helper",
      "required",
      "error",
      "error-message",
      "variant",
      "aria-label",
      ...FIELD_STATE_ATTRS,
      "size",
      "intent",
      "theme",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("click", this.handleHostClick);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.ownNodes.connect();
    if (!this.boxEl) this.render();
    // Filhos que chegam depois (frameworks) passam a nomear a caixa, e decidem como o rótulo se arruma.
    this.observer ??= observeLabel(this, () => this.updateAppearance());
    if (this.firstChecked === null) this.firstChecked = this.checked;
    this.updateAppearance();
    trackInitialState(this, () => {
      this.firstChecked = this.checked;
      if (this.inputEl) this.inputEl.defaultChecked = this.defaultChecked;
    });
    this.resetForm = this.inputEl?.form ?? null;
    this.resetForm?.addEventListener("reset", this.handleFormReset);
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    this.observer?.disconnect();
    this.observer = null;
    this.resetForm?.removeEventListener("reset", this.handleFormReset);
    this.resetForm = null;
  }

  // O navegador devolve o input oculto ao `defaultChecked` depois do evento `reset`, sem avisar; a caixa desenhada
  // segue junto, sem `change` (como no input nativo). Só um controle com `name` participa do formulário: sem ele, a
  // caixa fica com o estado que tinha (as caixas internas de um componente composto espelham o estado dele). O que o app
  // gravou depois do `reset` também fica, e o input oculto volta a acompanhar a caixa. A mensagem de um envio recusado
  // sai. Um reset cancelado não muda nada.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented) return;
      if (this.getAttribute("name")) {
        if (!writtenSince(event, this, "indeterminate")) this.removeAttribute("indeterminate");
        if (!writtenSince(event, this, "checked")) this.checked = this.defaultChecked;
      }
      this.refusal?.clear();
      this.updateAppearance();
    }, 0);
  };

  /**
   * Estado que um `reset` do formulário devolve: o dado pelo app, senão o `checked` do primeiro connect. `null` ou
   * `undefined` voltam a esse (o Angular grava o binding mesmo vazio).
   */
  get defaultChecked(): boolean {
    return this.explicitDefaultChecked ?? this.firstChecked ?? this.checked;
  }

  set defaultChecked(value: boolean | string | null | undefined) {
    this.explicitDefaultChecked = value === null || value === undefined ? null : coerceBooleanAttr(value);
    if (this.inputEl) this.inputEl.defaultChecked = this.defaultChecked;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    noteAttributeWrite(this, name);
    if (!this.boxEl || !this.isConnected) return;
    this.updateAppearance();
  }

  get checked(): boolean {
    return this.hasAttribute("checked");
  }

  set checked(value: boolean | string | null | undefined) {
    notePropertyWrite(this, "checked");
    this.toggleAttribute("checked", coerceBooleanAttr(value));
  }

  /** Estado misto (parte de um grupo marcada): aria-checked="mixed" e o traço; o próximo clique limpa. */
  get indeterminate(): boolean {
    return this.hasAttribute("indeterminate");
  }

  set indeterminate(value: boolean | string | null | undefined) {
    notePropertyWrite(this, "indeterminate");
    this.toggleAttribute("indeterminate", coerceBooleanAttr(value));
  }

  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  get name(): string {
    return this.getAttribute("name") || "";
  }

  set name(value: string | null | undefined) {
    reflectAttr(this, "name", value);
  }

  /** Valor submetido quando marcado. Padrão: "on", como o input nativo. */
  get value(): string {
    return this.getAttribute("value") || "on";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** Alterna o estado como um clique: limpa `indeterminate`, inverte `checked` e emite `change`. */
  toggle(): void {
    if (this.isDisabled()) return;

    this.removeAttribute("indeterminate");
    this.checked = !this.checked;
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: { checked: this.checked },
        bubbles: true,
        composed: true
      })
    );
  }

  focus(options?: FocusOptions): void {
    this.boxEl?.focus(options);
  }

  // Cobre o atributo e o <fieldset disabled>, que desabilita o botão nativamente.
  private isDisabled(): boolean {
    return this.boxEl ? this.boxEl.matches(":disabled") : this.disabled;
  }

  // Clique nos filhos do usuário (o rótulo livre) alterna a caixa, como um <label>. O botão e o <label for>
  // próprios já fazem isso nativamente; um controle ou link dentro do rótulo fica com o próprio comportamento.
  /** Aparência: `default` (o controle e o rótulo) ou `card` (um cartão com borda; o `helper` vira a descrição). */
  get variant(): ArkChoiceVariant {
    return choiceVariant(this);
  }

  set variant(value: string | null | undefined) {
    if (value) {
      this.setAttribute("variant", value);
    } else {
      this.removeAttribute("variant");
    }
  }

  private readonly handleHostClick = (event: MouseEvent): void => {
    if (!this.boxEl) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    // Pelo caminho do evento, e não por contains(): o clique no glifo já alternou a caixa pelo botão, e o redesenho
    // tirou do DOM o svg clicado, que então não está mais dentro dela (a caixa alternava duas vezes).
    const path = event.composedPath();
    if (path.includes(this.boxEl) || (this.labelEl !== null && path.includes(this.labelEl))) return;
    if (clickOnInnerControl(event, this)) return;
    if (this.isDisabled()) return;
    this.boxEl.focus();
    this.toggle();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    // Enter não marca um checkbox; só Espaço (o clique nativo do botão).
    if (event.key === "Enter") event.preventDefault();
  };

  private getIntent(): ArkIntent {
    const intent = (this.getAttribute("intent") || "").toLowerCase();
    if (
      intent === "primary" ||
      intent === "secondary" ||
      intent === "success" ||
      intent === "warning" ||
      intent === "danger" ||
      intent === "info" ||
      intent === "neutral"
    ) {
      return intent;
    }
    return "primary";
  }

  private getPalette(intent: ArkIntent): ArkCheckboxPalette {
    const palettes: Record<ArkIntent, ArkCheckboxPalette> = {
      primary: {
        ring: "ark:focus-visible:ring-primary-ring",
        on: "ark:border-primary ark:bg-primary ark:text-primary-fg ark:hover:border-primary-hover ark:hover:bg-primary-hover"
      },
      secondary: {
        ring: "ark:focus-visible:ring-secondary-ring",
        on: "ark:border-secondary ark:bg-secondary ark:text-secondary-fg ark:hover:border-secondary-hover ark:hover:bg-secondary-hover"
      },
      success: {
        ring: "ark:focus-visible:ring-success-ring",
        on: "ark:border-success ark:bg-success ark:text-success-fg ark:hover:border-success-hover ark:hover:bg-success-hover"
      },
      warning: {
        ring: "ark:focus-visible:ring-warning-ring",
        on: "ark:border-warning ark:bg-warning ark:text-warning-fg ark:hover:border-warning-hover ark:hover:bg-warning-hover"
      },
      danger: {
        ring: "ark:focus-visible:ring-danger-ring",
        on: "ark:border-danger ark:bg-danger ark:text-danger-fg ark:hover:border-danger-hover ark:hover:bg-danger-hover"
      },
      info: {
        ring: "ark:focus-visible:ring-info-ring",
        on: "ark:border-info ark:bg-info ark:text-info-fg ark:hover:border-info-hover ark:hover:bg-info-hover"
      },
      neutral: {
        ring: "ark:focus-visible:ring-neutral-ring",
        on: "ark:border-neutral ark:bg-neutral ark:text-neutral-fg ark:hover:border-neutral-hover ark:hover:bg-neutral-hover"
      }
    };

    return palettes[intent];
  }

  // Caixa na escala de espaçamento, como o ark-switch: um glifo ao lado do texto, não um controle de altura.
  private getSizing(): ArkCheckboxSizing {
    const size = normalizeSize(this.getAttribute("size"));
    const sizes: Record<ArkSize, ArkCheckboxSizing> = {
      xs: { box: "ark:h-3.5 ark:w-3.5 ark:p-px", label: "ark:text-xs", helper: "ark:text-2xs" },
      sm: { box: "ark:h-4 ark:w-4 ark:p-px", label: "ark:text-sm", helper: "ark:text-xs" },
      md: { box: "ark:h-5 ark:w-5 ark:p-0.5", label: "ark:text-sm", helper: "ark:text-xs" },
      lg: { box: "ark:h-6 ark:w-6 ark:p-0.5", label: "ark:text-base", helper: "ark:text-sm" },
      xl: { box: "ark:h-7 ark:w-7 ark:p-1", label: "ark:text-lg", helper: "ark:text-base" }
    };
    return sizes[size];
  }

  private render(): void {
    const box = document.createElement("button");
    box.type = "button";
    box.setAttribute("role", "checkbox");
    box.setAttribute("data-ark-chrome", "box");
    box.id = `ark-checkbox-${++nextId}`;
    box.addEventListener("click", () => this.toggle());
    box.addEventListener("keydown", this.handleKeydown);

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    box.appendChild(icon);

    // Checkbox oculto para participação em formulários (submete quando marcado).
    const input = document.createElement("input");
    input.type = "checkbox";
    input.hidden = true;
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");
    input.setAttribute("data-ark-chrome", "input");

    // No início do host: a caixa antes do rótulo na ordem de leitura; o input oculto não conta. A caixa vem antes
    // do input porque um <label> do app em volta do host rotula o primeiro controle rotulável dentro dele.
    this.prepend(box, input);

    this.refusal = new NativeRefusal(input, box, () => this.updateAppearance());
    this.boxEl = box;
    this.iconEl = icon;
    this.inputEl = input;
  }

  // Rótulo próprio: <label for> logo depois do input oculto, só enquanto `label` existir.
  private syncLabel(sizing: ArkCheckboxSizing): void {
    const text = this.getAttribute("label");
    if (!text) {
      this.labelEl?.remove();
      this.labelEl = null;
      return;
    }
    if (!this.labelEl) {
      const label = document.createElement("label");
      label.setAttribute("data-ark-chrome", "label");
      this.inputEl?.after(label);
      this.labelEl = label;
    }
    this.labelEl.htmlFor = this.boxEl?.id ?? "";
    writeLabel(this, "checkbox", this.labelEl, text);
    this.labelEl.className = [
      "ark:col-start-2 ark:min-w-0 ark:cursor-[inherit] ark:select-none ark:text-fg",
      sizing.label
    ].join(" ");
  }

  // Dica própria, ou o erro no lugar dela: um <span> depois do rótulo, só enquanto houver texto, que descreve a caixa
  // por aria-describedby. Com ela o host vira grid (updateAppearance): a caixa na primeira coluna, rótulo e dica
  // empilhados na segunda.
  private syncHelper(sizing: ArkCheckboxSizing, phrase: boolean, onSoft: boolean, errorMessage: string): void {
    if (!this.boxEl) return;
    const described = idsOf(this, "aria-describedby");
    const text = errorMessage || this.getAttribute("helper");
    if (!text) {
      this.helperEl?.remove();
      this.helperEl = null;
      writeIds(this.boxEl, "aria-describedby", described);
      return;
    }
    if (!this.helperEl) {
      const helper = document.createElement("span");
      helper.setAttribute("data-ark-chrome", "helper");
      helper.id = `${this.boxEl.id}-helper`;
      (this.labelEl ?? this.inputEl)?.after(helper);
      this.helperEl = helper;
    }
    if (this.helperEl.textContent !== text) this.helperEl.textContent = text;
    // Com uma frase o host não é grid, e a dica é o bloco que vem depois do texto: precisa ser o último nó.
    if (phrase && this.lastChild !== this.helperEl) this.append(this.helperEl);
    // order: 1 põe a dica depois do rótulo livre do usuário, que vem depois dos nós próprios.
    this.helperEl.className = [
      "ark:col-start-2 ark:order-1",
      phrase ? "ark:mt-0.5 ark:block" : "",
      // Sobre o fundo suave do cartão marcado, o fg-muted fica abaixo de 4,5:1 em danger e info.
      errorMessage ? "ark:text-danger-soft-fg" : onSoft ? "ark:text-fg-soft" : "ark:text-fg-muted",
      sizing.helper
    ]
      .filter(Boolean)
      .join(" ");
    writeIds(this.boxEl, "aria-describedby", [this.helperEl.id, ...described]);
  }

  // Nome acessível da caixa: o que o app apontou no aria-labelledby do host; senão o <label for> próprio; senão
  // aria-label; senão os filhos do usuário, via aria-labelledby no host (que ganha um id quando falta).
  private syncName(): void {
    if (!this.boxEl) return;
    const pointed = idsOf(this, "aria-labelledby");
    const ariaLabel = this.getAttribute("aria-label");
    const hasChildren = Array.from(this.childNodes).some(
      (node) =>
        (node.nodeType === Node.TEXT_NODE && (node.textContent || "").trim() !== "") ||
        (node.nodeType === Node.ELEMENT_NODE && !(node as Element).hasAttribute("data-ark-chrome"))
    );

    const unnamed = pointed.length === 0 && !this.labelEl;
    const byChildren = unnamed && !ariaLabel && hasChildren;
    if (byChildren && !this.id) this.id = `ark-checkbox-${++nextId}-host`;
    reflectAttr(this.boxEl, "aria-label", unnamed && ariaLabel ? ariaLabel : null);
    writeIds(this.boxEl, "aria-labelledby", byChildren ? [this.id] : pointed);

    // Nomeada pelo host, a dica entraria no nome: sai da árvore e segue como descrição (aria-describedby alcança
    // nós ocultos).
    if (this.helperEl) {
      if (idsOf(this.boxEl, "aria-labelledby").includes(this.id)) {
        this.helperEl.setAttribute("aria-hidden", "true");
      } else {
        this.helperEl.removeAttribute("aria-hidden");
      }
    }
  }

  private syncIcon(kind: "none" | "check" | "mixed"): void {
    if (!this.iconEl || kind === this.iconKind) return;
    const animate = this.iconKind !== null && kind !== "none";
    this.iconEl.innerHTML = kind === "check" ? CHECK_SVG : kind === "mixed" ? MIXED_SVG : "";
    this.iconEl.className = [
      "ark:flex ark:h-full ark:w-full ark:items-center ark:justify-center",
      animate ? "ark-animate-scale-in" : ""
    ]
      .join(" ")
      .trim();
    this.iconKind = kind;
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
    if (!this.boxEl || !this.inputEl) return;

    const checked = this.checked;
    const indeterminate = this.indeterminate;
    const disabled = this.disabled;
    const required = this.hasAttribute("required");

    // Antes do desenho: a mensagem de um envio recusado é a do input, e some quando ele passa a valer.
    this.inputEl.defaultChecked = this.defaultChecked ?? checked;
    this.inputEl.checked = checked;
    this.inputEl.indeterminate = indeterminate;
    this.inputEl.disabled = disabled;
    this.inputEl.name = this.name;
    this.inputEl.value = this.value;
    this.refusal?.require(required);
    const appError = this.getAttribute("error-message") || "";
    const errorMessage = appError || this.refusal?.message() || "";
    const error = this.hasAttribute("error") || errorMessage !== "";

    const intent = error ? "danger" : this.getIntent();
    const palette = this.getPalette(intent);
    const sizing = this.getSizing();
    const card = choiceVariant(this) === "card";
    const withHelper = this.hasAttribute("helper") || errorMessage !== "";
    const content = this.getAttribute("label")
      ? "own"
      : labelContent(this, [this.boxEl, this.inputEl, this.labelEl, this.helperEl]);
    const phrase = content === "phrase" ? phraseClasses(this.getAttribute("size"), card, withHelper) : null;

    // Com `helper` o host é grid: caixa na primeira coluna, rótulo e dica empilhados na segunda. content-start
    // deixa a sobra embaixo quando o host é esticado numa linha alta, em vez de afastar caixa, rótulo e dica.
    const layout =
      phrase?.host ??
      (withHelper
        ? "ark:inline-grid ark:grid-cols-[auto_minmax(0,1fr)] ark:content-start ark:gap-x-2 ark:gap-y-0.5"
        : "ark:inline-flex ark:gap-2");
    // O host dimeriza tudo (caixa e rótulo) quando qualquer controle interno está desabilitado, inclusive
    // por <fieldset disabled>.
    // `variant="card"`: um cartão com borda, marcado pelo intent; o `helper` é a descrição na segunda linha.
    const host = card
      ? choiceCardClasses(intent, checked || indeterminate, withHelper, phrase?.host, error)
      : `${layout} ark:cursor-pointer ark:items-center ark:align-middle ark:has-disabled:cursor-not-allowed ark:has-disabled:opacity-50`;
    // Uma palavra mais larga que a tela quebra: no rótulo próprio, na dica, na frase e num elemento só do app. Nas
    // outras linhas (ícone e texto) nenhum item encolhe, e um host mais estreito só deixaria o texto fora dele.
    const breaks = content !== "row" || withHelper ? " ark:max-w-full ark:break-words" : "";
    const element = content === "element" ? " ark:*:min-w-0" : "";
    this.applyOwnClasses(`${host}${breaks}${element}${required ? " ark:relative" : ""}`.split(" "));

    this.boxEl.className = [
      "ark:col-start-1 ark:row-start-1 ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:items-center ark:justify-center ark:rounded-sm ark:border ark:outline-none ark:transition-colors ark:duration-(--ark-duration-quick) ark:ease-(--ark-ease-out) ark:focus-visible:ring-2 ark:focus-visible:ring-offset-2 ark:ring-offset-surface ark:disabled:cursor-not-allowed",
      palette.ring,
      sizing.box,
      error ? "ark:forced-colors:border-2" : "",
      // Com a de `border-strong` ao lado, a borda de `danger` vence: ela vem depois no CSS.
      error && !(checked || indeterminate) ? "ark:border-danger" : "",
      checked || indeterminate
        ? palette.on
        : "ark:border-border-strong ark:bg-surface ark:text-transparent ark:hover:bg-surface-muted",
      phrase?.box
    ]
      .filter(Boolean)
      .join(" ");
    this.boxEl.setAttribute("aria-checked", indeterminate ? "mixed" : checked ? "true" : "false");
    reflectAttr(this.boxEl, "aria-required", required ? "true" : null);
    reflectAttr(this.boxEl, "aria-invalid", error ? "true" : null);
    this.boxEl.disabled = disabled;

    this.syncIcon(indeterminate ? "mixed" : checked ? "check" : "none");
    this.syncLabel(sizing);
    this.syncHelper(sizing, phrase !== null, card && (checked || indeterminate), errorMessage);
    this.syncName();
    noteError(this, appError, () => childrenText(this, [this.boxEl, this.inputEl, this.labelEl, this.helperEl]));

    applyTestHooks(this, "checkbox", this.boxEl);
    applyTestHooks(this, "checkbox", this.inputEl, "input");
    if (this.labelEl) applyTestHooks(this, "checkbox", this.labelEl, "label");
    if (this.helperEl) applyTestHooks(this, "checkbox", this.helperEl, errorMessage ? "error" : "helper");
  }
}

export default ArkCheckbox;
