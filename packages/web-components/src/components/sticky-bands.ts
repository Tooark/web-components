// Um painel que rola com o cabeçalho e o rodapé presos (ark-dialog, ark-drawer). Para o navegador, o campo atrás de uma
// dessas faixas já está à vista: o foco chegava a ele e o painel não rolava. O `scroll-padding` do host diz o espaço que
// elas ocupam, medido, porque o título quebra linha e o rodapé é conteúdo do app.

/** Mantém no host a altura das faixas presas, em `--ark-panel-header` e `--ark-panel-footer`. */
export class StickyBands {
  /** Observer das duas faixas, criado quando há uma para medir. */
  private observer: ResizeObserver | null = null;
  private header: HTMLElement | null = null;
  private footer: HTMLElement | null = null;

  constructor(private readonly host: HTMLElement) {}

  /** Passa a medir estas faixas (`null` é a que o painel não tem). Sem ResizeObserver (SSR, jsdom) nada é medido. */
  observe(header: HTMLElement | null, footer: HTMLElement | null): void {
    if (typeof ResizeObserver === "undefined" || (header === this.header && footer === this.footer)) return;
    this.header = header;
    this.footer = footer;
    this.observer ??= new ResizeObserver(() => this.measure());
    this.observer.disconnect();
    if (header) this.observer.observe(header);
    if (footer) this.observer.observe(footer);
    // Sem nenhuma, o observer não chama: as medidas antigas saem aqui.
    if (!header && !footer) this.measure();
  }

  /** Mede já: ao abrir, o foco inicial chega antes do observer. */
  measure(): void {
    this.write("--ark-panel-header", this.header);
    this.write("--ark-panel-footer", this.footer);
  }

  /** Para de medir (chamar no `disconnectedCallback`). */
  disconnect(): void {
    this.observer?.disconnect();
    this.header = null;
    this.footer = null;
  }

  private write(name: string, band: HTMLElement | null): void {
    const height = `${band?.offsetHeight ?? 0}px`;
    if (this.host.style.getPropertyValue(name) !== height) this.host.style.setProperty(name, height);
  }
}
