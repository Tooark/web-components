import { type ArkOverflow, prefersReducedMotion } from "@tooark/core";
import { applyTestHooks } from "./test-hooks";

// Uma faixa que rola por dentro (ark-tabs, ark-nav em navbar) corta em linha reta o que não cabe, e nada diz que há
// mais ao lado. Com `overflow="fade"`, a ponta em que ainda há itens ganha um degradê; com `overflow="arrows"`, também
// uma seta, para quem usa um mouse de roda comum, que não rola para o lado. São dois nós próprios, presos nas pontas
// pelo components.css sem ocupar lugar na faixa, e fora da árvore de acessibilidade: o teclado já chega a todos os
// itens, e o `role="tablist"` só pode conter abas, então a seta é um <span>, e não um <button>.

/** Ponta da faixa, no sentido da escrita. */
type Edge = "start" | "end";

/** Seta para a esquerda (chrome próprio do componente); a ponta da direita é espelhada. */
const ARROW_SVG = `
  <svg class="ark:h-4 ark:w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12.5 5l-5 5 5 5"></path>
  </svg>`;

/**
 * O WebKit erra o sticky de uma faixa da direita para a esquerda pela largura escondida dela. Fica verdadeiro na
 * primeira medida em que a ponta aparece fora da borda.
 */
let stickyOffByHidden = false;

/** O valor calculado de uma medida em pixels ("normal" e vazio dão 0). */
function toPixels(value: string): number {
  return Number.parseFloat(value) || 0;
}

/** Passa uma medida ao components.css pela variável do nó, só quando ela mudou. */
function setLength(node: HTMLElement, name: string, pixels: number): void {
  const value = `${pixels}px`;
  if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name, value);
}

/** Aviso de que há mais itens nas pontas de uma faixa que rola na horizontal. */
export class StripEdges {
  private nodes: Record<Edge, HTMLSpanElement> | null = null;
  /** Observer da faixa e dos itens: o que cabe nela muda com a largura, o texto e a fonte. */
  private observer: ResizeObserver | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly component: string
  ) {}

  /** Os nós próprios, para o OwnNodes do host devolvê-los ao fim dele. */
  get own(): readonly HTMLElement[] {
    return this.nodes ? [this.nodes.start, this.nodes.end] : [];
  }

  /**
   * Põe, atualiza ou tira as pontas, conforme o `overflow` do host. Chamar a cada sincronização, com os itens da faixa;
   * `active` é falso na apresentação que não rola para o lado.
   */
  sync(items: readonly Element[], active = true): void {
    const { host } = this;
    const mode = (host.getAttribute("overflow") || "").toLowerCase() as ArkOverflow;
    if (!active || (mode !== "fade" && mode !== "arrows")) {
      this.remove();
      return;
    }

    if (host.getAttribute("data-ark-overflow") !== mode) host.setAttribute("data-ark-overflow", mode);
    if (!this.nodes) {
      this.nodes = { start: this.create("start"), end: this.create("end") };
      host.append(this.nodes.start, this.nodes.end);
      host.addEventListener("scroll", this.update, { passive: true });
    }
    for (const edge of ["start", "end"] as const) this.syncArrow(edge, mode === "arrows");

    // Sem ResizeObserver (SSR, jsdom) não há medida nem rolagem. Cada `observe` avisa uma vez depois do layout, e é
    // essa a primeira medida: ler a largura aqui obrigaria o navegador a calcular o layout no meio da montagem.
    if (typeof ResizeObserver === "undefined") return;
    this.observer ??= new ResizeObserver(this.update);
    this.observer.disconnect();
    // Os filhos do host e os itens: no wrapper do Angular, o item fica dentro de um elemento sem caixa própria.
    for (const el of new Set([host, ...Array.from(host.children), ...items])) this.observer.observe(el);
  }

  /** Para de medir (chamar no `disconnectedCallback`). */
  disconnect(): void {
    this.observer?.disconnect();
  }

  private remove(): void {
    if (!this.nodes) return;
    this.disconnect();
    this.host.removeEventListener("scroll", this.update);
    this.host.removeAttribute("data-ark-overflow");
    this.nodes.start.remove();
    this.nodes.end.remove();
    this.nodes = null;
  }

  private create(edge: Edge): HTMLSpanElement {
    const node = document.createElement("span");
    node.setAttribute("data-ark-chrome", `edge-${edge}`);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  private syncArrow(edge: Edge, wanted: boolean): void {
    const node = this.nodes?.[edge];
    if (!node) return;
    let arrow = node.firstElementChild;
    if (!wanted) {
      arrow?.remove();
    } else if (!arrow) {
      arrow = document.createElement("span");
      arrow.innerHTML = ARROW_SVG;
      // O aperto não tira o foco da aba ou do item em que ele está.
      arrow.addEventListener("mousedown", (event) => event.preventDefault());
      arrow.addEventListener("click", () => this.scroll(edge));
      node.appendChild(arrow);
    }
    if (arrow && wanted) applyTestHooks(this.host, this.component, arrow, `scroll-${edge}`);
    applyTestHooks(this.host, this.component, node, `edge-${edge}`);
  }

  /** Mostra cada ponta só enquanto há itens escondidos nela, e espelha a que está à direita. */
  private readonly update = (): void => {
    if (!this.nodes) return;
    const { host } = this;
    const { start, end } = this.nodes;
    const { columnGap, direction, paddingInlineStart, paddingInlineEnd } = getComputedStyle(host);
    const rtl = direction === "rtl";
    // O gap vem antes da medida: enquanto a margem dos dois nós não o devolve, eles alargam a faixa.
    for (const node of [start, end]) setLength(node, "--ark-edge-gap", toPixels(columnGap));

    const { scrollLeft, scrollWidth, clientLeft, clientWidth } = host;
    const hidden = scrollWidth - clientWidth;
    if (rtl && hidden > 1 && !stickyOffByHidden) {
      const offset = end.getBoundingClientRect().left - host.getBoundingClientRect().left - clientLeft;
      stickyOffByHidden = offset > toPixels(paddingInlineEnd) + 1;
    }
    const shift = rtl && stickyOffByHidden ? hidden : 0;
    setLength(start, "--ark-edge-inset", shift - toPixels(paddingInlineStart));
    setLength(end, "--ark-edge-inset", -shift - toPixels(paddingInlineEnd));

    // Da direita para a esquerda o scrollLeft é negativo. A folga de 1 px é a da rolagem fracionada, com a página
    // ampliada.
    const passed = rtl ? -scrollLeft : scrollLeft;
    start.toggleAttribute("data-ark-more", passed > 1);
    end.toggleAttribute("data-ark-more", hidden - passed > 1);
    start.toggleAttribute("data-ark-flip", rtl);
    end.toggleAttribute("data-ark-flip", !rtl);
  };

  /** Rola o que se vê da faixa menos as duas pontas: o item cortado de um lado aparece inteiro do outro. */
  private scroll(edge: Edge): void {
    const { host } = this;
    const band = this.nodes?.[edge].offsetWidth ?? 0;
    const step = Math.max(host.clientWidth - 2 * band, band);
    const rtl = getComputedStyle(host).direction === "rtl";
    host.scrollBy({
      left: (edge === "end") === rtl ? -step : step,
      behavior: prefersReducedMotion() ? "auto" : "smooth"
    });
  }
}
