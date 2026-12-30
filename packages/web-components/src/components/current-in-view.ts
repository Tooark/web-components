// Uma faixa que rola por dentro (ark-tabs, ark-nav) abria no começo, com o item atual fora dela, e a pessoa via um menu
// sem nada marcado. O `scrollIntoView` não serve aqui: com a faixa fora da tela, ele rola também a página.

/** Folga em px entre o item e a borda: o vizinho aparece, e as pontas presas da sidebar pintam um pouco além delas. */
const GAP = 8;

/** Traz o item atual da faixa para a vista quando ele muda, e só então: quem procura outro item não perde o lugar. */
export class CurrentInView {
  private item: HTMLElement | null = null;
  /** Ainda não mostrou nada desde que entrou na página: uma posição que já está lá é a que o app devolveu, e fica. */
  private first = true;
  private observer: ResizeObserver | null = null;

  constructor(private readonly strip: HTMLElement) {}

  /** Chamar com o item atual a cada sincronização; `axis` é a direção em que a faixa rola. */
  sync(item: HTMLElement | null, axis: "x" | "y"): void {
    // Sem ResizeObserver (SSR, jsdom) não há medida nem rolagem.
    if (item === this.item || typeof ResizeObserver === "undefined") return;
    this.item = item;
    this.observer?.disconnect();
    if (!item) return;
    // Ele responde depois do layout e antes de a tela ser pintada. Numa faixa escondida (o painel de outra aba, uma
    // gaveta fechada), só quando ela aparece.
    this.observer = new ResizeObserver(() => {
      if (this.reveal(item, axis)) this.observer?.disconnect();
    });
    this.observer.observe(this.strip);
  }

  /** Para de esperar. Fora da página a faixa perde a rolagem: de volta, o item é trazido outra vez. */
  disconnect(): void {
    this.observer?.disconnect();
    this.item = null;
    this.first = true;
  }

  /** Rola só a faixa, e só o que falta. Devolve `false` enquanto não há o que mostrar. */
  private reveal(item: HTMLElement, axis: "x" | "y"): boolean {
    // Escondido num grupo fechado, vale o cabeçalho do grupo.
    let target: HTMLElement | null = item;
    while (target && target !== this.strip && target.getClientRects().length === 0) target = target.parentElement;
    if (!target || target === this.strip) return false;

    const offset = axis === "x" ? "scrollLeft" : "scrollTop";
    const restored = this.first && this.strip[offset] !== 0;
    this.first = false;
    if (restored) return true;

    const [start, end] = axis === "x" ? (["left", "right"] as const) : (["top", "bottom"] as const);
    const box = target.getBoundingClientRect();
    const strip = this.strip.getBoundingClientRect();
    let [from, to] = [strip[start], strip[end]];
    // As pontas presas (o cabeçalho e o rodapé da sidebar) cobrem o que passa por baixo delas.
    for (const child of Array.from(this.strip.children)) {
      if (child.contains(target) || getComputedStyle(child).position !== "sticky") continue;
      const band = child.getBoundingClientRect();
      if (band[start] - strip[start] < strip[end] - band[end]) from = Math.max(from, band[end]);
      else to = Math.min(to, band[start]);
    }

    const before = box[start] - GAP - from;
    const after = box[end] + GAP - to;
    // Maior que a faixa, o item mostra o começo.
    const delta = before < 0 ? before : Math.max(0, Math.min(before, after));
    if (delta) this.strip[offset] += delta;
    return true;
  }
}
