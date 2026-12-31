import {
  type ArkDrawerCloseReason,
  type ArkDrawerMode,
  type ArkDrawerSide,
  type ArkLocale,
  type ArkMotionPreset,
  arkEnter,
  arkExit,
  closePopover,
  coerceBooleanAttr,
  focusableElements,
  hasPopoverAbove,
  markPopoversBelow,
  openPopover,
  resolveLocale,
  returnFocus,
  setFocusReturn,
  trapFocus,
  unlockScroll
} from "@tooark/core";
import { autofocusTarget } from "./autofocus-target";
import { CloseOnBack } from "./close-on-back";
import { headingTag, retagHeading } from "./heading-level";
import { cssLength, setHostSize } from "./host-size";
import { HTMLElementBase } from "./html-element-base";
import { isComposingKey } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { warnUnnamedPanel } from "./panel-name";
import { reflectAttr } from "./reflect-attr";
import { StickyBands } from "./sticky-bands";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/** Ícone do botão de fechar (chrome próprio do componente). */
const CLOSE_SVG = `
  <svg class="ark:h-4 ark:w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15"></path>
  </svg>`;

let drawerSeq = 0;

type ArkDrawerState = "closed" | "open" | "closing";

/**
 * Gaveta ancorada numa borda. O PRÓPRIO host é o painel: em `mode="overlay"`
 * abre como `popover="manual"` (top layer, `::backdrop` como scrim, trap de
 * foco, Esc e clique no scrim fecham), em `mode="inline"` fica no fluxo da
 * página e só anima (o console inferior, um painel lateral fixo). Os filhos
 * do usuário são o corpo e ficam onde estão; um filho `slot="footer"` vai ao
 * fim por CSS. O cabeçalho (título `h2` de `label` e botão de fechar) é o
 * primeiro filho, marcado `data-ark-chrome`; um container `slot="actions"`
 * entra na linha dele por CSS, entre o título e o fechar. `side` escolhe a
 * borda, a direção do slide (com o easing `sheet`) e a borda desenhada;
 * `size` é um preset ou um comprimento CSS no eixo da gaveta. `open` é a fonte
 * da verdade, como no ark-dialog, e em overlay a página para de rolar
 * enquanto aberta, salvo com `no-scroll-lock`, e o Voltar do Android fecha a
 * gaveta com `close-on-back`.
 */
export class ArkDrawer extends HTMLElementBase {
  static readonly tagName = "ark-drawer";

  private headerEl: HTMLDivElement | null = null;
  private titleEl: HTMLHeadingElement | null = null;
  private closeEl: HTMLButtonElement | null = null;
  private observer: MutationObserver | null = null;
  /** Mede o filho `slot="actions"`: a largura dele é o espaço que o título deixa livre na linha do cabeçalho. */
  private actionsObserver: ResizeObserver | null = null;
  /** O filho `slot="actions"` que o actionsObserver mede. */
  private observedActions: HTMLElement | null = null;
  /** Avisa quando a gaveta no fluxo, ou o conteúdo dela, muda de tamanho: é o que a faz rolar, ou deixar de rolar. */
  private scrollObserver: ResizeObserver | null = null;
  /** `tabindex` que o próprio componente escreveu, para não apagar um do usuário. */
  private appliedTabindex: string | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private state: ArkDrawerState = "closed";
  /** Abriu e o microtask do trap e do `ark-open` ainda não rodou. */
  private settling = false;
  /** Conta as aberturas: o microtask de uma abertura que já foi fechada e refeita não roda. */
  private openSeq = 0;
  /** Quem tinha o foco quando `open` mudou: é para onde ele volta ao fechar. */
  private opener: HTMLElement | null = null;
  private releaseTrap: (() => void) | null = null;
  private pendingReason: ArkDrawerCloseReason | null = null;
  private warned = false;
  private readonly titleId = `ark-drawer-${++drawerSeq}-title`;
  /** `aria-labelledby` que o próprio componente escreveu, para não apagar um do usuário. */
  private appliedLabelledBy: string | null = null;
  /** Cabeçalho (título e fechar) volta ao início quando um texto trocado pelo framework o apaga. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.headerEl] }));
  /** Altura do cabeçalho e do rodapé presos, para o campo que recebe o foco não parar atrás deles. */
  private readonly bands = new StickyBands(this);
  /** O Voltar do aparelho, com `close-on-back`. */
  private readonly back = new CloseOnBack(this, () => this.close("escape"));

  static get observedAttributes(): string[] {
    return [
      "open",
      "side",
      "mode",
      "size",
      "label",
      "heading-level",
      "no-close-button",
      "persistent",
      "close-on-back",
      "theme",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("keydown", this.handleKeydown);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.ownNodes.connect();
    if (!this.observer) {
      // Rodapé e ações que chegam depois (frameworks) ganham o hook; as ações também mudam o cabeçalho.
      this.observer = new MutationObserver(() => this.updateAppearance());
      this.observer.observe(this, { childList: true });
    }
    this.updateAppearance();
    if (this.hasAttribute("open")) this.openNow();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    this.bands.disconnect();
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    this.actionsObserver?.disconnect();
    this.actionsObserver = null;
    this.observedActions = null;
    this.scrollObserver?.disconnect();
    this.scrollObserver = null;
    this.settling = false;
    this.releaseTrap?.();
    this.releaseTrap = null;
    unlockScroll(this);
    this.state = "closed";
    this.removeAttribute("data-ark-state");
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;

    if (name === "open") {
      const reason = this.pendingReason ?? "api";
      this.pendingReason = null;
      // Sem o observer o connectedCallback ainda não rodou (upgrade de uma tag já no DOM, hidratação de SSR, prop
      // reaplicada ao conectar): quem abre é ele, com o ark-open no microtask.
      if (!this.observer) return;
      if (this.hasAttribute("open")) {
        this.openNow();
      } else {
        this.closeNow(reason);
      }
      return;
    }
    this.updateAppearance();
  }

  /** Aberto (atributo `open`). */
  get open(): boolean {
    return this.hasAttribute("open");
  }

  set open(value: boolean | string | null | undefined) {
    const next = coerceBooleanAttr(value);
    if (next) {
      this.show();
    } else {
      this.close("api");
    }
  }

  /** Esc e clique no scrim não fecham (só no overlay). */
  get persistent(): boolean {
    return this.hasAttribute("persistent");
  }

  set persistent(value: boolean | string | null | undefined) {
    this.toggleAttribute("persistent", coerceBooleanAttr(value));
  }

  /**
   * O Voltar do Android fecha a gaveta em vez de sair da página, só no overlay (atributo `close-on-back`). `persistent`
   * vence.
   */
  get closeOnBack(): boolean {
    return this.hasAttribute("close-on-back");
  }

  set closeOnBack(value: boolean | string | null | undefined) {
    this.toggleAttribute("close-on-back", coerceBooleanAttr(value));
  }

  /** A página continua rolando com a gaveta aberta em overlay (atributo `no-scroll-lock`). */
  get noScrollLock(): boolean {
    return this.hasAttribute("no-scroll-lock");
  }

  set noScrollLock(value: boolean | string | null | undefined) {
    this.toggleAttribute("no-scroll-lock", coerceBooleanAttr(value));
  }

  /** Borda onde a gaveta encosta. Padrão: "right". */
  get side(): ArkDrawerSide {
    const side = (this.getAttribute("side") || "").toLowerCase();
    return side === "left" || side === "top" || side === "bottom" ? side : "right";
  }

  set side(value: ArkDrawerSide | null | undefined) {
    reflectAttr(this, "side", value);
  }

  /** `overlay` (popover modal com scrim) ou `inline` (no fluxo, só anima). Padrão: "overlay". */
  get mode(): ArkDrawerMode {
    return (this.getAttribute("mode") || "").toLowerCase() === "inline" ? "inline" : "overlay";
  }

  set mode(value: ArkDrawerMode | null | undefined) {
    reflectAttr(this, "mode", value);
  }

  /** Abre a gaveta: adiciona `open`, que faz o resto. */
  show(): void {
    if (!this.open) this.setAttribute("open", "");
  }

  /** Fecha publicando `ark-close` com o motivo (padrão "api"); a saída anima antes de esconder. */
  close(reason: ArkDrawerCloseReason = "api"): void {
    if (!this.open) return;
    this.pendingReason = reason;
    this.removeAttribute("open");
  }

  // --- Abertura e fechamento ---

  // Preset de slide pelo lado: a gaveta entra vindo da própria borda e sai por ela.
  private preset(): ArkMotionPreset {
    const presets: Record<ArkDrawerSide, ArkMotionPreset> = {
      left: "slide-left",
      right: "slide-right",
      top: "slide-down",
      bottom: "slide-up"
    };
    return presets[this.side];
  }

  private openNow(): void {
    if (this.state === "open") return;
    this.state = "open";
    this.setAttribute("data-ark-state", "open");
    this.updateAppearance();
    this.warnWithoutName();

    // Quem abriu é quem tem o foco agora, antes de o navegador mostrar o painel: um campo do corpo com `autofocus` leva
    // o foco nessa hora. Reaberta com o foco ainda dentro (na saída), vale quem abriu da primeira vez.
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && !this.contains(focused)) this.opener = focused;

    const overlay = this.mode === "overlay";
    if (overlay) {
      markPopoversBelow(this);
      // Percorre a própria largura/altura: entra de fora da viewport. Overlay é modal: a página para de rolar.
      void openPopover(this, this.preset(), { distance: "100%", easing: "sheet", lockScroll: !this.noScrollLock });
    } else {
      setFocusReturn(this, this.opener);
      // No fluxo o espaço já existe: um deslocamento curto (token) basta; a saída anterior fica preenchida.
      for (const animation of this.getAnimations?.() ?? []) animation.cancel();
      void arkEnter(this, this.preset(), { easing: "sheet" });
    }

    // O trap, o foco inicial e o ark-open esperam um microtask, sempre, como no ark-dialog. Um framework que grava
    // `open` dentro da própria atualização ainda mexe no foco antes de terminar (o React refoca, ao fim do commit, o
    // elemento focado antes dele). Aberta já ao conectar, é também o que deixa os filhos conectarem antes da escolha
    // do foco (um ark-input do corpo ainda não montou o <input>) e o ark-open chegar a quem se inscreve no mesmo
    // ciclo em que o nó entrou (os wrappers React e Angular ligam os listeners dos overlays durante a montagem).
    const seq = ++this.openSeq;
    this.settling = true;
    queueMicrotask(() => {
      if (seq !== this.openSeq || !this.settling) return;
      this.settling = false;
      if (overlay) {
        // O foco que já está no painel (o app focou o próprio campo logo depois de abrir) não é movido.
        const current = document.activeElement;
        const chosen = current instanceof HTMLElement && current !== this && this.contains(current) ? current : null;
        this.bands.measure();
        this.releaseTrap?.();
        this.releaseTrap = trapFocus(this, {
          initial: chosen ?? this.initialFocus(),
          returnTo: this.opener,
          onOutsidePointer: () => {
            if (!this.persistent) this.close("backdrop");
          },
          onActiveChange: (active) => this.back.setOnTop(active)
        });
      }
      this.dispatchEvent(new CustomEvent("ark-open", { bubbles: true, composed: true }));
    });
  }

  private closeNow(reason: ArkDrawerCloseReason): void {
    if (this.state !== "open") return;
    // Fechada antes do microtask da abertura: o ark-open pendente sai agora, para o par não ficar pela metade.
    if (this.settling) {
      this.settling = false;
      this.dispatchEvent(new CustomEvent("ark-open", { bubbles: true, composed: true }));
    }
    this.state = "closing";
    this.setAttribute("data-ark-state", "closing");
    this.releaseTrap?.();
    this.releaseTrap = null;
    // No fluxo não há trap para devolver o foco, que ia ao body quando o botão de fechar sumia com a gaveta. Como nele, só
    // depois da atualização em curso do framework, e se o app não o levou a outro lugar nesse meio tempo.
    if (this.mode === "inline" && this.contains(document.activeElement)) {
      queueMicrotask(() => {
        const active = document.activeElement;
        const free = !active || active === document.body || this.contains(active);
        if (free && this.state !== "open") returnFocus(this.opener);
      });
    }

    this.dispatchEvent(new CustomEvent("ark-close", { detail: { reason }, bubbles: true, composed: true }));
    // Quem ouviu o evento pode ter chamado `show()`: a saída, daqui em diante, esconderia a gaveta já reaberta.
    if (this.state !== "closing") return;

    const exit =
      this.mode === "overlay"
        ? closePopover(this, this.preset(), { duration: "quick", easing: "in", distance: "100%" })
        : arkExit(this, this.preset(), { duration: "quick", easing: "in" });
    void exit.then(() => {
      if (this.state !== "closing") return;
      this.state = "closed";
      this.removeAttribute("data-ark-state");
    });
  }

  /** Foco inicial: `autofocus`, senão o primeiro focável fora do cabeçalho, senão o botão de fechar, senão o painel. */
  private initialFocus(): HTMLElement {
    // Aberta numa parte da página que o app escondeu, nada aceita o foco ainda: quando aparecer, ele vai ao painel.
    if (this.checkVisibility?.() === false) return this;
    const stops = focusableElements(this);
    const auto = autofocusTarget(this, stops);
    if (auto) return auto;
    // Só o cabeçalho deste host fica de fora. O controle de um ark-checkbox, ark-radio ou ark-file-input do corpo
    // também é `data-ark-chrome` (do componente dele), e descartar toda a marca pulava o primeiro controle do corpo.
    const first = stops.find((el) => !this.headerEl?.contains(el));
    return first ?? this.closeEl ?? this;
  }

  // Numa microtarefa: no Angular o `open` chega antes do `label`, e a conferência na hora acusaria um nome que já vem.
  private warnWithoutName(): void {
    queueMicrotask(() => {
      if (!this.warned && this.state === "open") this.warned = warnUnnamedPanel(this, "drawer");
    });
  }

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || isComposingKey(event) || this.state !== "open" || this.mode !== "overlay") return;
    // Não é do painel o Esc que um componente de dentro já usou (uma lista de sugestões, uma busca), nem o de um popover
    // aberto por cima, que o navegador fecha.
    if (event.defaultPrevented || hasPopoverAbove(this)) return;
    event.preventDefault();
    event.stopPropagation();
    if (!this.persistent) this.close("escape");
  };

  // --- Aparência ---

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  // Tamanho no eixo da gaveta: preset ou comprimento CSS (número vira px) numa custom property inline. Um texto que não é
  // nenhum dos dois (o `xl`, que só o ark-dialog tem) vale o padrão: o navegador o descartaria, e a gaveta ficaria do
  // tamanho do conteúdo.
  private sizeClass(horizontal: boolean): string {
    const text = (this.getAttribute("size") || "").trim();
    const name = text.toLowerCase();
    const length = name === "sm" || name === "md" || name === "lg" ? null : cssLength(text);
    setHostSize(this, "--ark-drawer-size", length);
    if (length) return horizontal ? "ark:w-(--ark-drawer-size)" : "ark:h-(--ark-drawer-size)";

    const presets = {
      sm: { w: "ark:w-72", h: "ark:h-64" },
      md: { w: "ark:w-96", h: "ark:h-80" },
      lg: { w: "ark:w-[32rem]", h: "ark:h-[28rem]" }
    };
    const preset = presets[name === "sm" || name === "lg" ? name : "md"];
    return horizontal ? preset.w : preset.h;
  }

  private computeClasses(): string[] {
    const side = this.side;
    const overlay = this.mode === "overlay";
    const horizontal = side === "left" || side === "right";

    // Overlay redefine o que o UA dá a [popover]; o display vem do components.css (host fechado oculto).
    const base = overlay
      ? "ark:fixed ark:m-0 ark:overflow-y-auto ark:overscroll-contain ark:border-border ark:bg-surface ark:text-fg ark:shadow-xl ark:outline-none"
      : "ark:relative ark:overflow-y-auto ark:border-border ark:bg-surface ark:text-fg ark:focus-visible:outline-2 ark:focus-visible:-outline-offset-2 ark:focus-visible:outline-primary-ring";
    // Encosta em três bordas da tela, e o conteúdo se afasta da área que o aparelho ocupa nelas pelo recuo do painel
    // (--ark-panel-*, no components.css). Na quarta, o tamanho máximo a deixa de fora.
    const overlaySides: Record<ArkDrawerSide, string> = {
      left: "ark:inset-y-0 ark:left-0 ark:right-auto ark:h-full ark:max-w-[calc(100%-var(--ark-safe-area-right,0px))] ark:border-r",
      right:
        "ark:inset-y-0 ark:right-0 ark:left-auto ark:h-full ark:max-w-[calc(100%-var(--ark-safe-area-left,0px))] ark:border-l",
      top: "ark:inset-x-0 ark:top-0 ark:bottom-auto ark:w-full ark:max-h-[calc(100%-var(--ark-safe-area-bottom,0px))] ark:border-b",
      bottom:
        "ark:inset-x-0 ark:bottom-0 ark:top-auto ark:w-full ark:max-h-[calc(100%-var(--ark-safe-area-top,0px))] ark:border-t"
    };
    const inlineSides: Record<ArkDrawerSide, string> = {
      left: "ark:max-w-full ark:border-r",
      right: "ark:max-w-full ark:border-l",
      top: "ark:max-h-full ark:border-b",
      bottom: "ark:max-h-full ark:border-t"
    };

    return [base, overlay ? overlaySides[side] : inlineSides[side], this.sizeClass(horizontal)]
      .join(" ")
      .split(/\s+/)
      .filter(Boolean);
  }

  private syncHeader(label: string | null, showClose: boolean, withActions: boolean): void {
    if (!label && !showClose && !withActions) {
      this.headerEl?.remove();
      this.headerEl = null;
      this.titleEl = null;
      this.closeEl = null;
      return;
    }

    if (!this.headerEl) {
      const header = document.createElement("div");
      header.setAttribute("data-ark-chrome", "header");
      this.prepend(header);
      this.headerEl = header;
    }
    // As ações vêm antes do cabeçalho (order) e ocupam o recuo do topo mais 1.5rem até o fim da linha do título: ele
    // sobe por cima desse espaço e guarda ao menos a altura dessa linha. A altura mínima tira a proteção do item flex,
    // e um corpo que rola o encolhia até ela, com o título por cima dos primeiros campos: daí o shrink-0. O ::after
    // guarda o lugar delas e o do fechar ao lado do título, e a linha quebra para cima: quando a palavra mais comprida
    // do título não cabe ali, é ele que desce.
    this.headerEl.className = [
      "ark:sticky ark:top-(--ark-panel-stick) ark:z-10 ark:-mx-6 ark:flex ark:gap-4 ark:bg-surface ark:px-6 ark:pt-(--ark-panel-top) ark:pb-4",
      withActions
        ? "ark:-mt-[calc(var(--ark-panel-top)+1.5rem)] ark:min-h-[calc(var(--ark-panel-top)+2.5rem)] ark:shrink-0 ark:flex-wrap-reverse ark:items-end ark:gap-y-2 ark:after:h-6 ark:after:w-(--ark-drawer-actions-width)"
        : "ark:items-start",
      withActions && showClose ? "ark:after:me-10" : ""
    ]
      .join(" ")
      .trim();

    if (label) {
      const tag = headingTag(this, 2);
      if (!this.titleEl) {
        const title = document.createElement(tag) as HTMLHeadingElement;
        title.id = this.titleId;
        this.headerEl.prepend(title);
        this.titleEl = title;
      }
      this.titleEl = retagHeading(this.titleEl, tag);
      this.titleEl.textContent = label;
      // Com ações, só divide a linha com o lugar delas se couber sem partir uma palavra.
      this.titleEl.className = [
        "ark:min-w-0 ark:flex-1 ark:text-base ark:leading-6 ark:font-semibold ark:break-words ark:text-fg",
        withActions ? "ark:basis-[min-content]" : ""
      ]
        .join(" ")
        .trim();
    } else {
      this.titleEl?.remove();
      this.titleEl = null;
    }

    if (showClose) {
      if (!this.closeEl) {
        const button = document.createElement("button");
        button.type = "button";
        button.innerHTML = CLOSE_SVG;
        button.addEventListener("click", () => this.close("close-button"));
        this.headerEl.appendChild(button);
        this.closeEl = button;
      }
      const text = this.getLocale().close;
      this.closeEl.className = [
        "ark:-my-1 ark:-mr-2 ark:ml-auto ark:inline-flex ark:h-8 ark:w-8 ark:shrink-0 ark:cursor-pointer ark:items-center ark:justify-center ark:rounded-md ark:text-fg-muted ark:transition ark:outline-none ark:hover:bg-surface-muted ark:hover:text-fg ark:focus-visible:ring-2 ark:focus-visible:ring-primary-ring",
        withActions ? "ark:absolute ark:end-6 ark:top-(--ark-panel-top)" : ""
      ]
        .join(" ")
        .trim();
      this.closeEl.setAttribute("aria-label", text);
      this.closeEl.title = text;
    } else {
      this.closeEl?.remove();
      this.closeEl = null;
    }
  }

  private syncFooter(): void {
    const footer = this.querySelector<HTMLElement>(':scope > [slot="footer"]');
    if (footer) applyTestHooks(this, "drawer", footer, "footer");
    this.bands.observe(this.headerEl, footer);
  }

  // Passa a medir o filho `slot="actions"` atual (ou nenhum). Sem ResizeObserver (SSR, jsdom) o título não reserva
  // a largura delas, só o espaço entre os dois.
  private syncActions(actions: HTMLElement | null): void {
    if (actions) applyTestHooks(this, "drawer", actions, "actions");
    if (actions === this.observedActions) return;
    this.actionsObserver?.disconnect();
    this.observedActions = actions;
    if (!actions) {
      setHostSize(this, "--ark-drawer-actions-width", null);
      return;
    }
    if (typeof ResizeObserver === "undefined") return;
    if (!this.actionsObserver) {
      this.actionsObserver = new ResizeObserver(() => {
        setHostSize(this, "--ark-drawer-actions-width", `${this.observedActions?.offsetWidth ?? 0}px`);
      });
    }
    this.actionsObserver.observe(actions);
  }

  // O `tabindex` do app vale. Sem ele a gaveta é focável por script, fora da ordem do Tab. No fluxo ela não abre com o
  // foco dentro: quando o texto rola e nada nele recebe o foco, só uma parada nela o deixa ao alcance do teclado.
  private syncTabindex(next: "0" | "-1"): void {
    const current = this.getAttribute("tabindex");
    if (current === next || (current !== null && current !== this.appliedTabindex)) return;
    this.setAttribute("tabindex", next);
    this.appliedTabindex = next;
  }

  private observeScroll(): void {
    this.scrollObserver?.disconnect();
    const inline = this.mode === "inline" && typeof ResizeObserver !== "undefined";
    if (!inline || !this.hasAttribute("tabindex")) this.syncTabindex("-1");
    if (!inline) return;
    this.scrollObserver ??= new ResizeObserver(() => {
      const scrolls = this.scrollHeight > this.clientHeight + 1 || this.scrollWidth > this.clientWidth + 1;
      this.syncTabindex(scrolls && focusableElements(this).length === 0 ? "0" : "-1");
    });
    this.scrollObserver.observe(this);
    for (const node of Array.from(this.childNodes)) {
      if (node instanceof Element) this.scrollObserver.observe(node);
      // Um texto solto não tem caixa para medir: a troca dele chega pelo observer, que refaz a aparência.
      else this.observer?.observe(node, { characterData: true });
    }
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
    const overlay = this.mode === "overlay";
    const label = this.getAttribute("label");

    // O popover só existe no overlay; o inline fica no fluxo. Trocar de modo aberto não é suportado.
    if (this.state === "closed") {
      if (overlay) {
        this.setAttribute("popover", "manual");
      } else {
        this.removeAttribute("popover");
      }
    }

    if (overlay) {
      this.setAttribute("role", "dialog");
      this.setAttribute("aria-modal", "true");
    } else {
      this.setAttribute("role", "region");
      this.removeAttribute("aria-modal");
    }
    this.setAttribute("data-ark-side", this.side);
    this.setAttribute("data-ark-mode", this.mode);

    const actions = this.querySelector<HTMLElement>(':scope > [slot="actions"]');
    this.syncHeader(label, !this.hasAttribute("no-close-button"), actions !== null);
    this.syncActions(actions);

    // Nome acessível: o título; sem ele um aria-label do usuário fica.
    if (label && this.titleEl) {
      this.setAttribute("aria-labelledby", this.titleId);
      this.appliedLabelledBy = this.titleId;
    } else if (this.appliedLabelledBy && this.getAttribute("aria-labelledby") === this.appliedLabelledBy) {
      this.removeAttribute("aria-labelledby");
      this.appliedLabelledBy = null;
    }

    this.applyOwnClasses(this.computeClasses());
    this.back.want(this.closeOnBack && !this.persistent);

    applyTestHooks(this, "drawer", this);
    if (this.headerEl) applyTestHooks(this, "drawer", this.headerEl, "header");
    if (this.titleEl) applyTestHooks(this, "drawer", this.titleEl, "title");
    if (this.closeEl) applyTestHooks(this, "drawer", this.closeEl, "close");
    this.syncFooter();
    this.observeScroll();
  }
}

export default ArkDrawer;
