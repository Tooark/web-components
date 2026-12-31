// Um componente que troca de disposição pela PRÓPRIA largura, e não pela da tela: numa coluna lateral de uma tela larga
// ele também é estreito. É a mesma conta do `view="auto"` do ark-data-view.

/** Folga, em px, para voltar à disposição larga: a barra de rolagem que aparece e some não a faz oscilar. */
export const NARROW_HYSTERESIS = 24;

/** Medida em px de um atributo, ou `fallback` quando falta, não é número ou é negativa. */
export function pxAttr<T>(el: Element, name: string, fallback: T): number | T {
  const parsed = Number.parseInt(el.getAttribute(name) || "", 10);
  return parsed >= 0 ? parsed : fallback;
}

/** Diz se um componente está mais estreito que um limite, e avisa quando isso muda. */
export class NarrowHost {
  /** Mais estreito que o limite, na última medida. */
  narrow = false;
  private observer: ResizeObserver | null = null;
  private frame = 0;

  constructor(
    private readonly host: HTMLElement,
    /** O limite em px, ou `null` sem limite nenhum: aí o componente não é medido nem observado. */
    private readonly limit: () => number | null,
    private readonly changed: () => void
  ) {}

  /** Mede já, antes do desenho que vai usar `narrow` (chamar ao entrar na página e quando o limite muda). */
  sync(): void {
    this.narrow = this.measure();
    if (this.limit() === null) {
      this.disconnect();
    } else if (!this.observer && typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(this.handleResize);
      this.observer.observe(this.host);
    }
  }

  /** Para de observar (chamar no `disconnectedCallback`). */
  disconnect(): void {
    this.observer?.disconnect();
    this.observer = null;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private measure(): boolean {
    const limit = this.limit();
    if (limit === null) return false;
    // `offsetWidth` não conta a escala com que um diálogo abre, com o componente dentro dele.
    const width = this.host.offsetWidth;
    // Sem layout (numa aba escondida) não há o que medir: fica como estava.
    if (width === 0) return this.narrow;
    return width < limit + (this.narrow ? NARROW_HYSTERESIS : 0);
  }

  // No quadro seguinte: trocar de disposição dentro do próprio callback muda a altura do componente, e o navegador
  // acusa um laço de ResizeObserver.
  private readonly handleResize = (): void => {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      const narrow = this.measure();
      if (narrow === this.narrow) return;
      this.narrow = narrow;
      this.changed();
    });
  };
}
