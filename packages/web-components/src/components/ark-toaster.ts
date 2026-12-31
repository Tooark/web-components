import type {
  ArkAnnouncePoliteness,
  ArkMotionPreset,
  ArkToastOptions,
  ArkToastPosition,
  ArkToastType
} from "@tooark/core";
import { announce, arkEnter, arkExit, focusableElements, isPopoverOpen, resolveLocale } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { applyTestHooks } from "./test-hooks";
import { timerDelay } from "./timer-delay";
import { upgradeProperties } from "./upgrade-properties";

type ArkToastItem = ArkToastOptions & {
  id: string;
  type: ArkToastType;
  createdAt: number;
};

type ArkToasterPalette = {
  stack: string;
  toastBase: string;
  title: string;
  description: string;
  closeButton: string;
  actionButton: string;
  cancelButton: string;
};

type ArkToastIcon = {
  svg: string;
  tone: string;
};

/** Prazo de um toast à vista: quanto falta em ms e, enquanto corre, o timer e o instante em que ele começou. */
type ArkToastClock = { left: number; since: number; timer?: number };

/** Janela em ms em que o `announce()` ainda troca o texto pendente pelo da chamada seguinte. */
const ANNOUNCE_WINDOW = 50;

const glyph = (path: string): string =>
  `<svg class="ark:h-full ark:w-full" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"></path></svg>`;

/** Desenho e cor de cada tipo: o desenho também muda, para quem não distingue as cores. */
const TYPE_ICONS: Record<ArkToastType, ArkToastIcon> = {
  default: { svg: glyph("M9.25 10a.75.75 0 101.5 0 .75.75 0 10-1.5 0z"), tone: "ark:text-fg-soft" },
  success: { svg: glyph("M6 10.5l2.75 2.75L14 7.5"), tone: "ark:text-success-soft-fg" },
  info: { svg: glyph("M10 9.5v4.25M10 6.25h.01"), tone: "ark:text-info-soft-fg" },
  warning: { svg: glyph("M10 6v4.75M10 13.75h.01"), tone: "ark:text-warning-soft-fg" },
  error: { svg: glyph("M7 7l6 6M13 7l-6 6"), tone: "ark:text-danger-soft-fg" },
  // O SVG do ark-spinner.
  loading: {
    svg: `<svg class="ark:h-full ark:w-full ark-animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle class="ark:opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="ark:opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>`,
    tone: "ark:text-info-soft-fg"
  }
};

/**
 * Pilha de toasts da página. Não é chamado diretamente: escuta `ark-toast` e
 * `ark-toast-dismiss` em window, disparados pelo serviço `toast` do
 * @tooark/core, o que mantém serviço e elemento desacoplados. Mostra até
 * `max-visible` de cada vez e enfileira o excedente. A pilha é um
 * `popover="manual"` próprio: fica no top layer sem z-index, acima de
 * dialogs e menus, e é reaberta a cada toast novo para voltar ao topo da
 * pilha do top layer quando um overlay abriu depois dela. Todo toast é
 * anunciado ao leitor de tela pela região do `announce()`: a pilha some e
 * volta a cada toast, e uma região viva nela não seria lida.
 */
export class ArkToaster extends HTMLElementBase {
  static readonly tagName = "ark-toaster";

  private root: HTMLDivElement | null = null;
  private toasts: ArkToastItem[] = [];
  /** Um por toast à vista que tem prazo. */
  private clocks = new Map<string, ArkToastClock>();
  /** O card sob o ponteiro. */
  private pointed: HTMLElement | null = null;
  private entered = new Set<string>();
  private exiting = new Set<string>();
  /** Textos entregues ao `announce()` que ainda podem ser trocados por outro, por urgência. */
  private readonly speech: Record<ArkAnnouncePoliteness, string[]> = { polite: [], assertive: [] };
  private readonly speechTimers: Partial<Record<ArkAnnouncePoliteness, number>> = {};
  /** Quem tinha o foco antes de ele entrar na pilha. */
  private focusedBefore: HTMLElement | null = null;

  static get observedAttributes(): string[] {
    return ["theme", "position", "rich-colors", "close-button", "max-visible", "duration", "lang", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.build();
    window.addEventListener("ark-toast", this.handleToast as EventListener);
    window.addEventListener("ark-toast-dismiss", this.handleDismiss as EventListener);
    document.addEventListener("visibilitychange", this.syncClocks);
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    window.removeEventListener("ark-toast", this.handleToast as EventListener);
    window.removeEventListener("ark-toast-dismiss", this.handleDismiss as EventListener);
    document.removeEventListener("visibilitychange", this.syncClocks);

    for (const id of [...this.clocks.keys()]) this.clearClock(id);
  }

  attributeChangedCallback(): void {
    // Posição, rich-colors, close-button, lang e testid mudam os cards já montados: recria todos (sem reanimar a
    // entrada, que `entered` lembra). O que está saindo fica: um card novo apareceria inteiro até o fim da saída.
    this.keepFocus(() => {
      for (const card of this.cards()) if (!this.exiting.has(card.dataset.toastId ?? "")) card.remove();
      this.render();
    });
  }

  toast(options: ArkToastOptions): string {
    const id = options.id || `ark-toast-${Math.random().toString(36).slice(2, 10)}`;
    const item: ArkToastItem = {
      ...options,
      id,
      createdAt: Date.now(),
      type: options.type || "default"
    };

    const previous = this.toasts.find((toast) => toast.id === id);
    this.keepFocus(() => {
      // Mesmo id: o card antigo sai e o toast volta ao topo como um novo.
      if (previous) {
        this.cardOf(id)?.remove();
        this.entered.delete(id);
        this.exiting.delete(id);
      }
      this.toasts = [item, ...this.toasts.filter((toast) => toast.id !== id)];
      // O render agenda o fechamento dos visíveis; o mesmo id recomeça a contagem.
      this.clearClock(id);
      this.render();
    });
    // Um overlay aberto depois da pilha ficaria por cima dela: reentrar no top layer a põe acima de novo.
    this.raise();
    // O mesmo id com o mesmo texto não é um aviso novo para quem ouve.
    if (!previous || this.speechOf(previous) !== this.speechOf(item)) this.speak(item);

    return id;
  }

  dismiss(id?: string): void {
    if (!id) {
      for (const toast of [...this.toasts]) {
        this.dismiss(toast.id);
      }
      return;
    }

    if (this.exiting.has(id)) return;
    this.clearClock(id);

    const item = this.toasts.find((toast) => toast.id === id);
    const finalize = (): void => {
      // Reemitido com o mesmo id durante a saída: o que está na lista já é outro toast.
      if (item && !this.toasts.includes(item)) return;
      this.exiting.delete(id);
      this.entered.delete(id);
      this.toasts = this.toasts.filter((toast) => toast.id !== id);
      this.keepFocus(() => this.render());
    };

    const card = this.cardOf(id);
    if (card) {
      this.exiting.add(id);
      arkExit(card, this.getExitPreset()).then(finalize);
    } else {
      finalize();
    }
  }

  private cards(): HTMLElement[] {
    return Array.from(this.root?.querySelectorAll<HTMLElement>("[data-toast-id]") ?? []);
  }

  private cardOf(id: string): HTMLElement | null {
    // Pelo valor, e não por um seletor montado com ele: o id é do app, e o jsdom não tem `CSS.escape`.
    return this.cards().find((card) => card.dataset.toastId === id) ?? null;
  }

  private readonly handleToast = (event: Event): void => {
    const detail = (event as CustomEvent<ArkToastOptions & { id?: string }>).detail;
    if (!detail?.title) return;
    this.toast(detail);
  };

  private readonly handleDismiss = (event: Event): void => {
    const detail = (event as CustomEvent<{ id?: string }>).detail;
    this.dismiss(detail?.id);
  };

  private getPosition(): ArkToastPosition {
    const position = (this.getAttribute("position") || "bottom-right").toLowerCase();
    if (
      position === "top-left" ||
      position === "top-center" ||
      position === "top-right" ||
      position === "bottom-left" ||
      position === "bottom-center" ||
      position === "bottom-right"
    ) {
      return position;
    }
    return "bottom-right";
  }

  private getMaxVisible(): number {
    const parsed = Number(this.getAttribute("max-visible") || "4");
    if (!Number.isFinite(parsed)) return 4;
    return Math.max(1, Math.floor(parsed));
  }

  private getBaseDuration(): number {
    const parsed = Number(this.getAttribute("duration") || "4000");
    if (Number.isNaN(parsed)) return 4000;
    return Math.max(0, Math.floor(parsed));
  }

  private getCloseLabel(): string {
    return resolveLocale(this.getAttribute("lang")).close;
  }

  private hasCloseButton(): boolean {
    return !this.hasAttribute("close-button") || this.getAttribute("close-button") !== "false";
  }

  private hasRichColors(): boolean {
    return this.hasAttribute("rich-colors");
  }

  // --- Prazo ---

  private clearClock(id: string): void {
    window.clearTimeout(this.clocks.get(id)?.timer);
    this.clocks.delete(id);
  }

  /** Dá ao toast o prazo dele, ainda parado: o `syncClocks` é que o põe para correr. */
  private setClock(toast: ArkToastItem): void {
    const own = toast.duration ?? Number.NaN;
    const duration = Number.isNaN(own) ? this.getBaseDuration() : own;
    // 0 e Infinity mantêm o toast até ser fechado; o navegador trataria Infinity como atraso zero.
    if (duration <= 0 || duration === Number.POSITIVE_INFINITY || toast.type === "loading") return;
    this.clocks.set(toast.id, { left: duration, since: 0 });
  }

  // Com o ponteiro ou o foco num toast, ou com a aba oculta, ninguém perde o que está lendo nem o botão em que chegou:
  // os prazos param, e depois seguem de onde estavam. Param todos, porque a saída de um desloca os outros.
  private isHeld(): boolean {
    // Pelo `visibilityState`: o `hidden` do jsdom é verdadeiro por padrão.
    if (document.visibilityState === "hidden" || this.pointed?.isConnected) return true;
    return !!this.root?.contains(document.activeElement);
  }

  private readonly syncClocks = (): void => {
    const held = this.isHeld();
    const now = performance.now();
    for (const [id, clock] of this.clocks) {
      if (held && clock.timer !== undefined) {
        window.clearTimeout(clock.timer);
        clock.timer = undefined;
        clock.left = Math.max(0, clock.left - (now - clock.since));
      } else if (!held && clock.timer === undefined) {
        clock.since = now;
        clock.timer = window.setTimeout(() => this.dismiss(id), timerDelay(clock.left));
      }
    }
  };

  private readonly handlePointerOver = (event: PointerEvent): void => {
    this.pointed = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-toast-id]") : null;
    this.syncClocks();
  };

  private readonly handlePointerLeave = (): void => {
    this.pointed = null;
    this.syncClocks();
  };

  // --- Leitor de tela ---

  private getTypeText(type: ArkToastType): string {
    const locale = resolveLocale(this.getAttribute("lang"));
    if (type === "success") return locale.toastSuccess;
    if (type === "info") return locale.toastInfo;
    if (type === "warning") return locale.toastWarning;
    if (type === "error") return locale.toastError;
    if (type === "loading") return locale.loading;
    return "";
  }

  private isUrgent(type: ArkToastType): boolean {
    return type === "error" || type === "warning";
  }

  /** O que o leitor de tela ouve: título e descrição, com o tipo em palavras na frente quando é erro ou aviso. */
  private speechOf(toast: ArkToastItem): string {
    const title = this.isUrgent(toast.type) ? `${this.getTypeText(toast.type)}: ${toast.title}` : toast.title;
    return [title, toast.description ?? ""]
      .map((text) => text.trim())
      .filter(Boolean)
      .map((text) => (/[.!?…:;]$/.test(text) ? text : `${text}.`))
      .join(" ");
  }

  // O announce() guarda só o último texto de cada urgência durante a janela dele, e de três toasts seguidos sobraria um.
  // Os textos se acumulam até ela passar e saem num anúncio só. O timer daqui é criado depois do timer do announce(),
  // com o mesmo atraso: a lista só esvazia com o texto já escrito.
  private speak(toast: ArkToastItem): void {
    if (!this.isConnected) return;
    const politeness = this.isUrgent(toast.type) ? "assertive" : "polite";
    const texts = this.speech[politeness];
    const text = this.speechOf(toast);
    if (!texts.includes(text)) texts.push(text);
    announce(texts.join(" "), politeness);
    window.clearTimeout(this.speechTimers[politeness]);
    this.speechTimers[politeness] = window.setTimeout(() => {
      texts.length = 0;
    }, ANNOUNCE_WINDOW);
  }

  // --- Foco ---

  // O clique num botão do toast não tira o foco do campo em que a pessoa estava: o botão sai da página logo depois, e
  // o foco sairia com ele.
  private readonly handleMouseDown = (event: MouseEvent): void => {
    if (event.target instanceof Element && event.target.closest("button")) event.preventDefault();
  };

  private readonly handleFocusIn = (event: FocusEvent): void => {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && !this.root?.contains(from)) this.focusedBefore = from;
    this.syncClocks();
  };

  // Pelo teclado o foco entra no botão, e o card que sai o deixaria no body: a pessoa recomeçaria a página. Ele vai para
  // o mesmo botão do card refeito, senão para o card vizinho, senão para onde estava antes de entrar na pilha.
  private keepFocus(change: () => void): void {
    const active = document.activeElement;
    const card = active && this.root?.contains(active) ? active.closest<HTMLElement>("[data-toast-id]") : null;
    const cards = card ? this.cards() : [];
    change();
    if (!card || card.isConnected) return;

    const id = card.dataset.toastId ?? "";
    const again = this.cardOf(id)?.querySelector<HTMLElement>(`[data-ark="${active?.getAttribute("data-ark")}"]`);
    const at = cards.indexOf(card);
    const others = [this.cardOf(id), ...cards.slice(at + 1), ...cards.slice(0, at).reverse()];
    const other = others
      .filter((el): el is HTMLElement => !!el?.isConnected && !this.exiting.has(el.dataset.toastId ?? ""))
      .flatMap((el) => focusableElements(el).slice(0, 1))[0];
    (again ?? other ?? this.focusedBefore)?.focus();
  }

  // --- Pilha no top layer ---

  // A pilha entra no top layer enquanto há toasts e sai quando esvazia; o display fica no components.css.
  private syncPopover(): void {
    if (!this.root || typeof this.root.showPopover !== "function") return;
    const open = isPopoverOpen(this.root);
    try {
      if (this.toasts.length > 0 && !open) {
        this.root.showPopover();
      } else if (this.toasts.length === 0 && open) {
        this.root.hidePopover();
      }
    } catch {
      // Desconectado no meio: nada a fazer.
    }
  }

  private raise(): void {
    if (!this.root || !isPopoverOpen(this.root) || typeof this.root.hidePopover !== "function") return;
    // Esconder tiraria o foco de um toast que o usuário está lendo pelo teclado: nesse caso fica onde está.
    if (this.root.contains(document.activeElement)) return;
    try {
      this.root.hidePopover();
      this.root.showPopover();
    } catch {
      // Desconectado no meio: nada a fazer.
    }
  }

  private getPalette(): ArkToasterPalette {
    // Redefine o que o UA dá a [popover] (inset, margin, border, padding, overflow, cores); o display vem do
    // components.css, para a pilha vazia ficar oculta mesmo com display do autor. A pilha não passa da tela, nem da
    // área segura do aparelho: o que não couber rola, com o toast mais novo à vista. É também o contêiner das classes
    // `@max` dos cards.
    return {
      stack:
        "ark:@container ark:fixed ark:inset-auto ark:m-0 ark:max-h-[calc(100dvh-var(--ark-safe-area-top,0px)-var(--ark-safe-area-bottom,0px))] ark:w-full ark:max-w-sm ark:flex-col ark:gap-3 ark:overflow-x-hidden ark:overflow-y-auto ark:overscroll-contain ark:border-0 ark:bg-transparent ark:p-4 ark:text-inherit ark:pointer-events-none",
      toastBase:
        "ark:pointer-events-auto ark:rounded-xl ark:border ark:bg-surface/95 ark:p-4 ark:shadow-lg ark:backdrop-blur",
      title: "ark:text-sm ark:font-semibold ark:[overflow-wrap:anywhere] ark:text-fg",
      description: "ark:mt-1 ark:text-xs ark:[overflow-wrap:anywhere] ark:text-fg-soft",
      closeButton:
        "ark:rounded-md ark:border ark:border-border-strong ark:px-2 ark:py-1 ark:text-xs ark:transition ark:hover:bg-surface-muted",
      actionButton:
        "ark:rounded-md ark:px-2 ark:py-1 ark:text-xs ark:font-medium ark:text-primary-fg ark:bg-primary ark:transition ark:hover:bg-primary-hover",
      cancelButton:
        "ark:rounded-md ark:px-2 ark:py-1 ark:text-xs ark:font-medium ark:transition ark:hover:bg-surface-muted"
    };
  }

  private getEnterPreset(): ArkMotionPreset {
    return this.getPosition().startsWith("top") ? "slide-down" : "slide-up";
  }

  private getExitPreset(): ArkMotionPreset {
    const position = this.getPosition();
    if (position.endsWith("right")) return "slide-right";
    if (position.endsWith("left")) return "slide-left";
    return "fade";
  }

  private getPositionClasses(position: ArkToastPosition): string {
    // A borda da tela, ou a da área segura do aparelho.
    const top = "ark:top-(--ark-safe-area-top,0px)";
    const bottom = "ark:bottom-(--ark-safe-area-bottom,0px)";
    const left = "ark:left-(--ark-safe-area-left,0px)";
    const right = "ark:right-(--ark-safe-area-right,0px)";
    if (position === "top-left") return `${left} ${top} ark:items-start`;
    if (position === "top-center") return `ark:left-1/2 ${top} ark:-translate-x-1/2 ark:items-center`;
    if (position === "top-right") return `${right} ${top} ark:items-end`;
    if (position === "bottom-left") return `${bottom} ${left} ark:items-start`;
    if (position === "bottom-center") return `${bottom} ark:left-1/2 ark:-translate-x-1/2 ark:items-center`;
    return `${bottom} ${right} ark:items-end`;
  }

  /** Borda, fundo e texto na cor do tipo; vazio sem `rich-colors` ou no tipo padrão. */
  private getToastTypeClasses(type: ArkToastType): string {
    if (!this.hasRichColors()) return "";

    // O tom suave é translúcido no tema escuro. Entra como imagem, por cima do fundo do card: sozinho, deixaria a
    // página aparecer através do toast.
    if (type === "success") {
      return "ark:border-success-border/60 ark:bg-[linear-gradient(var(--ark-color-success-soft),var(--ark-color-success-soft))] ark:text-success-soft-fg";
    }
    if (type === "info" || type === "loading") {
      return "ark:border-info-border/60 ark:bg-[linear-gradient(var(--ark-color-info-soft),var(--ark-color-info-soft))] ark:text-info-soft-fg";
    }
    if (type === "warning") {
      return "ark:border-warning-border/60 ark:bg-[linear-gradient(var(--ark-color-warning-soft),var(--ark-color-warning-soft))] ark:text-warning-soft-fg";
    }
    if (type === "error") {
      return "ark:border-danger-border/60 ark:bg-[linear-gradient(var(--ark-color-danger-soft),var(--ark-color-danger-soft))] ark:text-danger-soft-fg";
    }

    return "";
  }

  private build(): void {
    if (!this.root) {
      this.root = document.createElement("div");
      this.root.setAttribute("part", "stack");
      this.root.setAttribute("popover", "manual");
      this.root.addEventListener("mousedown", this.handleMouseDown);
      this.root.addEventListener("focusin", this.handleFocusIn);
      this.root.addEventListener("focusout", this.syncClocks);
      this.root.addEventListener("pointerover", this.handlePointerOver);
      this.root.addEventListener("pointerleave", this.handlePointerLeave);
      this.appendChild(this.root);
    }

    this.render();
  }

  // Incremental: os cards da lista ficam onde estão (recriar um card focado jogaria o foco do teclado no body e
  // o leitor de tela perderia o toast que estava lendo, e um card em saída perderia a animação), os que saíram da
  // lista vão embora e só os novos são criados, cada um na posição da lista (o mais novo no topo).
  private render(): void {
    if (!this.root) return;

    const palette = this.getPalette();
    this.root.className = `${palette.stack} ${this.getPositionClasses(this.getPosition())}`;
    applyTestHooks(this, "toaster", this.root);
    this.syncPopover();

    // Até max-visible cards; o excedente (os mais antigos) espera na fila com o relógio parado e entra quando um sai.
    const visible = this.toasts.slice(0, this.getMaxVisible());
    const activeIds = new Set(visible.map((toast) => toast.id));
    for (const toast of this.toasts) {
      if (!activeIds.has(toast.id)) {
        this.clearClock(toast.id);
      } else if (!this.clocks.has(toast.id) && !this.exiting.has(toast.id)) {
        this.setClock(toast);
      }
    }
    for (const id of this.entered) {
      if (!activeIds.has(id)) this.entered.delete(id);
    }

    const existing = new Map<string, HTMLElement>();
    for (const card of this.cards()) {
      const id = card.dataset.toastId ?? "";
      if (activeIds.has(id)) {
        existing.set(id, card);
      } else {
        card.remove();
      }
    }

    // Do mais antigo (fim da pilha) ao mais novo: um card novo entra antes do card do toast seguinte na lista.
    let next: HTMLElement | null = null;
    for (let index = visible.length - 1; index >= 0; index--) {
      const toast = visible[index];
      let card = existing.get(toast.id);
      if (!card) {
        card = this.buildCard(toast, palette);
        this.root.insertBefore(card, next);
        if (!this.entered.has(toast.id)) {
          this.entered.add(toast.id);
          arkEnter(card, this.getEnterPreset());
        }
      }
      next = card;
    }
    // No fim: o card que saiu pode ser o que estava sob o ponteiro ou com o foco.
    this.syncClocks();
  }

  private buildCard(toast: ArkToastItem, palette: ArkToasterPalette): HTMLElement {
    const card = document.createElement("section");
    card.setAttribute("part", "toast");
    card.dataset.toastId = toast.id;
    card.dataset.toastType = toast.type;
    // Cada card compartilha o hook "toaster-toast"; desambigue via data-toast-id.
    applyTestHooks(this, "toaster", card, "toast");
    // A borda do tipo ou a neutra, nunca as duas: juntas no mesmo nó, vence a que vem depois na folha, não a do tipo.
    const typeClasses = this.getToastTypeClasses(toast.type);
    card.className = `${palette.toastBase} ${typeClasses || "ark:border-border"}`;
    // O cinza dos botões não tem contraste sobre o fundo colorido.
    const buttonText = typeClasses ? "ark:text-fg-soft" : "ark:text-fg-muted";

    // Numa pilha estreita em relação à letra (letra grande no celular) as linhas quebram: o ícone em cima, o texto na
    // largura toda e os botões embaixo.
    const row = document.createElement("div");
    row.className = "ark:flex ark:items-start ark:gap-3 ark:@max-[14rem]:flex-wrap";

    const { svg, tone } = TYPE_ICONS[toast.type] ?? TYPE_ICONS.default;
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.className = `ark:mt-0.5 ark:inline-flex ark:h-5 ark:w-5 ark:shrink-0 ${tone}`;
    // O spinner já é um anel e dispensa o contorno.
    if (toast.type !== "loading") icon.classList.add("ark:rounded-full", "ark:border", "ark:border-current/20");
    icon.innerHTML = svg;

    // O tipo em palavras, para quem volta ao toast pelo leitor de tela. Fora do título, que segue só com o texto do app.
    const typeText = document.createElement("span");
    typeText.className = "ark:sr-only";
    typeText.textContent = this.getTypeText(toast.type);

    const content = document.createElement("div");
    content.className = "ark:min-w-0 ark:flex-1 ark:@max-[14rem]:basis-32";

    const title = document.createElement("h4");
    title.className = palette.title;
    applyTestHooks(this, "toaster", title, "toast-title");
    title.textContent = toast.title;
    content.appendChild(title);

    if (toast.description) {
      const description = document.createElement("p");
      description.className = palette.description;
      applyTestHooks(this, "toaster", description, "toast-description");
      description.textContent = toast.description;
      content.appendChild(description);
    }

    row.appendChild(icon);
    if (typeText.textContent) row.appendChild(typeText);
    row.appendChild(content);

    if (this.hasCloseButton()) {
      const close = document.createElement("button");
      close.type = "button";
      close.className = `${palette.closeButton} ${buttonText}`;
      applyTestHooks(this, "toaster", close, "toast-close");
      close.textContent = this.getCloseLabel();
      close.addEventListener("click", () => this.dismiss(toast.id));
      row.appendChild(close);
    }

    card.appendChild(row);

    if (toast.actionLabel || toast.cancelLabel) {
      const actions = document.createElement("div");
      actions.className = "ark:mt-3 ark:flex ark:items-center ark:justify-end ark:gap-2 ark:@max-[14rem]:flex-wrap";

      if (toast.cancelLabel) {
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = `${palette.cancelButton} ${buttonText}`;
        applyTestHooks(this, "toaster", cancel, "toast-cancel");
        cancel.textContent = toast.cancelLabel;
        cancel.addEventListener("click", () => this.dismiss(toast.id));
        actions.appendChild(cancel);
      }

      if (toast.actionLabel) {
        const action = document.createElement("button");
        action.type = "button";
        action.className = palette.actionButton;
        applyTestHooks(this, "toaster", action, "toast-action");
        action.textContent = toast.actionLabel;
        action.addEventListener("click", () => {
          this.dispatchEvent(
            new CustomEvent("ark-toast-action", {
              detail: { id: toast.id, actionId: toast.actionId || null },
              bubbles: true,
              composed: true
            })
          );
          this.dismiss(toast.id);
        });
        actions.appendChild(action);
      }

      card.appendChild(actions);
    }

    return card;
  }
}

export default ArkToaster;
