import {
  type ArkButtonStatus,
  type ArkButtonType,
  type ArkIntent,
  type ArkRounded,
  type ArkSize,
  type ArkStyleVariant,
  announce,
  coerceBooleanAttr
} from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { clickOnKeys, isComposingKey } from "./key-press";
import { isRoutableClick, syncLinkTarget } from "./link-rule";
import { nativeFormElements, resetNativeForm, submitNativeForm } from "./native-form";
import { OwnNodes } from "./own-nodes";
import { OwnStyle } from "./own-style";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { normalizeRounded, normalizeSize } from "./valid-values";

/**
 * Paleta de cores do botão Ark.
 * Define as cores para os diferentes estados e variantes do botão.
 */
type ArkButtonPalette = {
  focusRing: string;
  solid: string;
  outline: string;
  ghost: string;
  soft: string;
};

/** SVG do spinner de carregamento: usa o preset `.ark-animate-spin` do core, isento de movimento reduzido. */
const SPINNER_SVG = `
  <svg class="ark:h-[1em] ark:w-[1em] ark-animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle class="ark:opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
    <path class="ark:opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
  </svg>`;

/** Glifos de status: entram com o preset `.ark-animate-fade-in` do core no lugar do spinner. */
const STATUS_SVG: Record<Exclude<ArkButtonStatus, "idle">, string> = {
  success: `
  <svg class="ark:h-[1em] ark:w-[1em] ark-animate-fade-in" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M4 10.5l4 4 8-9"></path>
  </svg>`,
  error: `
  <svg class="ark:h-[1em] ark:w-[1em] ark-animate-fade-in" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8"></circle>
    <path d="M10 6v4.5M10 13.5v.5"></path>
  </svg>`
};

let arkButtonIdCounter = 0;

/** Tipos de `<input>` em que o Enter submete o formulário (os campos que bloqueiam a submissão implícita no HTML). */
const IMPLICIT_SUBMIT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
  "number",
  "date",
  "month",
  "week",
  "time",
  "datetime-local"
]);

/**
 * Botão da família Ark.
 *
 * O PRÓPRIO host é o controle: recebe as classes, `role="button"`, foco,
 * teclado (Enter/Espaço) e participa de formulários via ElementInternals
 * (`type="submit"`/`"reset"`; o primeiro de submit é o botão padrão do Enter
 * nos campos do formulário). Nenhum filho do usuário é movido ou envolvido,
 * então frameworks que gerenciam os filhos (React, Vue, Angular) continuam
 * donos deles. Com `href`, um `<a>` "esticado" cobre o host, recebe o foco e
 * é nomeado pelo conteúdo do host (`aria-labelledby`); `download` passa ao
 * `<a>`, e um clique simples no link emite `ark-navigate` cancelável antes de
 * o navegador seguir o `href`, para um app SPA rotear, como no ark-nav-item.
 */
export class ArkButton extends HTMLElementBase {
  // `string`, e não o literal, para subclasses (ark-copy-button) redeclararem o próprio tag.
  static readonly tagName: string = "ark-button";
  /** Propriedades booleanas que o registro cria ou completa (boolean-props.ts). */
  static readonly booleanProps: readonly (keyof ArkButton & string)[] = ["fullWidth", "iconOnly", "softDisabled"];
  static readonly formAssociated = true;

  /** Ocupa a largura toda do contêiner. */
  declare fullWidth: boolean;
  /** Botão quadrado, para só um ícone; dê um `aria-label`. */
  declare iconOnly: boolean;

  private readonly internals: ElementInternals | null;
  private spinnerEl: HTMLSpanElement | null = null;
  /** Glifo de `status` (check ou alerta), nó próprio na frente do conteúdo; some sob `loading`. */
  private statusEl: HTMLSpanElement | null = null;
  private anchorEl: HTMLAnchorElement | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private formDisabled = false;
  /** Já está na página, com os atributos iniciais lidos: daqui em diante um `status` novo é um resultado. */
  private settled = false;
  /** As cores de `color` e `text-color`, gravadas no `style` do host. */
  private readonly ownStyle = new OwnStyle(this);

  /** Listener único de Enter no documento, instalado pelo primeiro botão conectado. */
  private static implicitSubmitInstalled = false;
  /** Spinner, ícone de status e link esticado voltam ao lugar quando um texto trocado pelo framework os apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({
    start: [this.spinnerEl, this.statusEl],
    end: [this.anchorEl]
  }));

  /**
   * Atributos observados pelo componente, a que ele reage em attributeChangedCallback.
   * @returns Array de nomes de atributos observados.
   */
  static get observedAttributes(): string[] {
    return [
      "disabled",
      "soft-disabled",
      "type",
      "variant",
      "size",
      "intent",
      "theme",
      "color",
      "text-color",
      "class",
      "tabindex",
      "rounded",
      "loading",
      "status",
      "status-label",
      "icon-only",
      "full-width",
      "href",
      "target",
      "download",
      "testid",
      // Com `href` a descrição passa ao <a>, que é quem recebe o foco (um ark-tooltip em volta a grava no host).
      "aria-describedby",
      // Gravados pelo ark-button-group nos botões colados (ver computeClasses).
      "data-ark-group-pos",
      "data-ark-group-dir"
    ];
  }

  /**
   * Inicializa uma nova instância do botão Ark.
   */
  constructor() {
    super();
    this.internals = typeof this.attachInternals === "function" ? this.attachInternals() : null;

    // Desabilitado/carregando: bloqueia o click na captura para listeners
    // externos no host não vazarem (o host não tem "disabled" nativo).
    this.addEventListener(
      "click",
      (event) => {
        if (this.isDisabled()) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      },
      { capture: true }
    );
    this.addEventListener("click", this.handleClick);
    this.addEventListener("keydown", this.handleKeydown);
    clickOnKeys(this, () => !this.anchorEl && !this.isDisabled());
  }

  /**
   * Chamado pelo navegador quando o elemento é adicionado ao DOM.
   */
  connectedCallback(): void {
    upgradeProperties(this);
    this.ownNodes.connect();
    ArkButton.installImplicitSubmit();
    this.updateAppearance();
    // Os atributos iniciais também podem chegar com o botão já na página (innerHTML, registro tardio, Angular): até o
    // fim do código em andamento eles são o estado de partida, e não um resultado a anunciar.
    queueMicrotask(() => {
      this.settled = this.isConnected;
    });
  }

  disconnectedCallback(): void {
    this.settled = false;
    this.ownNodes.disconnect();
  }

  /**
   * Chamado pelo navegador quando um atributo observado do elemento é alterado.
   * @param name Nome do atributo alterado.
   * @param oldValue Valor antigo do atributo.
   * @param newValue Novo valor do atributo.
   */
  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    // Se o atributo alterado for "class", reaplica apenas as classes próprias do componente.
    if (name === "class") {
      // Um framework pode reescrever o atributo class inteiro (React/Vue
      // setam `class` do zero): reaplica só as classes do próprio componente.
      if (!this.syncingClass) {
        this.applyOwnClasses(this.ownClasses);
      }

      return;
    }

    // Se o elemento ainda não estiver conectado ao DOM, não atualiza a aparência. Do `tabindex` só interessa a saída:
    // quando o app tira o dele, o do botão volta, e ele não some da ordem do Tab.
    if (!this.isConnected || (name === "tabindex" && newValue !== null)) {
      return;
    }

    // Status que vira success/error é anunciado ao leitor de tela pela live region única do core.
    if (name === "status" && newValue !== oldValue && this.settled) {
      this.announceStatus(newValue);
    }

    // Atualiza a aparência do botão quando qualquer outro atributo observado muda.
    this.updateAppearance();
  }

  /** Feedback do resultado: "success" ou "error" trocam o glifo; "idle" (ou ausente) não mostra nada. */
  get status(): ArkButtonStatus {
    const status = (this.getAttribute("status") || "").toLowerCase();
    return status === "success" || status === "error" ? status : "idle";
  }

  set status(value: ArkButtonStatus | null | undefined) {
    if (value === "success" || value === "error") {
      this.setAttribute("status", value);
    } else {
      this.removeAttribute("status");
    }
  }

  /** Texto anunciado ao leitor de tela quando o status vira success ou error. */
  get statusLabel(): string {
    return this.getAttribute("status-label") || "";
  }

  set statusLabel(value: string | null | undefined) {
    if (value) {
      this.setAttribute("status-label", value);
    } else {
      this.removeAttribute("status-label");
    }
  }

  // No microtask: um framework que troca `status` e `status-label` na mesma passada seta os dois antes.
  private announceStatus(next: string | null): void {
    const status = (next || "").toLowerCase();
    if (status !== "success" && status !== "error") return;
    queueMicrotask(() => {
      if (!this.isConnected || this.status !== status) return;
      const label = this.statusLabel;
      if (label) announce(label, status === "error" ? "assertive" : "polite");
    });
  }

  /**
   * Chamado pelo navegador quando um <fieldset disabled> ancestral muda.
   * @param disabled Indica se o <fieldset> ancestral está desabilitado.
   */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    this.updateAppearance();
  }

  /**
   * Indica se o botão está desabilitado.
   */
  get disabled(): boolean {
    return this.hasAttribute("disabled");
  }

  /**
   * Define se o botão está desabilitado.
   */
  set disabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled", coerceBooleanAttr(value));
  }

  /**
   * Desabilitado só para a ação (`soft-disabled`): continua no Tab e sob o ponteiro, com `aria-disabled`, para um
   * tooltip dizer o motivo; clique, Enter, Espaço e o envio do formulário seguem bloqueados.
   */
  get softDisabled(): boolean {
    return this.hasAttribute("soft-disabled");
  }

  set softDisabled(value: boolean | string | null | undefined) {
    this.toggleAttribute("soft-disabled", coerceBooleanAttr(value));
  }

  /**
   * Indica se o botão está em estado de carregamento.
   */
  get loading(): boolean {
    return this.hasAttribute("loading");
  }

  /**
   * Define se o botão está em estado de carregamento.
   */
  set loading(value: boolean | string | null | undefined) {
    this.toggleAttribute("loading", coerceBooleanAttr(value));
  }

  /**
   * Indica o tipo do botão.
   */
  get type(): ArkButtonType {
    const type = this.getAttribute("type");
    return type === "submit" || type === "reset" ? type : "button";
  }

  set type(value: ArkButtonType | null | undefined) {
    reflectAttr(this, "type", value);
  }

  /**
   * Formulário ao qual o botão pertence (via ElementInternals).
   */
  get form(): HTMLFormElement | null {
    return this.internals?.form ?? this.closest("form");
  }

  /**
   * Atribuir um id grava o atributo `form`, que associa o botão a um formulário de fora dele, como no
   * `<button form>` nativo; `null` ou `undefined` o removem. O React 19 atribui a prop como propriedade, e sem setter
   * a atribuição lançava.
   */
  set form(value: string | null | undefined) {
    reflectAttr(this, "form", value);
  }

  // --- Interação ---

  /**
   * Manipula o clique no botão, tratando submissão e reset de formulários.
   * @param event Evento de clique.
   */
  private readonly handleClick = (event: MouseEvent): void => {
    if (this.anchorEl) {
      this.handleLinkClick(event);
      return;
    }

    // Se o botão é do tipo "button", não faz nada.
    if (this.type === "button") {
      return;
    }

    // Obtém o formulário ao qual o botão pertence.
    const form = this.form;

    // Se não houver formulário, não faz nada.
    if (!form) {
      return;
    }

    // Submissão como ação padrão: só depois de todos os listeners (inclusive
    // os delegados na raiz, como os do React) terem tido a chance de
    // preventDefault(), igual a um <button type="submit"> nativo.
    window.setTimeout(() => {
      // Se o evento foi prevenido, não faz nada.
      if (event.defaultPrevented) {
        return;
      }

      // Executa a ação do botão com base no seu tipo.
      if (this.type === "reset") {
        resetNativeForm(form);
      } else {
        submitNativeForm(form);
      }
    }, 0);
  };

  // O navegador só reconhece como botão padrão do formulário um botão de submit nativo; um elemento form-associated
  // nunca entra na submissão implícita, e um formulário com dois campos (login) não enviava no Enter. Fase de bolha:
  // o Enter que um componente ou o app já cancelou fica com eles.
  private static installImplicitSubmit(): void {
    if (ArkButton.implicitSubmitInstalled) return;
    ArkButton.implicitSubmitInstalled = true;
    document.addEventListener("keydown", ArkButton.handleImplicitSubmit);
  }

  /** Enter num campo de texto do formulário clica o primeiro `ark-button` de submit, como o botão padrão nativo. */
  private static readonly handleImplicitSubmit = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" || event.defaultPrevented || isComposingKey(event)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const field = event.composedPath()[0];
    if (!(field instanceof HTMLInputElement) || !IMPLICIT_SUBMIT_TYPES.has(field.type) || !field.form) return;

    const button = ArkButton.defaultButton(field.form);
    if (!button) return;

    // Sem o preventDefault, um formulário de campo único ainda seria submetido pelo navegador: dois envios.
    event.preventDefault();

    // Botão padrão desabilitado (ou carregando) bloqueia a submissão implícita, como no nativo.
    if (!button.isDisabled()) button.click();
  };

  /** Primeiro `ark-button` de submit do formulário, ou nenhum quando há um submit nativo (o navegador já o clica). */
  private static defaultButton(form: HTMLFormElement): ArkButton | null {
    const elements = nativeFormElements(form);
    // `form.elements` não lista o <input type="image">, que também é botão padrão.
    const hasNativeSubmit =
      form.querySelector('input[type="image" i]') !== null ||
      elements.some(
        (el) =>
          (el instanceof HTMLButtonElement && el.type === "submit") ||
          (el instanceof HTMLInputElement && (el.type === "submit" || el.type === "image"))
      );
    if (hasNativeSubmit) return null;

    for (const el of elements) {
      if (el instanceof ArkButton && el.type === "submit" && !el.hasAttribute("href")) return el;
    }
    return null;
  }

  /**
   * Link: um clique simples emite `ark-navigate` (cancelável, `detail: { href, value }`) antes de o navegador seguir
   * o `href`; um app SPA cancela e roteia. Modificadores, outro botão do mouse, `target` de outra janela e `download`
   * são do navegador (nova aba, janela, arquivo): sem evento, como fazem os routers e o ark-nav-item. Um clique já
   * cancelado também passa direto, então quem ainda intercepta o clique por conta própria não navega duas vezes.
   */
  private handleLinkClick(event: MouseEvent): void {
    const anchor = this.anchorEl;
    if (!anchor || !isRoutableClick(event, anchor)) return;
    const proceed = this.dispatchEvent(
      new CustomEvent("ark-navigate", {
        detail: { href: this.getAttribute("href") ?? "", value: this.getAttribute("href") ?? "" },
        bubbles: true,
        composed: true,
        cancelable: true
      })
    );
    if (!proceed) event.preventDefault();
  }

  // Focado com `soft-disabled`: Espaço não rola a página nem ativa (o clique já é bloqueado na captura).
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (!this.anchorEl && event.target === this && event.key === " " && this.isSoftDisabled()) event.preventDefault();
  };

  // --- Estilo ---

  /**
   * Normaliza o valor do intent, caindo em "primary" quando não é um dos valores válidos.
   * @param value Valor do intent a ser normalizado.
   * @returns Intent normalizado.
   */
  private normalizeIntent(value: string | null): ArkIntent {
    const intent = (value || "").toLowerCase();

    // Verifica se o intent é válido. Se for, retorna o intent normalizado. Caso contrário, retorna "primary".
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

  /**
   * Resolve a variante de estilo e o intent do botão com base nos atributos.
   * @returns Objeto contendo a variante de estilo (`styleVariant`) e o intent (`intent`) do botão.
   */
  private resolveVariantAndIntent(): { styleVariant: ArkStyleVariant; intent: ArkIntent } {
    const variant = (this.getAttribute("variant") || "primary").toLowerCase();
    const attrIntent = this.getAttribute("intent");

    // Normaliza o intent antes de resolver a variante e o intent.
    if (variant === "outline" || variant === "ghost" || variant === "soft" || variant === "solid") {
      return {
        styleVariant: variant,
        intent: this.normalizeIntent(attrIntent)
      };
    }

    // Se a variante não é "outline", "ghost", "soft" ou "solid", verifica se é uma variante de estilo baseada no intent.
    if (
      variant === "primary" ||
      variant === "secondary" ||
      variant === "success" ||
      variant === "warning" ||
      variant === "danger" ||
      variant === "info" ||
      variant === "neutral"
    ) {
      return {
        styleVariant: "solid",
        intent: this.normalizeIntent(attrIntent || variant)
      };
    }

    // Se nenhuma das condições anteriores for atendida, retorna a variante sólida com o intent normalizado.
    return {
      styleVariant: "solid",
      intent: this.normalizeIntent(attrIntent)
    };
  }

  /**
   * Obtém a paleta de estilos do botão com base no intent.
   * @param intent Intent do botão.
   * @returns Paleta de estilos correspondente ao intent.
   */
  private getPalette(intent: ArkIntent): ArkButtonPalette {
    // Tokens semânticos (light-dark nos tokens): uma paleta única serve claro e escuro.
    const palettes: Record<ArkIntent, ArkButtonPalette> = {
      primary: {
        focusRing: "ark:ring-primary-ring",
        solid:
          "ark:bg-primary ark:text-primary-fg ark:border-transparent ark:hover:bg-primary-hover ark:outline-primary-ring",
        outline: "ark:bg-transparent ark:text-primary-soft-fg ark:border-primary-border ark:hover:bg-primary-soft",
        ghost: "ark:bg-transparent ark:text-primary-soft-fg ark:border-transparent ark:hover:bg-primary-soft",
        soft: "ark:bg-primary-soft ark:text-primary-soft-fg ark:border-transparent ark:hover:border-primary-border"
      },
      secondary: {
        focusRing: "ark:ring-secondary-ring",
        // "Solid" secundário é a superfície com borda (botão neutro de apoio).
        solid: "ark:bg-surface ark:text-fg ark:border-border-strong ark:hover:bg-surface-muted",
        outline:
          "ark:bg-transparent ark:text-secondary-soft-fg ark:border-secondary-border ark:hover:bg-secondary-soft",
        ghost: "ark:bg-transparent ark:text-secondary-soft-fg ark:border-transparent ark:hover:bg-secondary-soft",
        soft: "ark:bg-secondary-soft ark:text-secondary-soft-fg ark:border-transparent ark:hover:border-secondary-border"
      },
      success: {
        focusRing: "ark:ring-success-ring",
        solid:
          "ark:bg-success ark:text-success-fg ark:border-transparent ark:hover:bg-success-hover ark:outline-success-ring",
        outline: "ark:bg-transparent ark:text-success-soft-fg ark:border-success-border ark:hover:bg-success-soft",
        ghost: "ark:bg-transparent ark:text-success-soft-fg ark:border-transparent ark:hover:bg-success-soft",
        soft: "ark:bg-success-soft ark:text-success-soft-fg ark:border-transparent ark:hover:border-success-border"
      },
      warning: {
        focusRing: "ark:ring-warning-ring",
        solid:
          "ark:bg-warning ark:text-warning-fg ark:border-transparent ark:hover:bg-warning-hover ark:outline-warning-ring",
        outline: "ark:bg-transparent ark:text-warning-soft-fg ark:border-warning-border ark:hover:bg-warning-soft",
        ghost: "ark:bg-transparent ark:text-warning-soft-fg ark:border-transparent ark:hover:bg-warning-soft",
        soft: "ark:bg-warning-soft ark:text-warning-soft-fg ark:border-transparent ark:hover:border-warning-border"
      },
      danger: {
        focusRing: "ark:ring-danger-ring",
        solid:
          "ark:bg-danger ark:text-danger-fg ark:border-transparent ark:hover:bg-danger-hover ark:outline-danger-ring",
        outline: "ark:bg-transparent ark:text-danger-soft-fg ark:border-danger-border ark:hover:bg-danger-soft",
        ghost: "ark:bg-transparent ark:text-danger-soft-fg ark:border-transparent ark:hover:bg-danger-soft",
        soft: "ark:bg-danger-soft ark:text-danger-soft-fg ark:border-transparent ark:hover:border-danger-border"
      },
      info: {
        focusRing: "ark:ring-info-ring",
        solid: "ark:bg-info ark:text-info-fg ark:border-transparent ark:hover:bg-info-hover ark:outline-info-ring",
        outline: "ark:bg-transparent ark:text-info-soft-fg ark:border-info-border ark:hover:bg-info-soft",
        ghost: "ark:bg-transparent ark:text-info-soft-fg ark:border-transparent ark:hover:bg-info-soft",
        soft: "ark:bg-info-soft ark:text-info-soft-fg ark:border-transparent ark:hover:border-info-border"
      },
      neutral: {
        focusRing: "ark:ring-neutral-ring",
        solid:
          "ark:bg-neutral ark:text-neutral-fg ark:border-transparent ark:hover:bg-neutral-hover ark:outline-neutral-ring",
        outline: "ark:bg-transparent ark:text-neutral-soft-fg ark:border-neutral-border ark:hover:bg-neutral-soft",
        ghost: "ark:bg-transparent ark:text-neutral-soft-fg ark:border-transparent ark:hover:bg-neutral-soft",
        soft: "ark:bg-neutral-soft ark:text-neutral-soft-fg ark:border-transparent ark:hover:border-neutral-border"
      }
    };

    return palettes[intent];
  }

  /**
   * Desabilitado por atributo (`disabled` ou `soft-disabled`), por `loading` ou pelo formulário; subclasses consultam
   * antes de agir.
   */
  protected isDisabled(): boolean {
    return (
      this.formDisabled ||
      this.hasAttribute("disabled") ||
      this.hasAttribute("loading") ||
      this.hasAttribute("soft-disabled")
    );
  }

  /**
   * Desabilitado só por `soft-disabled`: continua focável e sob o ponteiro. Um atributo à parte porque, num elemento
   * form-associated, o `disabled` faz o navegador tirar o foco com qualquer `tabindex`; `disabled`, `loading` e um
   * `<fieldset disabled>` vencem.
   */
  private isSoftDisabled(): boolean {
    return (
      this.hasAttribute("soft-disabled") &&
      !this.formDisabled &&
      !this.hasAttribute("disabled") &&
      !this.hasAttribute("loading")
    );
  }

  private computeClasses(): string[] {
    const isLink = this.anchorEl !== null;
    const base = [
      this.hasAttribute("full-width") ? "ark:flex ark:w-full" : "ark:inline-flex",
      "ark:relative ark:items-center ark:justify-center ark:gap-2 ark:border ark:text-center ark:font-semibold ark:transition ark:select-none ark:cursor-pointer ark:outline-none ark:ring-offset-0",
      // Com `soft-disabled` o ponteiro chega (um tooltip diz o motivo); o clique segue bloqueado na captura.
      this.isSoftDisabled()
        ? "ark:aria-disabled:cursor-not-allowed ark:aria-disabled:opacity-50"
        : "ark:aria-disabled:cursor-not-allowed ark:aria-disabled:opacity-50 ark:aria-disabled:pointer-events-none"
    ].join(" ");
    const size = normalizeSize(this.getAttribute("size"));
    const { styleVariant, intent } = this.resolveVariantAndIntent();
    const palette = this.getPalette(intent);

    const variantClasses: Record<ArkStyleVariant, string> = {
      solid: palette.solid,
      outline: palette.outline,
      ghost: palette.ghost,
      soft: palette.soft
    };

    // A altura vem do token --ark-size-* (min-height); o padding vertical fica
    // abaixo dele para o token governar e controles do mesmo size alinharem.
    const sizes: Record<ArkSize, string> = {
      xs: "ark:min-h-(--ark-size-xs) ark:px-2 ark:py-0.5 ark:text-xs",
      sm: "ark:min-h-(--ark-size-sm) ark:px-3 ark:py-1 ark:text-xs",
      md: "ark:min-h-(--ark-size-md) ark:px-4 ark:py-1.5 ark:text-sm",
      lg: "ark:min-h-(--ark-size-lg) ark:px-5 ark:py-2 ark:text-base",
      xl: "ark:min-h-(--ark-size-xl) ark:px-6 ark:py-2.5 ark:text-lg"
    };

    // Botão só de ícone: quadrado (min-width = min-height = token); vira círculo com rounded="full".
    const iconOnlySizes: Record<ArkSize, string> = {
      xs: "ark:min-h-(--ark-size-xs) ark:min-w-(--ark-size-xs) ark:p-0.5 ark:text-xs",
      sm: "ark:min-h-(--ark-size-sm) ark:min-w-(--ark-size-sm) ark:p-1 ark:text-xs",
      md: "ark:min-h-(--ark-size-md) ark:min-w-(--ark-size-md) ark:p-1.5 ark:text-sm",
      lg: "ark:min-h-(--ark-size-lg) ark:min-w-(--ark-size-lg) ark:p-2 ark:text-base",
      xl: "ark:min-h-(--ark-size-xl) ark:min-w-(--ark-size-xl) ark:p-2.5 ark:text-lg"
    };

    const roundedMap: Record<ArkRounded, string> = {
      none: "ark:rounded-none",
      xs: "ark:rounded-xs",
      sm: "ark:rounded-sm",
      md: "ark:rounded-md",
      lg: "ark:rounded-lg",
      xl: "ark:rounded-xl",
      full: "ark:rounded-full"
    };
    const rounded = normalizeRounded(this.getAttribute("rounded"), "md");

    const iconOnly = this.hasAttribute("icon-only");
    const sizeClasses = iconOnly ? iconOnlySizes[size] : sizes[size];

    // Colado num ark-button-group: o grupo grava a posição e a direção e o botão troca os próprios cantos e desenha a
    // divisa, porque uma regra do components.css perderia para o ark:rounded-* daqui. Os cantos de fora seguem o
    // `rounded`; os de dentro ficam retos. Cada botão depois do primeiro sobrepõe 1 px o anterior: com borda própria
    // (outline, e o solid secundário) as duas bordas viram uma linha só; sem borda, a divisa é uma linha na cor do
    // texto a 25%. Hover e foco sobem o botão (z local, o grupo isola) para o vizinho não cobrir a borda nem o anel.
    const position = this.getAttribute("data-ark-group-pos");
    const vertical = this.getAttribute("data-ark-group-dir") === "vertical";
    const corners: Record<string, { horizontal: string; vertical: string }> = {
      first: { horizontal: "ark:rounded-e-none", vertical: "ark:rounded-b-none" },
      middle: { horizontal: "ark:rounded-none", vertical: "ark:rounded-none" },
      last: { horizontal: "ark:rounded-s-none", vertical: "ark:rounded-t-none" }
    };
    const corner = position ? corners[position] : undefined;
    const bordered = styleVariant === "outline" || (styleVariant === "solid" && intent === "secondary");
    const groupClasses = corner
      ? [
          vertical ? corner.vertical : corner.horizontal,
          "ark:hover:z-10 ark:focus-visible:z-10 ark:focus-within:z-10",
          position === "first" ? "" : vertical ? "ark:-mt-px" : "ark:-ms-px",
          position === "first" || bordered ? "" : vertical ? "ark:border-t-current/25" : "ark:border-s-current/25"
        ].join(" ")
      : "";
    // No meio os quatro cantos ficam retos: o `rounded` sai em vez de disputar com o rounded-none.
    const roundedClass = position === "middle" && corner ? "" : roundedMap[rounded];

    // Botão: anel no próprio host quando focado via teclado. Link: o foco está no <a> esticado, então vem de
    // focus-within. No solid de cor, o anel colado tem quase a cor do botão e não se via no tema escuro: ali o foco é um
    // contorno afastado, com o fundo da página no vão. O `outline-solid` desfaz o `outline-none` da base, e o `ring-0`
    // não deixa o anel de uma regra de foco do app (na layer base) aparecer junto.
    const focusRing = isLink ? "ark:focus-within:ring-2" : "ark:focus-visible:ring-2";
    const focusOutline = isLink
      ? "ark:focus-within:ring-0 ark:focus-within:outline-2 ark:focus-within:outline-offset-2 ark:focus-within:outline-solid"
      : "ark:focus-visible:ring-0 ark:focus-visible:outline-2 ark:focus-visible:outline-offset-2 ark:focus-visible:outline-solid";
    const focus = styleVariant === "solid" && !bordered ? focusOutline : `${focusRing} ${palette.focusRing}`;

    return [base, roundedClass, groupClasses, focus, variantClasses[styleVariant], sizeClasses]
      .join(" ")
      .split(/\s+/)
      .filter(Boolean);
  }

  /** Troca as classes do componente no host sem tocar nas classes do usuário. */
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

  private applyCustomColors(): void {
    const color = this.getAttribute("color")?.trim() ?? "";
    const solid = this.resolveVariantAndIntent().styleVariant === "solid";
    const textColor = this.getAttribute("text-color")?.trim() || (solid ? "#ffffff" : color);

    this.ownStyle.set("background-color", solid ? color : "");
    this.ownStyle.set("border-color", color);
    this.ownStyle.set("color", color ? textColor : "");
  }

  private syncLoading(): void {
    const loading = this.hasAttribute("loading");

    if (loading && !this.spinnerEl) {
      const spinner = document.createElement("span");
      spinner.setAttribute("aria-hidden", "true");
      spinner.className = "ark:inline-flex ark:items-center";
      spinner.innerHTML = SPINNER_SVG;
      // Vai na frente do conteúdo do usuário, sem tocar nele.
      this.prepend(spinner);
      this.spinnerEl = spinner;
      return;
    }

    if (!loading && this.spinnerEl) {
      this.spinnerEl.remove();
      this.spinnerEl = null;
    }
  }

  // Glifo do status na frente do conteúdo, como o spinner; `loading` vence e o esconde. Trocar de success para
  // error recria o nó, para o fade-in rodar de novo.
  private syncStatus(): void {
    const status = this.status;
    const active = status !== "idle" && !this.hasAttribute("loading");

    if (!active) {
      this.statusEl?.remove();
      this.statusEl = null;
      return;
    }

    if (this.statusEl && this.statusEl.getAttribute("data-ark-status") === status) return;
    this.statusEl?.remove();

    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("data-ark-status", status);
    icon.className = "ark:inline-flex ark:items-center";
    icon.innerHTML = STATUS_SVG[status];
    this.prepend(icon);
    this.statusEl = icon;
  }

  private ensureId(): string {
    if (!this.id) this.id = `ark-button-${++arkButtonIdCounter}`;
    return this.id;
  }

  /** Modo link: cria/remove o <a> esticado conforme `href` entra/sai. */
  private syncAnchor(): void {
    const wantsAnchor = this.getAttribute("href") !== null;

    if (wantsAnchor && !this.anchorEl) {
      const anchor = document.createElement("a");
      // O anel é o do host (focus-within): o `ring-0` não deixa uma regra de foco do app, na layer base, pôr outro aqui.
      anchor.className = "ark:absolute ark:inset-0 ark:rounded-[inherit] ark:outline-none ark:focus-visible:ring-0";
      this.appendChild(anchor);
      this.anchorEl = anchor;
    } else if (!wantsAnchor && this.anchorEl) {
      this.anchorEl.remove();
      this.anchorEl = null;
    }

    if (!this.anchorEl) return;

    const anchor = this.anchorEl;
    const disabled = this.isDisabled();
    anchor.setAttribute("aria-labelledby", this.ensureId());
    reflectAttr(anchor, "aria-describedby", this.getAttribute("aria-describedby"));

    syncLinkTarget(anchor, this.getAttribute("target"));

    // download="" usa o nome da URL; com valor, o nome do arquivo. Para conteúdo gerado: href de um blob: URL.
    const download = this.getAttribute("download");
    if (download !== null) {
      anchor.setAttribute("download", download);
    } else {
      anchor.removeAttribute("download");
    }

    // Âncora não tem "disabled": remove o href e sinaliza via aria. Sem href ela não é um link para o leitor de tela, e
    // o role a mantém anunciada como tal. Com `soft-disabled` ela fica no Tab.
    if (disabled) {
      anchor.removeAttribute("href");
      anchor.setAttribute("aria-disabled", "true");
      anchor.setAttribute("tabindex", this.isSoftDisabled() ? "0" : "-1");
      anchor.setAttribute("role", "link");
    } else {
      anchor.setAttribute("href", this.getAttribute("href") || "");
      anchor.removeAttribute("aria-disabled");
      anchor.removeAttribute("tabindex");
      anchor.removeAttribute("role");
    }
  }

  private syncHostSemantics(): void {
    const disabled = this.isDisabled();

    if (disabled) {
      this.setAttribute("aria-disabled", "true");
    } else {
      this.removeAttribute("aria-disabled");
    }

    if (this.hasAttribute("loading")) {
      this.setAttribute("aria-busy", "true");
    } else {
      this.removeAttribute("aria-busy");
    }

    // O `tabindex` por último: gravar um atributo observado roda aqui mesmo o que o navegador tinha na fila, como o
    // `formDisabledCallback` de um `disabled` que acabou de sair, e o que viesse depois usaria o estado de antes.
    if (this.anchorEl) {
      // O <a> é o controle acessível; o host vira só o "corpo" visual.
      this.removeAttribute("role");
      this.removeAttribute("tabindex");
    } else {
      this.setAttribute("role", "button");
      this.setAttribute("tabindex", disabled && !this.isSoftDisabled() ? "-1" : "0");
    }
  }

  /** Ponto único de atualização; subclasses o estendem (chamando super) para o próprio chrome. */
  protected updateAppearance(): void {
    this.syncAnchor();
    this.syncHostSemantics();
    this.applyOwnClasses(this.computeClasses());
    this.applyCustomColors();
    this.syncLoading();
    this.syncStatus();

    applyTestHooks(this, "button", this);
    if (this.spinnerEl) {
      applyTestHooks(this, "button", this.spinnerEl, "spinner");
    }
    if (this.statusEl) {
      applyTestHooks(this, "button", this.statusEl, "status-icon");
    }
    if (this.anchorEl) {
      applyTestHooks(this, "button", this.anchorEl, "link");
    }
  }
}

export default ArkButton;
