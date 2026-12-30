import { type ArkIntent, type ArkSize, coerceBooleanAttr } from "@tooark/core";
import { childrenText, clickOnInnerControl, labelContent, observeLabel, PHRASE_ICONS } from "./choice-label";
import { idsOf, noteError, writeIds } from "./field-state";
import { HTMLElementBase } from "./html-element-base";
import { NativeRefusal } from "./native-refusal";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { noteAttributeWrite, notePropertyWrite, trackInitialState, writtenSince } from "./reset-state";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeSize } from "./valid-values";

type ArkSwitchPalette = {
  focusRing: string;
  onTrack: string;
  thumbOn: string;
  iconOn: string;
  labelOn: string;
};

type ArkSwitchSizing = {
  track: string;
  trackLabels: string;
  /** A altura e a largura do trilho, para uma frase no rótulo reservar o lugar dele. */
  room: string;
  roomLabels: string;
  thumb: string;
  translate: string;
  translateLabels: string;
  icon: string;
  label: string;
  helper: string;
};

const CHECK_SVG =
  '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5l2.5 2.5 4.5-5"></path></svg>';
const CROSS_SVG =
  '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9"></path></svg>';

/** Contador para o id gerado do host, que o `aria-labelledby` do trilho referencia quando os filhos são o rótulo. */
let nextId = 0;

/**
 * Interruptor liga/desliga com trilho e polegar. O trilho é um <button>
 * `role="switch"`; um checkbox oculto espelha o estado para o formulário,
 * submetendo `name`/`value` apenas quando marcado. Tem tabela de proporções
 * própria, em vez da escala de altura dos demais controles. Nome acessível:
 * `aria-label`, senão `label`, senão os filhos do usuário, que viram rótulo
 * visível (opt-in por construção): o host passa a ser uma linha com o trilho
 * antes do texto (depois com `label-position="start"`), e um clique no texto
 * alterna, como num `<label>`. `helper` acrescenta uma dica, empilhada sob o
 * rótulo, que descreve o trilho por aria-describedby, e `error-message` entra
 * no lugar dela. `required` barra o envio do formulário enquanto desligado,
 * como no ark-checkbox.
 */
export class ArkSwitch extends HTMLElementBase {
  static readonly tagName = "ark-switch";

  private trackEl: HTMLButtonElement | null = null;
  private thumbEl: HTMLSpanElement | null = null;
  private labelOnEl: HTMLSpanElement | null = null;
  private labelOffEl: HTMLSpanElement | null = null;
  private inputEl: HTMLInputElement | null = null;
  /** Um envio que parou no interruptor `required` desligado. */
  private refusal: NativeRefusal | null = null;
  /** Dica própria (atributo `helper`); só existe enquanto o atributo existir. */
  private helperEl: HTMLSpanElement | null = null;
  private observer: MutationObserver | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  /** `checked` do HTML ao conectar pela primeira vez: o estado a que um `reset` do formulário volta. */
  /** O `checked` do primeiro connect: o padrão do `reset` quando o app não dá um `defaultChecked`. */
  private firstChecked: boolean | null = null;
  /** O `defaultChecked` dado pelo app (`null` = não dado). */
  private explicitDefaultChecked: boolean | null = null;
  private resetForm: HTMLFormElement | null = null;
  /** Trilho, input oculto e texto de apoio voltam ao fim quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ end: [this.trackEl, this.inputEl, this.helperEl] }));

  static get observedAttributes(): string[] {
    return [
      "checked",
      "disabled",
      "size",
      "intent",
      "theme",
      "color",
      "labels",
      "label-on",
      "label-off",
      "icons",
      "name",
      "value",
      "label",
      "aria-label",
      "aria-labelledby",
      "aria-describedby",
      "label-position",
      "helper",
      "required",
      "error",
      "error-message",
      "announce-error",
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
    if (!this.trackEl) {
      this.render();
    }
    // Filhos que chegam depois (frameworks) passam a ser o rótulo, e os que saem deixam de ser.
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

  // O navegador devolve o input oculto ao `defaultChecked` depois do evento `reset`, sem avisar; o trilho segue
  // junto, sem `change`. Só um controle com `name` participa do formulário; um reset cancelado não muda nada.
  // Sem `name`, ou com um valor que o app gravou depois do `reset`, o trilho fica como está e o input oculto volta a
  // acompanhá-lo. A mensagem de um envio recusado sai.
  private readonly handleFormReset = (event: Event): void => {
    setTimeout(() => {
      if (event.defaultPrevented) return;
      if (this.getAttribute("name") && !writtenSince(event, this, "checked")) this.checked = this.defaultChecked;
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
    if (!this.trackEl) return;
    this.updateAppearance();
  }

  get checked(): boolean {
    return this.hasAttribute("checked");
  }

  set checked(value: boolean | string | null | undefined) {
    notePropertyWrite(this, "checked");
    if (coerceBooleanAttr(value)) {
      this.setAttribute("checked", "");
    } else {
      this.removeAttribute("checked");
    }
  }

  /** Cobre o atributo e o `<fieldset disabled>`, que desabilita o trilho nativamente. */
  private isDisabled(): boolean {
    return this.trackEl ? this.trackEl.matches(":disabled") : this.hasAttribute("disabled");
  }

  /** Alterna o estado como um clique e emite `change`. Desabilitado, também por um fieldset, não faz nada. */
  toggle(): void {
    if (this.isDisabled()) return;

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
    this.trackEl?.focus(options);
  }

  // Clique nos filhos do usuário (o rótulo visível) alterna, como um <label>. O trilho já alterna sozinho; um
  // controle ou link dentro do rótulo fica com o próprio comportamento.
  private readonly handleHostClick = (event: MouseEvent): void => {
    if (!this.trackEl) return;
    const target = event.target as HTMLElement | null;
    // Pelo caminho do evento, como no ark-checkbox: um nó clicado que o redesenho tira do DOM continua nele.
    if (!target || event.composedPath().includes(this.trackEl)) return;
    if (clickOnInnerControl(event, this)) return;
    if (this.hasAttribute("disabled")) return;
    this.trackEl.focus();
    this.toggle();
  };

  /** Filhos do usuário com conteúdo (texto ou elemento), que viram o rótulo visível. */
  private hasLabelChildren(): boolean {
    return Array.from(this.childNodes).some(
      (node) =>
        node !== this.trackEl &&
        node !== this.inputEl &&
        node !== this.helperEl &&
        ((node.nodeType === Node.TEXT_NODE && (node.textContent || "").trim() !== "") ||
          node.nodeType === Node.ELEMENT_NODE)
    );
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

  private getPalette(intent: ArkIntent): ArkSwitchPalette {
    const palettes: Record<ArkIntent, ArkSwitchPalette> = {
      primary: {
        focusRing: "ark:focus-visible:ring-primary-ring",
        onTrack: "ark:bg-primary",
        thumbOn: "ark:bg-primary-fg",
        iconOn: "ark:text-primary",
        labelOn: "ark:text-primary-fg"
      },
      secondary: {
        focusRing: "ark:focus-visible:ring-secondary-ring",
        onTrack: "ark:bg-secondary",
        thumbOn: "ark:bg-secondary-fg",
        iconOn: "ark:text-secondary",
        labelOn: "ark:text-secondary-fg"
      },
      success: {
        focusRing: "ark:focus-visible:ring-success-ring",
        onTrack: "ark:bg-success",
        thumbOn: "ark:bg-success-fg",
        iconOn: "ark:text-success",
        labelOn: "ark:text-success-fg"
      },
      warning: {
        focusRing: "ark:focus-visible:ring-warning-ring",
        onTrack: "ark:bg-warning",
        thumbOn: "ark:bg-warning-fg",
        iconOn: "ark:text-warning",
        labelOn: "ark:text-warning-fg"
      },
      danger: {
        focusRing: "ark:focus-visible:ring-danger-ring",
        onTrack: "ark:bg-danger",
        thumbOn: "ark:bg-danger-fg",
        iconOn: "ark:text-danger",
        labelOn: "ark:text-danger-fg"
      },
      info: {
        focusRing: "ark:focus-visible:ring-info-ring",
        onTrack: "ark:bg-info",
        thumbOn: "ark:bg-info-fg",
        iconOn: "ark:text-info",
        labelOn: "ark:text-info-fg"
      },
      neutral: {
        focusRing: "ark:focus-visible:ring-neutral-ring",
        onTrack: "ark:bg-neutral",
        thumbOn: "ark:bg-neutral-fg",
        iconOn: "ark:text-neutral",
        labelOn: "ark:text-neutral-fg"
      }
    };

    return palettes[intent];
  }

  private getSizing(): ArkSwitchSizing {
    const size = normalizeSize(this.getAttribute("size"));

    const sizes: Record<ArkSize, ArkSwitchSizing> = {
      xs: {
        track: "ark:h-3.5 ark:w-6",
        trackLabels: "ark:h-3.5 ark:w-10",
        room: "ark:[--ark-switch-h:0.875rem] ark:[--ark-switch-w:1.5rem]",
        roomLabels: "ark:[--ark-switch-h:0.875rem] ark:[--ark-switch-w:2.5rem]",
        thumb: "ark:h-2.5 ark:w-2.5",
        translate: "ark:translate-x-2.5",
        translateLabels: "ark:translate-x-[1.625rem]",
        icon: "ark:h-1.5 ark:w-1.5",
        label: "ark:text-[6px]",
        helper: "ark:text-2xs"
      },
      sm: {
        track: "ark:h-4 ark:w-7",
        trackLabels: "ark:h-4 ark:w-12",
        room: "ark:[--ark-switch-h:1rem] ark:[--ark-switch-w:1.75rem]",
        roomLabels: "ark:[--ark-switch-h:1rem] ark:[--ark-switch-w:3rem]",
        thumb: "ark:h-3 ark:w-3",
        translate: "ark:translate-x-3",
        translateLabels: "ark:translate-x-8",
        icon: "ark:h-2 ark:w-2",
        label: "ark:text-[7px]",
        helper: "ark:text-xs"
      },
      md: {
        track: "ark:h-6 ark:w-11",
        trackLabels: "ark:h-6 ark:w-16",
        room: "ark:[--ark-switch-h:1.5rem] ark:[--ark-switch-w:2.75rem]",
        roomLabels: "ark:[--ark-switch-h:1.5rem] ark:[--ark-switch-w:4rem]",
        thumb: "ark:h-5 ark:w-5",
        translate: "ark:translate-x-5",
        translateLabels: "ark:translate-x-10",
        icon: "ark:h-2.5 ark:w-2.5",
        label: "ark:text-[9px]",
        helper: "ark:text-xs"
      },
      lg: {
        track: "ark:h-7 ark:w-12",
        trackLabels: "ark:h-7 ark:w-20",
        room: "ark:[--ark-switch-h:1.75rem] ark:[--ark-switch-w:3rem]",
        roomLabels: "ark:[--ark-switch-h:1.75rem] ark:[--ark-switch-w:5rem]",
        thumb: "ark:h-6 ark:w-6",
        translate: "ark:translate-x-5",
        translateLabels: "ark:translate-x-[3.25rem]",
        icon: "ark:h-3 ark:w-3",
        label: "ark:text-[11px]",
        helper: "ark:text-sm"
      },
      xl: {
        track: "ark:h-8 ark:w-14",
        trackLabels: "ark:h-8 ark:w-24",
        room: "ark:[--ark-switch-h:2rem] ark:[--ark-switch-w:3.5rem]",
        roomLabels: "ark:[--ark-switch-h:2rem] ark:[--ark-switch-w:6rem]",
        thumb: "ark:h-7 ark:w-7",
        translate: "ark:translate-x-6",
        translateLabels: "ark:translate-x-16",
        icon: "ark:h-3.5 ark:w-3.5",
        label: "ark:text-xs",
        helper: "ark:text-base"
      }
    };

    return sizes[size];
  }

  private render(): void {
    const track = document.createElement("button");
    track.type = "button";
    track.setAttribute("part", "switch");
    track.setAttribute("role", "switch");
    track.addEventListener("click", () => this.toggle());

    const labelOn = document.createElement("span");
    labelOn.setAttribute("part", "label-on");
    labelOn.setAttribute("aria-hidden", "true");

    const labelOff = document.createElement("span");
    labelOff.setAttribute("part", "label-off");
    labelOff.setAttribute("aria-hidden", "true");

    const thumb = document.createElement("span");
    thumb.setAttribute("part", "thumb");
    thumb.setAttribute("aria-hidden", "true");

    // Checkbox oculto para participação em formulários (submete quando checked).
    const input = document.createElement("input");
    input.type = "checkbox";
    input.hidden = true;
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");

    track.appendChild(labelOn);
    track.appendChild(labelOff);
    track.appendChild(thumb);
    this.appendChild(track);
    this.appendChild(input);

    this.refusal = new NativeRefusal(input, track, () => this.updateAppearance());
    this.trackEl = track;
    this.thumbEl = thumb;
    this.labelOnEl = labelOn;
    this.labelOffEl = labelOff;
    this.inputEl = input;
  }

  private updateAppearance(): void {
    if (!this.trackEl || !this.thumbEl || !this.labelOnEl || !this.labelOffEl || !this.inputEl) return;

    const checked = this.checked;
    const disabled = this.hasAttribute("disabled");
    const required = this.hasAttribute("required");

    // Antes do desenho: a mensagem de um envio recusado é a do input, e some quando ele passa a valer.
    this.inputEl.defaultChecked = this.defaultChecked ?? checked;
    this.inputEl.checked = checked;
    this.inputEl.disabled = disabled;
    this.inputEl.name = this.getAttribute("name") || "";
    this.inputEl.value = this.getAttribute("value") || "on";
    this.refusal?.require(required);
    const appError = this.getAttribute("error-message") || "";
    const errorMessage = appError || this.refusal?.message() || "";
    const error = this.hasAttribute("error") || errorMessage !== "";

    const palette = this.getPalette(error ? "danger" : this.getIntent());
    const sizing = this.getSizing();
    const labels = this.hasAttribute("labels");
    const icons = this.hasAttribute("icons");
    const color = this.getAttribute("color")?.trim();

    const offTrack = "ark:bg-muted";
    // fg-soft sobre o trilho desligado: fg-muted dava 3,2:1 num texto de 9 px (WCAG 1.4.3 pede 4,5:1).
    const labelOffColor = "ark:text-fg-soft";
    // Rótulo antes do trilho (`label-position="start"`, a linha de uma tela de configurações); o padrão é depois.
    const start = (this.getAttribute("label-position") || "").toLowerCase() === "start";
    const content = labelContent(this, [this.trackEl, this.inputEl, this.helperEl]);
    const phrase = content === "phrase";
    const helper = this.syncHelper(sizing, start, phrase, errorMessage);

    this.trackEl.className = [
      phrase ? "ark:absolute" : "ark:relative",
      start ? "ark:order-last" : "ark:order-first",
      "ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:items-center ark:rounded-full ark:border-2 ark:transition-colors ark:focus:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-offset-2 ark:ring-offset-surface ark:disabled:cursor-not-allowed ark:disabled:opacity-50",
      // Nas cores forçadas toda borda aparece, da mesma cor: o tracejado diz o erro sem mudar a medida do trilho. Com ele
      // ligado, a borda e o fundo têm a cor de destaque do sistema, e o fundo para antes dela para o tracejado aparecer.
      error
        ? "ark:border-danger ark:forced-colors:border-dashed ark:forced-colors:bg-clip-padding"
        : "ark:border-transparent",
      palette.focusRing,
      labels ? sizing.trackLabels : sizing.track,
      checked ? `${palette.onTrack} ark:forced-selected` : offTrack,
      // Com a dica o host é grid: o trilho na primeira linha, na coluna do lado escolhido.
      helper ? (start ? "ark:col-start-2 ark:row-start-1" : "ark:col-start-1 ark:row-start-1") : "",
      // Ao lado de uma frase ele fica no meio da altura, como na linha; com a dica, na altura da primeira linha.
      phrase ? (start ? "ark:end-0" : "ark:start-0") : "",
      phrase ? (helper ? "ark:top-[max(0px,calc((1lh-var(--ark-switch-h))/2))]" : "ark:inset-y-0 ark:my-auto") : ""
    ]
      .filter(Boolean)
      .join(" ");

    this.trackEl.setAttribute("aria-checked", checked ? "true" : "false");
    reflectAttr(this.trackEl, "aria-required", required ? "true" : null);
    reflectAttr(this.trackEl, "aria-invalid", error ? "true" : null);
    this.trackEl.disabled = disabled;
    this.trackEl.style.backgroundColor = checked && color ? color : "";

    // Nome: o que o app apontou no aria-labelledby do host, senão aria-label, senão label; sem nenhum, os filhos do
    // usuário, por aria-labelledby no host (com id gerado).
    const pointed = idsOf(this, "aria-labelledby");
    const label = pointed.length > 0 ? null : this.getAttribute("aria-label") || this.getAttribute("label");
    const childLabel = this.hasLabelChildren();
    const byChildren = pointed.length === 0 && !label && childLabel;
    if (byChildren && !this.id) this.id = `ark-switch-${++nextId}-host`;
    reflectAttr(this.trackEl, "aria-label", label || null);
    writeIds(this.trackEl, "aria-labelledby", byChildren ? [this.id] : pointed);
    // Nomeado pelo host, o trilho levaria a dica no nome: ela sai da árvore e segue como descrição (aria-describedby
    // alcança nós ocultos), como no ark-checkbox.
    if (helper) {
      if (idsOf(this.trackEl, "aria-labelledby").includes(this.id)) {
        helper.setAttribute("aria-hidden", "true");
      } else {
        helper.removeAttribute("aria-hidden");
      }
    }

    // Com rótulo visível o host vira uma linha (trilho primeiro, pela ordem do flex, sem mover nós) que responde ao
    // clique, e com a dica uma grid de duas colunas (trilho numa, rótulo e dica empilhados na outra; os filhos do
    // usuário vão para a coluna do texto pelo components.css). Sem filhos e sem dica, nenhuma classe no host.
    const cursor = disabled ? "ark:cursor-not-allowed" : "ark:cursor-pointer";
    // O input de um `required` fica por cima do trilho, fora do fluxo: é o host que o segura.
    const anchor = required ? ["ark:relative"] : [];
    // Uma frase (texto com um link) corre como texto, com o lugar do trilho reservado ao lado. Como no ark-checkbox, a
    // reserva é `!important`, porque o trilho depende dela, e `items-center` e `gap` só agem se o app devolver o flex.
    if (phrase) {
      this.applyOwnClasses(
        [
          "ark:relative ark:inline-block ark:items-center ark:gap-2 ark:max-w-full ark:break-words ark:select-none ark:min-h-(--ark-switch-h)",
          PHRASE_ICONS,
          labels ? sizing.roomLabels : sizing.room,
          start ? "ark:pe-[calc(var(--ark-switch-w)+0.5rem)]!" : "ark:ps-[calc(var(--ark-switch-w)+0.5rem)]!",
          helper ? "ark:pt-[max(0px,calc((var(--ark-switch-h)-1lh)/2))]" : "ark:content-center",
          cursor
        ]
          .join(" ")
          .split(" ")
      );
    } else if (helper) {
      this.applyOwnClasses([
        "ark:inline-grid",
        start ? "ark:grid-cols-[minmax(0,1fr)_auto]" : "ark:grid-cols-[auto_minmax(0,1fr)]",
        "ark:content-start",
        "ark:max-w-full",
        "ark:break-words",
        "ark:items-center",
        "ark:gap-x-2",
        "ark:gap-y-0.5",
        "ark:select-none",
        cursor,
        ...anchor
      ]);
    } else if (childLabel) {
      // Com o rótulo antes, numa linha esticada (w-full) o trilho vai para a ponta.
      this.applyOwnClasses(
        ["ark:inline-flex", "ark:items-center", "ark:gap-2", "ark:select-none", cursor].concat(
          start ? ["ark:justify-between"] : [],
          // Num elemento só, uma palavra mais larga que a tela quebra.
          content === "element" ? ["ark:max-w-full", "ark:break-words", "ark:*:min-w-0"] : [],
          anchor
        )
      );
    } else {
      this.applyOwnClasses(anchor);
    }

    this.thumbEl.className = [
      "ark:pointer-events-none ark:inline-flex ark:items-center ark:justify-center ark:rounded-full ark:shadow ark:transition-transform",
      sizing.thumb,
      // Nas cores forçadas a alça e o ícone trocam de cor entre si, no par do botão ou no da seleção.
      checked
        ? `${palette.thumbOn} ark:forced-colors:bg-[HighlightText]`
        : "ark:bg-white ark:forced-colors:bg-[ButtonText]",
      checked
        ? `${palette.iconOn} ark:forced-colors:text-[Highlight]!`
        : "ark:text-fg-placeholder ark:forced-colors:text-[ButtonFace]",
      checked ? (labels ? sizing.translateLabels : sizing.translate) : "ark:translate-x-0"
    ].join(" ");
    this.thumbEl.style.color = checked && color ? color : "";

    if (icons) {
      const svg = checked ? CHECK_SVG : CROSS_SVG;
      if (this.thumbEl.dataset.icon !== (checked ? "check" : "cross")) {
        this.thumbEl.innerHTML = svg.replace("<svg ", `<svg class="${sizing.icon}" `);
        this.thumbEl.dataset.icon = checked ? "check" : "cross";
      } else {
        const svgEl = this.thumbEl.querySelector("svg");
        if (svgEl) svgEl.setAttribute("class", sizing.icon);
      }
    } else if (this.thumbEl.dataset.icon) {
      this.thumbEl.innerHTML = "";
      delete this.thumbEl.dataset.icon;
    }

    const labelBase =
      "ark:pointer-events-none ark:absolute ark:top-0 ark:flex ark:h-full ark:items-center ark:font-bold ark:uppercase ark:tracking-wide ark:transition-opacity ark:select-none";
    this.labelOnEl.className = [
      labelBase,
      "ark:left-0 ark:pl-2",
      sizing.label,
      palette.labelOn,
      "ark:forced-colors:text-[HighlightText]",
      labels && checked ? "ark:opacity-100" : "ark:opacity-0"
    ].join(" ");
    this.labelOffEl.className = [
      labelBase,
      "ark:right-0 ark:pr-2",
      sizing.label,
      labelOffColor,
      labels && !checked ? "ark:opacity-100" : "ark:opacity-0"
    ].join(" ");
    this.labelOnEl.textContent = this.getAttribute("label-on") || "ON";
    this.labelOffEl.textContent = this.getAttribute("label-off") || "OFF";

    noteError(this, appError, () => childrenText(this, [this.trackEl, this.inputEl, this.helperEl]));

    applyTestHooks(this, "switch", this.trackEl);
    applyTestHooks(this, "switch", this.thumbEl, "thumb");
    applyTestHooks(this, "switch", this.labelOnEl, "label-on");
    applyTestHooks(this, "switch", this.labelOffEl, "label-off");
    applyTestHooks(this, "switch", this.inputEl, "input");
    if (this.helperEl) applyTestHooks(this, "switch", this.helperEl, errorMessage ? "error" : "helper");
  }

  // Dica própria, ou o erro no lugar dela: um <span> no fim do host, só enquanto houver texto, que descreve o trilho
  // por aria-describedby; devolve o nó (ou null). `order: 1` a mantém depois de um rótulo que um framework acrescente
  // depois.
  private syncHelper(
    sizing: ArkSwitchSizing,
    start: boolean,
    phrase: boolean,
    errorMessage: string
  ): HTMLSpanElement | null {
    if (!this.trackEl) return null;
    const described = idsOf(this, "aria-describedby");
    const text = errorMessage || this.getAttribute("helper");
    if (!text) {
      this.helperEl?.remove();
      this.helperEl = null;
      writeIds(this.trackEl, "aria-describedby", described);
      return null;
    }
    if (!this.helperEl) {
      const helper = document.createElement("span");
      helper.setAttribute("data-ark-chrome", "helper");
      helper.id = `ark-switch-${++nextId}-helper`;
      this.appendChild(helper);
      this.helperEl = helper;
    }
    if (this.helperEl.textContent !== text) this.helperEl.textContent = text;
    // Com uma frase o host não é grid, e a dica é o bloco que vem depois do texto: precisa ser o último nó.
    if (phrase && this.lastChild !== this.helperEl) this.append(this.helperEl);
    this.helperEl.className = [
      start ? "ark:col-start-1" : "ark:col-start-2",
      "ark:order-1",
      errorMessage ? "ark:text-danger-soft-fg" : "ark:text-fg-muted",
      sizing.helper
    ]
      .concat(phrase ? ["ark:mt-0.5 ark:block"] : [])
      .join(" ");
    writeIds(this.trackEl, "aria-describedby", [this.helperEl.id, ...described]);
    return this.helperEl;
  }
}

export default ArkSwitch;
