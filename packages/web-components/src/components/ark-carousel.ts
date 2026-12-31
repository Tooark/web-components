import type { ArkCarouselSnap, ArkIntent } from "@tooark/core";
import { prefersReducedMotion } from "@tooark/core";
import { HTMLElementBase } from "./html-element-base";
import { NARROW_HYSTERESIS, pxAttr } from "./narrow-host";
import { OwnNodes } from "./own-nodes";
import { onReducedMotion } from "./reduced-motion";
import { applyTestHooks } from "./test-hooks";
import { timerDelay } from "./timer-delay";
import { upgradeProperties } from "./upgrade-properties";

type ArkCarouselPalette = {
  frame: string;
  arrowButton: string;
  dotButton: string;
  dotActive: string;
  dotInactive: string;
};

/**
 * Marca os nós criados pelo componente (overlay de setas/dots) para
 * distingui-los dos slides do usuário sem tocar nestes.
 */
const CHROME_ATTR = "data-ark-chrome";

/** Quanto o ponteiro anda, em px, para o aperto deixar de ser clique e virar arrasto. */
const DRAG_THRESHOLD = 4;

/** Campos do slide, onde o aperto não começa um arrasto. */
const FIELD_SELECTOR = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/**
 * Carousel com CSS scroll snap: o PRÓPRIO host é o container rolável e os
 * slides são os filhos diretos, exatamente onde o usuário os declarou — nada
 * é movido, então frameworks podem adicionar e remover slides à vontade.
 * Setas e dots vivem num overlay `position: sticky` (ver components.css).
 * Arrasto com mouse é emulado; touch/trackpad usam a rolagem nativa. O aperto
 * só vira arrasto depois de alguns pixels: até lá é um clique comum, e os
 * botões, links e campos do slide respondem.
 */
export class ArkCarousel extends HTMLElementBase {
  static readonly tagName = "ark-carousel";

  private overlayEl: HTMLDivElement | null = null;
  /** As setas e os pontos voltam ao início quando o app troca os slides de uma vez. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.overlayEl] }));
  private dotsEl: HTMLDivElement | null = null;
  private arrowPrevEl: HTMLButtonElement | null = null;
  private arrowNextEl: HTMLButtonElement | null = null;

  private currentIndex = 0;
  /** Quantos slides aparecem por vez. */
  private perView = 1;
  private autoplayId: number | null = null;
  private scrollTimer: number | null = null;
  private scrollFrame: number | null = null;
  private mountFrame: number | null = null;
  /** Quadro agendado para mostrar outro número de slides. */
  private fitFrame: number | null = null;
  private observer: MutationObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private stopMotionWatch: (() => void) | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;

  // Arrasto com mouse.
  private dragging = false;
  private dragPointerId = 0;
  private dragStartX = 0;
  private dragStartScroll = 0;
  private dragMoved = false;

  static get observedAttributes(): string[] {
    return [
      "theme",
      "intent",
      "accent-color",
      "slides-per-view",
      "min-slide-width",
      "gap",
      "start-index",
      "loop",
      "autoplay",
      "autoplay-delay",
      "show-dots",
      "show-arrows",
      "drag-free",
      "snap",
      "class",
      "testid"
    ];
  }

  private listening = false;

  /**
   * Liga os ouvintes do host, uma vez, no primeiro connect. No construtor eles entrariam na zona do Angular, que cria o
   * elemento dentro dela: cada movimento do ponteiro seria uma detecção de mudanças, e o autoplay religado por eles não
   * deixaria o app estabilizar.
   */
  private listen(): void {
    if (this.listening) return;
    this.listening = true;
    this.addEventListener("scroll", this.handleScroll, { passive: true });
    this.addEventListener("pointerdown", this.handlePointerDown);
    this.addEventListener("pointermove", this.handlePointerMove);
    this.addEventListener("pointerup", this.handlePointerUp);
    this.addEventListener("pointercancel", this.handlePointerUp);
    this.addEventListener("dragstart", this.handleDragStart);
    // Um slider ou uma alça dentro do slide capturou o ponteiro: o gesto é dele.
    this.addEventListener("gotpointercapture", (event) => {
      if (event.target !== this && event.pointerId === this.dragPointerId) this.endDrag();
    });
    // Um arrasto não deve virar click no slide.
    this.addEventListener(
      "click",
      (event) => {
        if (this.dragMoved) {
          event.preventDefault();
          event.stopPropagation();
          this.dragMoved = false;
        }
      },
      { capture: true }
    );
    this.addEventListener("mouseenter", this.handleMouseEnter);
    this.addEventListener("mouseleave", this.handleMouseLeave);
    this.addEventListener("focusin", this.handleMouseEnter);
    this.addEventListener("focusout", this.handleMouseLeave);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.listen();
    this.ownNodes.connect();
    this.build();

    if (!this.observer) {
      this.observer = new MutationObserver((records) => {
        // Só reage a slides do usuário; ignora as mutações do próprio overlay.
        const relevant = records.some((record) =>
          [...record.addedNodes, ...record.removedNodes].some(
            (node) => node instanceof HTMLElement && !node.hasAttribute(CHROME_ATTR)
          )
        );
        if (relevant) this.handleSlidesChanged();
      });
      this.observer.observe(this, { childList: true });
    }

    if (!this.resizeObserver && typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => {
        this.renderDots();
        this.goTo(this.currentIndex, { behavior: "auto" });
        this.refit();
      });
      this.resizeObserver.observe(this);
    }

    this.stopMotionWatch ??= onReducedMotion(() => this.stopAutoplay());

    this.currentIndex = this.normalizeIndex(this.getStartIndex());
    // O offsetLeft dos slides só existe depois do layout, então o posicionamento inicial espera um frame. Ele parte
    // do índice ATUAL, não do start-index: um next()/click no primeiro frame já mudou o índice e disparou o evento, e
    // voltar ao início aqui deixava a rolagem suave seguir sozinha até o slide, com um segundo ark-slide-change.
    this.mountFrame = requestAnimationFrame(() => {
      this.mountFrame = null;
      this.goTo(this.currentIndex, { behavior: "auto" });
      this.startAutoplay();
    });
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    if (this.mountFrame !== null) {
      cancelAnimationFrame(this.mountFrame);
      this.mountFrame = null;
    }
    if (this.fitFrame !== null) cancelAnimationFrame(this.fitFrame);
    this.fitFrame = null;
    this.stopAutoplay();
    this.endDrag();
    this.observer?.disconnect();
    this.observer = null;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.stopMotionWatch?.();
    this.stopMotionWatch = null;
    this.clearScrollTimer();
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;

    // Antes da comparação: regravar o mesmo start-index volta ao slide pedido.
    if (name === "start-index") {
      this.goTo(this.getStartIndex(), { emit: true });
      return;
    }
    if (oldValue === newValue) return;

    this.build();
    this.startAutoplay();
  }

  /** Índice do slide atual (primeiro visível). */
  get index(): number {
    return this.currentIndex;
  }

  /** Slides do usuário: filhos diretos que não são o overlay do componente. */
  get slides(): HTMLElement[] {
    return Array.from(this.children).filter(
      (node): node is HTMLElement => node instanceof HTMLElement && !node.hasAttribute(CHROME_ATTR)
    );
  }

  next(): void {
    this.stopAutoplay();
    this.goTo(this.currentIndex + 1, { emit: true });
  }

  prev(): void {
    this.stopAutoplay();
    this.goTo(this.currentIndex - 1, { emit: true });
  }

  // --- Atributos ---

  private getIntent(): ArkIntent {
    const intent = (this.getAttribute("intent") || "primary").toLowerCase();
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

  private getAccentColor(): string | null {
    const color = this.getAttribute("accent-color")?.trim();
    return color || null;
  }

  private getSlidesPerView(): number {
    const parsed = Number(this.getAttribute("slides-per-view") || "1");
    if (!Number.isFinite(parsed)) return 1;
    return Math.max(1, Math.floor(parsed));
  }

  /**
   * Quantos slides mostrar por vez: os de `slides-per-view` ou, com `min-slide-width`, só os que cabem sem ficar mais
   * estreitos que isso. `slack` é uma parte da largura, em px, que não entra na conta.
   */
  private slidesThatFit(slack = 0): number {
    const most = this.getSlidesPerView();
    const min = pxAttr(this, "min-slide-width", 0);
    // Sem layout (numa aba escondida) não há largura para dividir.
    if (min === 0 || this.clientWidth === 0) return most;
    const { paddingLeft, paddingRight } = getComputedStyle(this);
    const room = this.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight) - slack;
    const gap = this.getGap();
    return Math.max(1, Math.min(most, Math.floor((room + gap) / (min + gap))));
  }

  // A largura do carrossel mudou. No quadro seguinte, porque outro número de slides muda também a altura dele, o que
  // dentro do ResizeObserver faria o navegador acusar um laço.
  private refit(): void {
    if (this.fitFrame !== null || this.clientWidth === 0 || this.nextPerView() === this.perView) return;
    this.fitFrame = requestAnimationFrame(() => {
      this.fitFrame = null;
      if (this.nextPerView() === this.perView) return;
      const before = this.currentIndex;
      this.build();
      this.goTo(this.currentIndex, { behavior: "auto" });
      if (this.currentIndex !== before) this.emitSlideChange();
    });
  }

  /** Para mostrar mais slides que agora, a largura tem de passar da conta com folga. */
  private nextPerView(): number {
    const fit = this.slidesThatFit();
    return fit > this.perView ? Math.max(this.perView, this.slidesThatFit(NARROW_HYSTERESIS)) : fit;
  }

  private getGap(): number {
    const parsed = Number(this.getAttribute("gap") || "12");
    if (!Number.isFinite(parsed)) return 12;
    return Math.max(0, parsed);
  }

  private getStartIndex(): number {
    const parsed = Number(this.getAttribute("start-index") || "0");
    if (!Number.isFinite(parsed)) return 0;
    return Math.max(0, Math.floor(parsed));
  }

  private isLoopEnabled(): boolean {
    return this.hasAttribute("loop");
  }

  private isAutoplayEnabled(): boolean {
    return this.hasAttribute("autoplay");
  }

  private getAutoplayDelay(): number {
    const parsed = Number(this.getAttribute("autoplay-delay") || "4200");
    if (!Number.isFinite(parsed)) return 4200;
    return Math.max(1200, parsed);
  }

  private shouldShowDots(): boolean {
    return !this.hasAttribute("show-dots") || this.getAttribute("show-dots") !== "false";
  }

  private shouldShowArrows(): boolean {
    return !this.hasAttribute("show-arrows") || this.getAttribute("show-arrows") !== "false";
  }

  private getSnapMode(): ArkCarouselSnap {
    const value = (this.getAttribute("snap") || "mandatory").toLowerCase();
    return value === "proximity" ? "proximity" : "mandatory";
  }

  private getMaxIndex(): number {
    return Math.max(0, this.slides.length - this.perView);
  }

  private normalizeIndex(index: number): number {
    const maxIndex = this.getMaxIndex();
    if (maxIndex <= 0) return 0;

    if (this.isLoopEnabled()) {
      if (index < 0) return maxIndex;
      if (index > maxIndex) return 0;
      return index;
    }

    return Math.min(maxIndex, Math.max(0, index));
  }

  private getPalette(intent: ArkIntent): ArkCarouselPalette {
    const byIntent: Record<ArkIntent, { dotActive: string; frameBorder: string }> = {
      primary: { dotActive: "ark:border-primary ark:bg-primary", frameBorder: "ark:border-border" },
      secondary: { dotActive: "ark:border-secondary ark:bg-secondary", frameBorder: "ark:border-border" },
      success: { dotActive: "ark:border-success ark:bg-success", frameBorder: "ark:border-success-border" },
      // O amarelo do intent não chega a 3:1 sobre a moldura no tema claro; o do anel de foco chega.
      warning: { dotActive: "ark:border-warning-ring ark:bg-warning-ring", frameBorder: "ark:border-warning-border" },
      danger: { dotActive: "ark:border-danger ark:bg-danger", frameBorder: "ark:border-danger-border" },
      info: { dotActive: "ark:border-info ark:bg-info", frameBorder: "ark:border-info-border" },
      neutral: { dotActive: "ark:border-neutral ark:bg-neutral", frameBorder: "ark:border-neutral-border" }
    };

    const intentStyles = byIntent[intent];
    return {
      frame: `ark:rounded-2xl ark:border ark:bg-surface-muted ark:shadow-lg ${intentStyles.frameBorder}`,
      arrowButton:
        "ark:inline-flex ark:h-9 ark:w-9 ark:items-center ark:justify-center ark:rounded-full ark:border ark:border-border-strong ark:bg-surface ark:text-fg-soft ark:transition ark:hover:bg-surface-muted ark:focus:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-ring ark:aria-disabled:opacity-40 ark:aria-disabled:cursor-not-allowed",
      // O alvo tem 24px (menos só quando a fila não cabe) e o círculo desenhado dentro dele, 10px.
      dotButton:
        "ark:group ark:pointer-events-auto ark:flex ark:h-6 ark:w-6 ark:items-center ark:justify-center ark:rounded-full",
      // Cheio e vazado, e não duas cores: a borda grossa mantém a diferença até nas cores forçadas do sistema.
      dotActive: `ark:h-2.5 ark:w-2.5 ark:shrink-0 ark:rounded-full ark:transition ark:border-5 ${intentStyles.dotActive}`,
      dotInactive:
        "ark:h-2.5 ark:w-2.5 ark:shrink-0 ark:rounded-full ark:transition ark:border ark:border-fg-muted ark:group-hover:bg-fg-placeholder"
    };
  }

  // --- Navegação ---

  private slideOffset(index: number): number {
    const slide = this.slides[index];
    return slide ? slide.offsetLeft : 0;
  }

  private goTo(index: number, options?: { emit?: boolean; behavior?: ScrollBehavior }): void {
    // A leitura pendente é da rolagem anterior: disparando agora, devolveria o índice ao slide de antes.
    this.clearScrollTimer();
    const nextIndex = this.normalizeIndex(index);
    const changed = nextIndex !== this.currentIndex;
    this.currentIndex = nextIndex;

    const behavior: ScrollBehavior = options?.behavior ?? (prefersReducedMotion() ? "auto" : "smooth");
    const left = this.slideOffset(nextIndex);
    if (Math.abs(this.scrollLeft - left) > 1) {
      this.scrollTo({ left, behavior });
    }

    this.renderDots();
    this.syncArrowState();

    if (changed && options?.emit) {
      this.emitSlideChange();
    }
  }

  private emitSlideChange(): void {
    this.dispatchEvent(
      new CustomEvent("ark-slide-change", {
        detail: { index: this.currentIndex },
        bubbles: true,
        composed: true
      })
    );
  }

  /** Índice do slide mais próximo da borda esquerda visível. */
  private indexFromScroll(): number {
    const slides = this.slides;
    if (slides.length === 0) return 0;
    const left = this.scrollLeft;
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    slides.forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft - left);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return Math.min(best, this.getMaxIndex());
  }

  private clearScrollTimer(): void {
    if (this.scrollTimer !== null) window.clearTimeout(this.scrollTimer);
    if (this.scrollFrame !== null) cancelAnimationFrame(this.scrollFrame);
    this.scrollTimer = null;
    this.scrollFrame = null;
  }

  private readonly handleScroll = (): void => {
    this.clearScrollTimer();
    // Rolagem nativa (touch/trackpad/setas): sincroniza o índice ao parar.
    this.scrollTimer = window.setTimeout(() => {
      this.scrollTimer = null;
      // Com a página ocupada, os 80 ms passam no meio da rolagem suave. Um quadro sem `scroll` novo confirma que ela
      // parou: o evento sai antes deste callback e o cancela.
      this.scrollFrame = requestAnimationFrame(() => {
        this.scrollFrame = null;
        this.readScroll();
      });
    }, 80);
  };

  /** A rolagem parou: o slide mais próximo da borda passa a ser o atual. */
  private readScroll(): void {
    const index = this.indexFromScroll();
    if (index === this.currentIndex) return;
    this.currentIndex = index;
    this.renderDots();
    this.syncArrowState();
    this.emitSlideChange();
  }

  private handleSlidesChanged(): void {
    this.slides.forEach((slide, index) => {
      applyTestHooks(this, "carousel", slide, `slide-${index}`);
    });
    this.currentIndex = this.normalizeIndex(this.currentIndex);
    this.renderDots();
    this.syncArrowState();
    this.startAutoplay();
  }

  // --- Arrasto com mouse (touch usa a rolagem nativa) ---

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== "mouse" || event.button !== 0 || this.slides.length <= 1) return;
    // Nas setas e nos pontos o aperto é do controle; num campo, o mouse marca o texto ou move o valor.
    const target = event.target as HTMLElement | null;
    if (target && (this.overlayEl?.contains(target) || target.closest(FIELD_SELECTOR))) return;

    this.dragging = true;
    this.dragMoved = false;
    this.dragPointerId = event.pointerId;
    this.dragStartX = event.clientX;
    this.dragStartScroll = this.scrollLeft;
    this.stopAutoplay();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.dragPointerId) return;
    // Soltou fora do carousel antes da captura: o pointerup não passou por aqui.
    if (event.buttons === 0) {
      this.handlePointerUp(event);
      return;
    }

    const delta = event.clientX - this.dragStartX;
    if (!this.dragMoved) {
      if (Math.abs(delta) <= DRAG_THRESHOLD) return;
      // Capturar já no aperto mandaria o click para o host: o botão e o link do slide não respondiam.
      this.dragMoved = true;
      this.setAttribute("data-ark-dragging", "");
      window.getSelection()?.removeAllRanges();
      try {
        this.setPointerCapture(event.pointerId);
      } catch {
        // Ponteiro simulado (testes): sem captura, o arrasto segue enquanto ele está sobre o carousel.
      }
    }
    this.scrollLeft = this.dragStartScroll - delta;
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.dragging || event.pointerId !== this.dragPointerId) return;
    const moved = this.dragMoved;
    this.endDrag();
    // Sem arrasto foi um clique. Com drag-free a faixa fica onde parou, e o índice sai da própria rolagem.
    if (!moved || this.hasAttribute("drag-free")) return;
    this.goTo(this.indexFromScroll(), { emit: true });
  };

  /** O arrastar e soltar do navegador (imagem, link, texto marcado) tomaria o ponteiro no meio do gesto. */
  private readonly handleDragStart = (event: DragEvent): void => {
    if (!this.dragging) return;
    const source = event.target instanceof Element ? event.target.closest('[draggable="true"]') : null;
    if (!source || !this.contains(source)) {
      event.preventDefault();
      return;
    }
    // Este arrasto é do app: o gesto do carousel acaba aqui, de volta ao slide.
    this.endDrag();
    this.goTo(this.currentIndex, { behavior: "auto" });
  };

  private endDrag(): void {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.hasPointerCapture?.(this.dragPointerId)) this.releasePointerCapture(this.dragPointerId);
    // Restaurar o snap faz o navegador "encaixar" no slide mais próximo.
    this.removeAttribute("data-ark-dragging");
    // O click do arrasto vem na mesma leva de eventos. Quando não vem, a marca não pode engolir o clique seguinte.
    window.setTimeout(() => {
      this.dragMoved = false;
    }, 0);
  }

  // --- Autoplay ---

  private readonly handleMouseEnter = (): void => {
    this.stopAutoplay();
  };

  private readonly handleMouseLeave = (): void => {
    this.startAutoplay();
  };

  private startAutoplay(): void {
    this.stopAutoplay();

    // Movimento automático contínuo é desligado com prefers-reduced-motion.
    if (!this.isAutoplayEnabled() || this.slides.length <= 1 || prefersReducedMotion()) return;
    if (this.matches(":hover, :focus-within")) return;

    this.autoplayId = window.setInterval(() => {
      this.goTo(this.currentIndex + 1, { emit: true });
    }, timerDelay(this.getAutoplayDelay()));
  }

  private stopAutoplay(): void {
    if (this.autoplayId !== null) {
      window.clearInterval(this.autoplayId);
      this.autoplayId = null;
    }
  }

  // --- Overlay: setas e dots ---

  // Setas e pontos são criados uma vez e só atualizados: refazer o botão jogava o foco de quem está nele no <body>.

  private createArrow(label: string, glyph: string, go: () => void): HTMLButtonElement {
    const arrow = document.createElement("button");
    arrow.type = "button";
    arrow.setAttribute("aria-label", label);
    arrow.innerHTML = glyph;
    arrow.addEventListener("click", () => {
      if (arrow.getAttribute("aria-disabled") !== "true") go();
    });
    return arrow;
  }

  private renderArrows(): void {
    if (!this.shouldShowArrows()) {
      this.arrowPrevEl?.remove();
      this.arrowNextEl?.remove();
      this.arrowPrevEl = null;
      this.arrowNextEl = null;
      return;
    }

    if (!this.arrowPrevEl || !this.arrowNextEl) {
      this.arrowPrevEl = this.createArrow("Previous slide", "&#10094;", () => this.prev());
      this.arrowNextEl = this.createArrow("Next slide", "&#10095;", () => this.next());
      this.overlayEl?.prepend(this.arrowPrevEl, this.arrowNextEl);
    }

    const { arrowButton } = this.getPalette(this.getIntent());
    this.arrowPrevEl.className = `${arrowButton} ark:pointer-events-auto ark:absolute ark:left-2 ark:top-1/2 ark:-translate-y-1/2`;
    this.arrowNextEl.className = `${arrowButton} ark:pointer-events-auto ark:absolute ark:right-2 ark:top-1/2 ark:-translate-y-1/2`;
    applyTestHooks(this, "carousel", this.arrowPrevEl, "arrow-prev");
    applyTestHooks(this, "carousel", this.arrowNextEl, "arrow-next");

    const accentColor = this.getAccentColor() ?? "";
    this.arrowPrevEl.style.borderColor = accentColor;
    this.arrowNextEl.style.borderColor = accentColor;
  }

  private syncArrowState(): void {
    const loop = this.isLoopEnabled();
    this.setArrowDisabled(this.arrowPrevEl, !loop && this.currentIndex <= 0);
    this.setArrowDisabled(this.arrowNextEl, !loop && this.currentIndex >= this.getMaxIndex());
  }

  /** `aria-disabled`, e não `disabled`: quem chega à ponta pelo teclado continua com o foco na seta. */
  private setArrowDisabled(arrow: HTMLButtonElement | null, disabled: boolean): void {
    if (!arrow || arrow.hasAttribute("aria-disabled") === disabled) return;
    if (disabled) arrow.setAttribute("aria-disabled", "true");
    else arrow.removeAttribute("aria-disabled");
  }

  private createDot(index: number): HTMLButtonElement {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    const circle = document.createElement("span");
    circle.setAttribute("aria-hidden", "true");
    dot.appendChild(circle);
    dot.addEventListener("click", () => {
      this.stopAutoplay();
      this.goTo(index, { emit: true });
    });
    return dot;
  }

  private renderDots(): void {
    if (!this.dotsEl) return;

    const total = this.getMaxIndex() + 1;
    const visible = total > 1 && this.shouldShowDots();
    if (this.dotsEl.hidden === visible) this.dotsEl.hidden = !visible;

    const count = visible ? total : 0;
    while (this.dotsEl.childElementCount > count) this.dotsEl.lastElementChild?.remove();
    while (this.dotsEl.childElementCount < count) {
      this.dotsEl.appendChild(this.createDot(this.dotsEl.childElementCount));
    }

    const palette = this.getPalette(this.getIntent());
    const accentColor = this.getAccentColor();
    Array.from(this.dotsEl.children).forEach((dot, index) => {
      const active = index === this.currentIndex;
      const circle = dot.firstElementChild as HTMLElement;
      dot.className = palette.dotButton;
      circle.className = active ? palette.dotActive : palette.dotInactive;
      circle.style.borderColor = circle.style.backgroundColor = (active && accentColor) || "";
      if (dot.hasAttribute("aria-current") !== active) {
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      }
      applyTestHooks(this, "carousel", dot, `dot-${index}`);
    });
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

  private build(): void {
    const palette = this.getPalette(this.getIntent());

    // Host: frame + container rolável (estrutura em components.css).
    this.perView = this.slidesThatFit();
    this.style.setProperty("--ark-carousel-per-view", String(this.perView));
    this.style.setProperty("--ark-carousel-gap", `${this.getGap()}px`);
    this.applyOwnClasses(palette.frame.split(/\s+/).filter(Boolean));
    if (this.getSnapMode() === "proximity") {
      this.setAttribute("data-ark-snap", "proximity");
    } else {
      this.removeAttribute("data-ark-snap");
    }
    applyTestHooks(this, "carousel", this);
    this.slides.forEach((slide, index) => {
      applyTestHooks(this, "carousel", slide, `slide-${index}`);
    });

    // Overlay sticky: sempre o PRIMEIRO filho, cobrindo a área visível.
    if (!this.overlayEl) {
      const overlay = document.createElement("div");
      overlay.setAttribute(CHROME_ATTR, "overlay");
      const dots = document.createElement("div");
      dots.className = "ark:absolute ark:inset-x-0 ark:top-full ark:mt-1 ark:flex ark:justify-center";
      overlay.appendChild(dots);
      this.prepend(overlay);
      this.overlayEl = overlay;
      this.dotsEl = dots;
    }
    applyTestHooks(this, "carousel", this.overlayEl, "overlay");
    if (this.dotsEl) applyTestHooks(this, "carousel", this.dotsEl, "dots");

    this.currentIndex = this.normalizeIndex(this.currentIndex);
    this.renderArrows();
    this.renderDots();
    this.syncArrowState();
  }
}

export default ArkCarousel;
