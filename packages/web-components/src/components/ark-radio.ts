import { type ArkChoiceVariant, type ArkIntent, type ArkSize, coerceBooleanAttr } from "@tooark/core";
import { choiceCardClasses, choiceVariant } from "./choice-card";
import { clickOnInnerControl, labelContent, observeLabel, phraseClasses } from "./choice-label";
import { idsOf, writeIds } from "./field-state";
import { HTMLElementBase } from "./html-element-base";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { noteAttributeWrite, notePropertyWrite, trackInitialState, withoutNoting, writtenSince } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

type ArkRadioPalette = {
  ring: string;
  on: string;
};

type ArkRadioSizing = {
  box: string;
  dot: string;
  label: string;
  helper: string;
};

let nextId = 0;

/**
 * Botão de opção: o desenho é do componente (um <button role="radio"> com o
 * ponto) e um <input type="radio"> oculto carrega name/value para o
 * formulário, que agrupa nativamente por `name`; os dois são controles
 * nativos, então <fieldset disabled> os desabilita sem JS. O grupo, para
 * exclusividade, setas e roving tabindex, são os ark-radio de mesmo `name` no
 * mesmo <form> (ou na mesma raiz, sem form): marcar um desmarca os outros em
 * silêncio e `change` dispara só no que ganhou a marca; as setas movem o foco
 * e marcam, Espaço marca o focado, e um único deles fica na ordem de Tab (o
 * marcado, ou o primeiro habilitado). Dentro de um ark-radio-group o grupo são
 * os rádios desse host, com ou sem `name`. `label`, aria-label e filhos
 * nomeiam a opção e `helper` a descreve, como no ark-checkbox.
 */
export class ArkRadio extends HTMLElementBase {
  static readonly tagName = "ark-radio";

  private ownClasses: string[] = [];
  private syncingClass = false;
  private boxEl: HTMLButtonElement | null = null;
  private dotEl: HTMLSpanElement | null = null;
  private labelEl: HTMLLabelElement | null = null;
  private helperEl: HTMLSpanElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  private observer: MutationObserver | null = null;
  /** Raiz do grupo no último connect (o ark-radio-group, o form ou o documento), para ressincronizar os que ficam. */
  private groupRoot: ParentNode | null = null;
  /** `checked` do HTML ao conectar pela primeira vez: o estado a que um `reset` do formulário volta. */
  /** O `checked` do primeiro connect: o padrão do `reset` quando o app não dá um `defaultChecked`. */
  private firstChecked: boolean | null = null;
  /** O `defaultChecked` dado pelo app (`null` = não dado). */
  private explicitDefaultChecked: boolean | null = null;
  private resetForm: HTMLFormElement | null = null;
  /** Se o ponto já apareceu; a marcação depois do primeiro render entra com scale-in. */
  private dotShown: boolean | null = null;
  /** Botão, input oculto, rótulo e texto de apoio voltam ao início quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({
    start: [this.boxEl, this.inputEl, this.labelEl, this.helperEl]
  }));

  static get observedAttributes(): string[] {
    return [
      "checked",
      "disabled",
      "name",
      "value",
      "label",
      "helper",
      "variant",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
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
    this.observer ??= observeLabel(this, () => this.updateAppearance());
    if (this.firstChecked === null) this.firstChecked = this.checked;
    this.updateAppearance();
    this.groupRoot = this.resolveGroupRoot();
    if (this.checked) this.uncheckSiblings();
    this.syncTabStops();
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
    // Quem fica precisa de um novo tab stop se este era o marcado.
    const root = this.groupRoot;
    this.groupRoot = null;
    if (root) ArkRadio.syncGroup(ArkRadio.membersOf(root, this.name));
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    noteAttributeWrite(this, name);
    if (!this.boxEl || !this.isConnected) return;
    this.updateAppearance();
    if (name === "checked" && this.checked) this.uncheckSiblings();
    if (name === "checked" || name === "disabled" || name === "name") this.syncTabStops();
  }

  get checked(): boolean {
    return this.hasAttribute("checked");
  }

  set checked(value: boolean | string | null | undefined) {
    notePropertyWrite(this, "checked");
    this.toggleAttribute("checked", coerceBooleanAttr(value));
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

  /** Valor submetido e publicado em `change` quando esta opção está marcada. Padrão: "on". */
  get value(): string {
    return this.getAttribute("value") || "on";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value);
  }

  /** Marca esta opção como um clique: desmarca as outras do grupo e emite `change` com o value. */
  select(): void {
    if (this.isDisabled() || this.checked) return;

    this.checked = true;
    this.dispatchEvent(
      new CustomEvent("change", {
        detail: { value: this.value },
        bubbles: true,
        composed: true
      })
    );
  }

  focus(options?: FocusOptions): void {
    this.boxEl?.focus(options);
  }

  private isDisabled(): boolean {
    return this.boxEl ? this.boxEl.matches(":disabled") : this.disabled;
  }

  // --- Grupo ---

  // O ark-radio-group que contém o rádio; fora de um, o <form> do input oculto, ou a raiz (documento ou shadow
  // root) quando não há form.
  private resolveGroupRoot(): ParentNode | null {
    const group = this.closest("ark-radio-group");
    if (group) return group;
    const form = this.inputEl?.form ?? null;
    if (form) return form;
    const root = this.getRootNode();
    return root instanceof Document || root instanceof DocumentFragment ? root : null;
  }

  // Num ark-radio-group o grupo é o host: vale a presença nele, não o `name` (o grupo grava o `name` um microtask
  // depois, e dois grupos sem `name` desmarcariam os rádios um do outro). Fora de um, o mesmo `name` no mesmo form
  // (ou na mesma raiz, sem form), sem contar os rádios que estão dentro de algum ark-radio-group.
  private static membersOf(root: ParentNode, name: string): ArkRadio[] {
    const radios = Array.from(root.querySelectorAll<ArkRadio>("ark-radio")).filter(
      (radio) => radio instanceof ArkRadio
    );
    if (root instanceof Element && root.localName === "ark-radio-group") {
      return radios.filter((radio) => radio.closest("ark-radio-group") === root);
    }
    const form = root instanceof HTMLFormElement ? root : null;
    return radios.filter(
      (radio) =>
        radio.name === name && (radio.inputEl?.form ?? null) === form && radio.closest("ark-radio-group") === null
    );
  }

  /** Os ark-radio do mesmo grupo (o ark-radio-group, ou o mesmo `name` no mesmo form ou raiz), este incluído. */
  private members(): ArkRadio[] {
    const root = this.resolveGroupRoot();
    if (!root) return [this];
    return ArkRadio.membersOf(root, this.name);
  }

  private uncheckSiblings(): void {
    for (const radio of this.members()) {
      if (radio !== this && radio.checked) radio.checked = false;
    }
  }

  // O navegador devolve o input oculto ao `defaultChecked` depois do evento `reset`, sem avisar; o rádio desenhado
  // segue junto, sem `change`. Só um rádio com `name` participa do formulário, e dentro de um ark-radio-group quem
  // devolve o estado é o grupo (um dono só, senão a ordem dos dois decidiria). Um rádio que o app marcou depois do `reset`
  // vale pelo grupo todo: devolver o inicial a outro o desmarcaria. Um reset cancelado não muda nada.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented) return;
      if (this.getAttribute("name") && !this.closest("ark-radio-group")) {
        const kept = writtenSince(event, this, "checked") || ArkRadio.chosenSince(event, this.members());
        if (!kept) this.restoreDefault();
      }
      if (this.inputEl) this.inputEl.checked = this.checked;
    }, 0);
  };

  /** Se o app marcou um destes rádios depois do começo do `reset`. */
  static chosenSince(event: Event, radios: ArkRadio[]): boolean {
    return radios.some((radio) => radio.checked && writtenSince(event, radio, "checked"));
  }

  /** Volta ao `defaultChecked` (o dado pelo app, senão o do primeiro connect), sem `change`; nada antes de conectar. */
  private restoreDefault(): void {
    if (this.explicitDefaultChecked === null && this.firstChecked === null) return;
    // Com dois rádios marcados no HTML vale o último, como no nativo: a volta do primeiro não conta como escolha do app.
    withoutNoting(() => {
      this.checked = this.defaultChecked;
    });
  }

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

  /** O ark-radio-group devolve cada rádio ao estado do HTML num `reset` sem `value` próprio para restaurar. */
  static restoreDefault(radio: ArkRadio): void {
    radio.restoreDefault();
  }

  // Um único tab stop por grupo: o marcado, ou o primeiro habilitado quando nenhum está.
  private static syncGroup(group: ArkRadio[]): void {
    const enabled = group.filter((radio) => !radio.isDisabled());
    const stop = enabled.find((radio) => radio.checked) ?? enabled[0] ?? null;
    for (const radio of group) {
      if (radio.boxEl) radio.boxEl.tabIndex = radio === stop ? 0 : -1;
    }
  }

  private syncTabStops(): void {
    ArkRadio.syncGroup(this.members());
  }

  // Setas movem o foco dentro do grupo e marcam a opção que o recebe (comportamento nativo), pulando as
  // desabilitadas e dando a volta.
  private move(step: 1 | -1): void {
    const enabled = this.members().filter((radio) => !radio.isDisabled());
    const index = enabled.indexOf(this);
    if (index < 0 || enabled.length < 2) return;
    const next = enabled[(index + step + enabled.length) % enabled.length];
    next.focus();
    next.select();
  }

  // --- Interação ---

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
    // Pelo caminho do evento, como no ark-checkbox: um nó clicado que o redesenho tira do DOM continua nele.
    const path = event.composedPath();
    if (path.includes(this.boxEl) || (this.labelEl !== null && path.includes(this.labelEl))) return;
    if (clickOnInnerControl(event, this)) return;
    if (this.isDisabled()) return;
    this.boxEl.focus();
    this.select();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        event.preventDefault();
        this.move(1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        event.preventDefault();
        this.move(-1);
        break;
      case "Enter":
        // Enter não marca um radio; só Espaço (o clique nativo do botão).
        event.preventDefault();
        break;
    }
  };

  // --- Aparência ---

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

  private getPalette(intent: ArkIntent): ArkRadioPalette {
    const palettes: Record<ArkIntent, ArkRadioPalette> = {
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

  // Mesmas caixas do ark-checkbox, redondas, com o ponto a cerca de 40%.
  private getSizing(): ArkRadioSizing {
    const size = normalizeSize(this.getAttribute("size"));
    const sizes: Record<ArkSize, ArkRadioSizing> = {
      xs: { box: "ark:h-3.5 ark:w-3.5", dot: "ark:h-1.5 ark:w-1.5", label: "ark:text-xs", helper: "ark:text-2xs" },
      sm: { box: "ark:h-4 ark:w-4", dot: "ark:h-1.5 ark:w-1.5", label: "ark:text-sm", helper: "ark:text-xs" },
      md: { box: "ark:h-5 ark:w-5", dot: "ark:h-2 ark:w-2", label: "ark:text-sm", helper: "ark:text-xs" },
      lg: { box: "ark:h-6 ark:w-6", dot: "ark:h-2.5 ark:w-2.5", label: "ark:text-base", helper: "ark:text-sm" },
      xl: { box: "ark:h-7 ark:w-7", dot: "ark:h-3 ark:w-3", label: "ark:text-lg", helper: "ark:text-base" }
    };
    return sizes[size];
  }

  private render(): void {
    const box = document.createElement("button");
    box.type = "button";
    box.setAttribute("role", "radio");
    box.setAttribute("data-ark-chrome", "box");
    box.id = `ark-radio-${++nextId}`;
    box.addEventListener("click", () => this.select());
    box.addEventListener("keydown", this.handleKeydown);

    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    box.appendChild(dot);

    // Radio oculto para participação em formulários: o name agrupa nativamente.
    const input = document.createElement("input");
    input.type = "radio";
    input.hidden = true;
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");
    input.setAttribute("data-ark-chrome", "input");

    // A opção vem antes do input: um <label> do app em volta do host rotula o primeiro controle rotulável.
    this.prepend(box, input);

    this.boxEl = box;
    this.dotEl = dot;
    this.inputEl = input;
  }

  private syncLabel(sizing: ArkRadioSizing): void {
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
    this.labelEl.textContent = text;
    this.labelEl.className = [
      "ark:col-start-2 ark:min-w-0 ark:cursor-[inherit] ark:select-none ark:text-fg",
      sizing.label
    ].join(" ");
  }

  // Dica própria: um <span> depois do rótulo, só enquanto `helper` existir, que descreve a opção por aria-describedby.
  // Com ela o host vira grid (updateAppearance): a opção na primeira coluna, rótulo e dica empilhados na segunda.
  private syncHelper(sizing: ArkRadioSizing, phrase: boolean, onSoft: boolean): void {
    if (!this.boxEl) return;
    const described = idsOf(this, "aria-describedby");
    const text = this.getAttribute("helper");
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
      onSoft ? "ark:text-fg-soft" : "ark:text-fg-muted",
      sizing.helper
    ]
      .filter(Boolean)
      .join(" ");
    writeIds(this.boxEl, "aria-describedby", [this.helperEl.id, ...described]);
  }

  // Nome acessível da opção, na ordem do ark-checkbox: o aria-labelledby do host, o rótulo próprio, aria-label, os
  // filhos.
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
    if (byChildren && !this.id) this.id = `ark-radio-${++nextId}-host`;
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

  private syncDot(checked: boolean, sizing: ArkRadioSizing): void {
    if (!this.dotEl) return;
    const animate = this.dotShown === false && checked;
    this.dotEl.className = [
      "ark:rounded-full ark:bg-current ark:forced-colors:bg-[ButtonText]",
      sizing.dot,
      checked ? "ark:block" : "ark:hidden",
      animate ? "ark-animate-scale-in" : ""
    ]
      .join(" ")
      .trim();
    this.dotShown = checked;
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

    const palette = this.getPalette(this.getIntent());
    const sizing = this.getSizing();
    const checked = this.checked;
    const disabled = this.disabled;
    const card = choiceVariant(this) === "card";
    const withHelper = this.hasAttribute("helper");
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
    // `variant="card"`: um cartão com borda, marcado pelo intent; o `helper` é a descrição na segunda linha.
    const host = card
      ? choiceCardClasses(this.getIntent(), checked, withHelper, phrase?.host)
      : `${layout} ark:cursor-pointer ark:items-center ark:align-middle ark:has-disabled:cursor-not-allowed ark:has-disabled:opacity-50`;
    // Uma palavra mais larga que a tela quebra: no rótulo próprio, na dica, na frase e num elemento só do app. Nas
    // outras linhas (ícone e texto) nenhum item encolhe, e um host mais estreito só deixaria o texto fora dele.
    const breaks = content !== "row" || withHelper ? " ark:max-w-full ark:break-words" : "";
    this.applyOwnClasses(`${host}${breaks}${content === "element" ? " ark:*:min-w-0" : ""}`.split(" "));

    this.boxEl.className = [
      "ark:col-start-1 ark:row-start-1 ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:items-center ark:justify-center ark:rounded-full ark:border ark:outline-none ark:transition-colors ark:duration-(--ark-duration-quick) ark:ease-(--ark-ease-out) ark:focus-visible:ring-2 ark:focus-visible:ring-offset-2 ark:ring-offset-surface ark:disabled:cursor-not-allowed",
      palette.ring,
      sizing.box,
      checked ? palette.on : "ark:border-border-strong ark:bg-surface ark:text-transparent ark:hover:bg-surface-muted",
      phrase?.box
    ]
      .filter(Boolean)
      .join(" ");
    this.boxEl.setAttribute("aria-checked", checked ? "true" : "false");
    this.boxEl.disabled = disabled;

    this.syncDot(checked, sizing);
    this.syncLabel(sizing);
    this.syncHelper(sizing, phrase !== null, card && checked);
    this.syncName();

    this.inputEl.defaultChecked = this.defaultChecked ?? checked;
    this.inputEl.checked = checked;
    this.inputEl.disabled = disabled;
    this.inputEl.name = this.name;
    this.inputEl.value = this.value;

    applyTestHooks(this, "radio", this.boxEl);
    applyTestHooks(this, "radio", this.dotEl as Element, "dot");
    applyTestHooks(this, "radio", this.inputEl, "input");
    if (this.labelEl) applyTestHooks(this, "radio", this.labelEl, "label");
    if (this.helperEl) applyTestHooks(this, "radio", this.helperEl, "helper");
  }
}

export default ArkRadio;
