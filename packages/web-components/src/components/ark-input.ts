import {
  type ArkInputType,
  type ArkIntent,
  type ArkLocale,
  type ArkRounded,
  type ArkSize,
  resolveLocale
} from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded, normalizeSize } from "./valid-values";

const INPUT_TYPES: ArkInputType[] = [
  "text",
  "password",
  "email",
  "number",
  "tel",
  "url",
  "search",
  "date",
  "time",
  "datetime-local"
];

/** Atributos do host espelhados no <input> nativo sem interpretação. */
const PASS_THROUGH_ATTRS = [
  "autocomplete",
  "autofocus",
  "inputmode",
  "maxlength",
  "minlength",
  "pattern",
  "min",
  "max",
  "step",
  "spellcheck",
  "list",
  "aria-label"
];

/** Ícones do botão de revelar senha (chrome próprio do componente). */
const EYE_SVG = `
  <svg class="ark:h-full ark:w-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>`;
const EYE_OFF_SVG = `
  <svg class="ark:h-full ark:w-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 3l18 18"></path>
    <path d="M10.6 10.6a3 3 0 0 0 4.2 4.2"></path>
    <path d="M9.9 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-3.2 4.2"></path>
    <path d="M6.6 6.6C3.8 8.5 2 12 2 12s3.5 7 10 7c1.5 0 2.9-.3 4.2-.9"></path>
  </svg>`;

let arkInputIdCounter = 0;

/**
 * Campo de texto padronizado da família Ark. Serve tanto de componente público
 * quanto de base visual para orquestradores (ark-datepicker etc.), que colocam
 * seus botões na área de sufixo (`slot="suffix"`) e acessam o campo nativo via
 * `inputElement`/`focus()`.
 *
 * Layout em grid no PRÓPRIO host (ver components.css): label, campo e mensagem
 * são criados pelo componente; os filhos `slot="prefix"` e `slot="suffix"` do
 * usuário ficam onde estão e são posicionados por CSS sobre as pontas do
 * campo — nada é movido, e o recuo do texto segue a largura deles. Com
 * `reveal` num campo de senha, o componente cria um botão de mostrar/ocultar
 * na ponta direita; enviar ou limpar o formulário esconde a senha de novo.
 * Atributos nativos como `maxlength` ou `inputmode` são espelhados no <input>
 * sem interpretação.
 */
export class ArkInput extends HTMLElementBase {
  static readonly tagName = "ark-input";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkInput & string)[] = [
    "disabled",
    "error",
    "readonly",
    "required",
    "reveal"
  ];

  /** Desabilita o controle e o tira do envio do formulário. */
  declare disabled: boolean;
  /** Estado de erro, sem mensagem. */
  declare error: boolean;
  /** Somente leitura: o valor não muda, mas o campo continua focável. */
  declare readonly: boolean;
  /** Campo obrigatório. */
  declare required: boolean;
  /** Botão de mostrar a senha, num campo de senha. */
  declare reveal: boolean;

  private inputEl: HTMLInputElement | null = null;
  /** O valor que a propriedade pôs no atributo, porque o <input> ainda não existia. */
  private earlyValue: string | null = null;
  private labelEl: HTMLLabelElement | null = null;
  private messageEl: HTMLParagraphElement | null = null;
  private revealEl: HTMLButtonElement | null = null;
  /** Rótulo, campo, mensagem e botão de revelar voltam ao fim quando o app troca o prefixo e o sufixo de uma vez. */
  private readonly ownNodes = new OwnNodes(this, () => ({
    end: [this.labelEl, this.inputEl, this.messageEl, this.revealEl]
  }));
  private observer: MutationObserver | null = null;
  /** Senha visível no momento (só com `reveal`). */
  private revealed = false;
  /** Formulário ouvido enquanto a senha está à mostra. */
  private watchedForm: HTMLFormElement | null = null;
  /** O que o app tinha no <input> e a senha à mostra substitui; `null` com ela escondida. */
  private hiddenAttrs: Record<string, string | null> | null = null;
  /** Prefixo e sufixo que o `affixObserver` mede. */
  private affixes: Record<"prefix" | "suffix", Element | null> = { prefix: null, suffix: null };
  private affixObserver: ResizeObserver | null = null;

  static get observedAttributes(): string[] {
    return [
      "type",
      "label",
      "placeholder",
      "value",
      "name",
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
      "reveal",
      "lang",
      "locale-json",
      "testid",
      ...PASS_THROUGH_ATTRS
    ];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.ownNodes.connect();
    if (!this.inputEl) {
      this.render();
      this.hideEarlySecret();
    }
    if (!this.observer) {
      // Prefixo/sufixo adicionado ou removido depois da montagem: recalcula o padding.
      this.observer = new MutationObserver(() => this.updateAppearance());
      this.observer.observe(this, { childList: true });
    }
    this.updateAppearance();
    // O autofocus nativo só vale no parse inicial da página; elementos criados depois precisam do focus().
    if (this.hasAttribute("autofocus")) this.inputEl?.focus();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    this.measureAffixes(null, null);
    this.watchForm(null);
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.inputEl) return;

    if (name === "value") {
      // O atributo é o valor padrão do campo, como no <input> nativo: um reset do formulário volta a ele.
      this.inputEl.defaultValue = newValue ?? "";
      this.writeValue(newValue ?? "");
      return;
    }

    this.updateAppearance();
  }

  /** O <input> nativo interno, para composição por outros componentes. */
  get inputElement(): HTMLInputElement | null {
    return this.inputEl;
  }

  get value(): string {
    return this.inputEl?.value ?? this.getAttribute("value") ?? "";
  }

  set value(next: string | null | undefined) {
    if (this.inputEl) {
      this.writeValue(String(next ?? ""));
    } else {
      reflectAttr(this, "value", next);
      this.earlyValue = this.getAttribute("value");
    }
  }

  // Um framework recria o elemento que volta à tela e grava `value` antes de o pôr na página. Sem o <input>, o valor fica
  // no atributo, e a senha que a pessoa tinha digitado aparecia no HTML. Aqui ela passa para o <input> e o atributo sai.
  // Um atributo escrito pelo app fica como está.
  private hideEarlySecret(): void {
    const value = this.earlyValue;
    this.earlyValue = null;
    const isPassword = this.getAttribute("type")?.toLowerCase() === "password";
    if (value === null || !isPassword || this.getAttribute("value") !== value) return;
    this.removeAttribute("value");
    this.writeValue(value);
  }

  // Só escreve um valor diferente do que o campo já tem, como o React e o Vue fazem no <input> nativo: o app que guarda o
  // texto no estado o devolve a cada tecla, e em `number` e nas datas o valor lido não é o texto na tela ("1." é lido
  // como 1, ou vazio no WebKit). Reescrever apagava o separador, ou a data incompleta, no meio da digitação.
  private writeValue(next: string): void {
    if (this.inputEl && this.inputEl.value !== next) this.inputEl.value = next;
  }

  focus(options?: FocusOptions): void {
    this.inputEl?.focus(options);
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

  private getSlotEl(name: "prefix" | "suffix"): HTMLElement | null {
    return this.querySelector<HTMLElement>(`:scope > [slot="${name}"]`);
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  private render(): void {
    const id = this.getAttribute("id") ? `${this.getAttribute("id")}-input` : `ark-input-${++arkInputIdCounter}`;

    const label = document.createElement("label");
    const input = document.createElement("input");
    input.id = id;
    input.defaultValue = this.getAttribute("value") ?? "";
    input.value = input.defaultValue;

    const message = document.createElement("p");

    // Ordem visual (label, campo, mensagem) vem das grid-areas em components.css;
    // por isso podem ir no fim, depois dos filhos do usuário, sem movê-los.
    this.appendChild(label);
    this.appendChild(input);
    this.appendChild(message);

    this.inputEl = input;
    this.labelEl = label;
    this.messageEl = message;
  }

  // Botão de mostrar/ocultar senha: criado só quando `reveal` vale, removido quando deixa de valer.
  private syncReveal(active: boolean, boxClasses: string): void {
    if (!active) {
      this.revealEl?.remove();
      this.revealEl = null;
      this.revealed = false;
      return;
    }

    if (!this.revealEl) {
      const button = document.createElement("button");
      button.type = "button";
      button.addEventListener("click", () => {
        this.revealed = !this.revealed;
        this.updateAppearance();
        this.inputEl?.focus();
      });
      this.appendChild(button);
      this.revealEl = button;
    }

    const loc = this.getLocale();
    const label = this.revealed ? loc.hidePassword : loc.showPassword;
    this.revealEl.className = [
      "ark:inline-flex ark:shrink-0 ark:cursor-pointer ark:items-center ark:justify-center ark:rounded-md ark:text-fg-muted ark:transition ark:hover:text-fg ark:focus:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-ring ark:disabled:cursor-not-allowed ark:disabled:opacity-50",
      boxClasses
    ].join(" ");
    this.revealEl.disabled = this.hasAttribute("disabled");
    // O nome já diz a ação: um `aria-pressed` junto dele se lê como "Ocultar senha, pressionado", o contrário.
    this.revealEl.setAttribute("aria-label", label);
    this.revealEl.title = label;
    this.revealEl.innerHTML = this.revealed ? EYE_OFF_SVG : EYE_SVG;
  }

  private readonly hidePassword = (): void => {
    this.revealed = false;
    this.updateAppearance();
  };

  // Enviar ou limpar o formulário esconde a senha: num app de página única ela ficava legível na tela, e depois de um
  // `reset` a próxima já aparecia enquanto era digitada. Na captura, para valer também quando o app para o evento.
  private watchForm(form: HTMLFormElement | null): void {
    if (form === this.watchedForm) return;
    for (const type of ["submit", "reset"]) {
      this.watchedForm?.removeEventListener(type, this.hidePassword, true);
      form?.addEventListener(type, this.hidePassword, true);
    }
    this.watchedForm = form;
  }

  // À mostra, a senha está num campo de texto comum: a correção automática do navegador passaria a mexer nela. Ao
  // esconder volta o que o app tinha no <input> (o `spellcheck` do host volta pelo espelho dos atributos).
  private syncRevealed(input: HTMLInputElement): void {
    if (this.revealed) {
      this.hiddenAttrs ??= {
        autocorrect: input.getAttribute("autocorrect"),
        autocapitalize: input.getAttribute("autocapitalize")
      };
      input.setAttribute("autocorrect", "off");
      input.setAttribute("autocapitalize", "off");
      input.setAttribute("spellcheck", "false");
    } else if (this.hiddenAttrs) {
      for (const [name, value] of Object.entries(this.hiddenAttrs)) reflectAttr(input, name, value);
      this.hiddenAttrs = null;
    }
    this.watchForm(this.revealed ? input.form : null);
  }

  // A largura de um prefixo ou sufixo de texto muda com o idioma e com o tamanho da letra: medida a cada mudança, vai
  // para o cálculo do recuo (ver updateAppearance). Sem ResizeObserver (jsdom) fica o recuo mínimo.
  private measureAffixes(prefix: Element | null, suffix: Element | null): void {
    if (prefix === this.affixes.prefix && suffix === this.affixes.suffix) return;
    this.affixes = { prefix, suffix };
    this.affixObserver?.disconnect();
    if (typeof ResizeObserver === "undefined") return;
    this.affixObserver ??= new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const width = target instanceof HTMLElement ? target.offsetWidth : target.getBoundingClientRect().width;
        const name = target === this.affixes.prefix ? "prefix" : "suffix";
        this.inputEl?.style.setProperty(`--ark-input-${name}`, `${width}px`);
      }
    });
    for (const [name, affix] of Object.entries(this.affixes)) {
      if (affix) {
        this.affixObserver.observe(affix, { box: "border-box" });
      } else {
        this.inputEl?.style.removeProperty(`--ark-input-${name}`);
      }
    }
  }

  private updateAppearance(): void {
    if (!this.inputEl || !this.labelEl || !this.messageEl) return;

    const intent = this.getIntent();
    // Decide pelo texto: um app que guarda a mensagem no estado grava "" enquanto não há erro.
    const errorMessage = this.getAttribute("error-message") || "";
    const error = this.hasAttribute("error") || errorMessage !== "";
    const prefixEl = this.getSlotEl("prefix");
    const suffixEl = this.getSlotEl("suffix");

    const rawType = (this.getAttribute("type") || "text").toLowerCase();
    const type = INPUT_TYPES.find((known) => known === rawType) ?? "text";
    const reveal = this.hasAttribute("reveal") && type === "password";
    if (!reveal) this.revealed = false;
    this.inputEl.type = reveal && this.revealed ? "text" : type;
    this.inputEl.placeholder = this.getAttribute("placeholder") || "";
    this.inputEl.name = this.getAttribute("name") || "";
    this.inputEl.disabled = this.hasAttribute("disabled");
    this.inputEl.required = this.hasAttribute("required");
    this.inputEl.readOnly = this.hasAttribute("readonly");

    for (const name of PASS_THROUGH_ATTRS) {
      const value = this.getAttribute(name);
      if (value === null) {
        this.inputEl.removeAttribute(name);
      } else {
        this.inputEl.setAttribute(name, value);
      }
    }
    this.syncRevealed(this.inputEl);

    // Altura do campo pelo token --ark-size-* (min-height), igual ao ark-button. `pad` é o recuo mínimo do texto numa
    // ponta, em passos da escala de espaçamento: vazia, com um ícone no prefixo ou no sufixo, com o botão de revelar e com
    // sufixo e botão. `gap` separa o texto de um prefixo ou sufixo mais largo; `revealOffset` afasta o sufixo do botão.
    const sizes: Record<
      ArkSize,
      {
        input: string;
        label: string;
        pad: { text: number; affix: number; reveal: number; both: number };
        gap: string;
        reveal: string;
        revealOffset: string;
      }
    > = {
      xs: {
        input: "ark:min-h-(--ark-size-xs) ark:px-2 ark:py-0.5 ark:text-xs",
        label: "ark:text-2xs",
        pad: { text: 2, affix: 7, reveal: 8, both: 12 },
        gap: "0.25rem",
        reveal: "ark:size-6 ark:p-1",
        revealOffset: "2rem"
      },
      sm: {
        input: "ark:min-h-(--ark-size-sm) ark:px-2.5 ark:py-1 ark:text-xs",
        label: "ark:text-2xs",
        pad: { text: 2.5, affix: 8, reveal: 8, both: 14 },
        gap: "0.25rem",
        reveal: "ark:size-6 ark:p-1",
        revealOffset: "2rem"
      },
      md: {
        input: "ark:min-h-(--ark-size-md) ark:px-3 ark:py-1.5 ark:text-sm",
        label: "ark:text-xs",
        pad: { text: 3, affix: 9, reveal: 9, both: 16 },
        gap: "0.5rem",
        reveal: "ark:size-6 ark:p-0.5",
        revealOffset: "2.25rem"
      },
      lg: {
        input: "ark:min-h-(--ark-size-lg) ark:px-4 ark:py-2 ark:text-base",
        label: "ark:text-sm",
        pad: { text: 4, affix: 10, reveal: 10, both: 20 },
        gap: "0.5rem",
        reveal: "ark:size-6 ark:p-0.5",
        revealOffset: "2.25rem"
      },
      xl: {
        input: "ark:min-h-(--ark-size-xl) ark:px-5 ark:py-2.5 ark:text-lg",
        label: "ark:text-base",
        pad: { text: 5, affix: 12, reveal: 12, both: 24 },
        gap: "0.5rem",
        reveal: "ark:size-7 ark:p-0.5",
        revealOffset: "2.5rem"
      }
    };
    const size = sizes[normalizeSize(this.getAttribute("size"))];

    this.syncReveal(reveal, size.reveal);
    if (reveal) {
      this.style.setProperty("--ark-input-reveal-offset", size.revealOffset);
    } else {
      this.style.removeProperty("--ark-input-reveal-offset");
    }

    // Recuo do texto em cada ponta: o mínimo do `size` ou, com um prefixo ou sufixo mais largo que um ícone, a largura
    // dele, a margem (components.css) e a folga. Num campo estreito demais para isso o texto ainda fica com 2rem. Vai por
    // variável, e não por `padding` inline, para uma regra do app sobre o <input> continuar valendo.
    this.measureAffixes(prefixEl, suffixEl);
    const steps = (count: number): string => `calc(var(--ark-spacing, 0.25rem) * ${count})`;
    const left = steps(prefixEl ? size.pad.affix : size.pad.text);
    const right = steps(
      suffixEl && reveal ? size.pad.both : suffixEl ? size.pad.affix : reveal ? size.pad.reveal : size.pad.text
    );
    const prefixRoom = prefixEl ? `(var(--ark-input-prefix, 0px) + 0.5rem + ${size.gap})` : "0px";
    const suffixMargin = reveal ? size.revealOffset : "0.5rem";
    const suffixRoom = suffixEl ? `(var(--ark-input-suffix, 0px) + ${suffixMargin} + ${size.gap})` : "0px";
    const setPad = (side: "left" | "right", value: string): void =>
      this.inputEl?.style.setProperty(`--ark-input-pad-${side}`, value);
    setPad("left", prefixEl ? `clamp(${left}, ${prefixRoom}, 100% - ${right} - 2rem)` : "");
    setPad(
      "right",
      suffixEl || reveal ? `clamp(${right}, ${suffixRoom}, 100% - max(${left}, ${prefixRoom}) - 2rem)` : ""
    );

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

    const surface = "ark:border-border-strong ark:bg-surface ark:text-fg ark:placeholder:text-fg-placeholder";
    const border = error ? "ark:border-danger" : "";

    this.inputEl.className = [
      "ark:w-full ark:min-w-0 ark:border ark:transition ark:focus:outline-none ark:focus:ring-2 ark:disabled:cursor-not-allowed ark:disabled:opacity-50",
      rounded,
      size.input,
      prefixEl ? "ark:pl-(--ark-input-pad-left)" : "",
      suffixEl || reveal ? "ark:pr-(--ark-input-pad-right)" : "",
      surface,
      border,
      focusRing
    ]
      .join(" ")
      .trim()
      .replace(/\s+/g, " ");

    // Label. Só é ligado ao campo com texto: um rótulo ligado e vazio vale como nome para o Chromium, que para nele e não
    // chega ao `placeholder`.
    const labelText = this.getAttribute("label") || "";
    if (labelText) {
      this.labelEl.htmlFor = this.inputEl.id;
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
      this.messageEl.id = this.messageEl.id || `${this.inputEl.id}-message`;
      this.inputEl.setAttribute("aria-describedby", this.messageEl.id);
    } else {
      this.inputEl.removeAttribute("aria-describedby");
    }
    this.inputEl.setAttribute("aria-invalid", error ? "true" : "false");

    applyTestHooks(this, "input", this.inputEl);
    applyTestHooks(this, "input", this.labelEl, "label");
    applyTestHooks(this, "input", this.messageEl, errorMessage ? "error" : "helper");
    if (prefixEl) applyTestHooks(this, "input", prefixEl, "prefix");
    if (suffixEl) applyTestHooks(this, "input", suffixEl, "suffix");
    if (this.revealEl) applyTestHooks(this, "input", this.revealEl, "reveal");
  }
}

export default ArkInput;
