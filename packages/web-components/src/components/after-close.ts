/**
 * Avisa que a saída de um popover `auto` terminou (`ark-after-close`). A saída dele é uma transição de CSS, que começa
 * quando o navegador o esconde, e o `ark-close` chega com o painel ainda na tela.
 */
export class AfterClose {
  /** Conta as saídas e o que as interrompe: a que foi interrompida não avisa. */
  private seq = 0;

  constructor(private readonly host: HTMLElement) {}

  /** O painel abriu de novo ou saiu da página. */
  cancel(): void {
    this.seq++;
  }

  /** O painel fechou: emite o evento quando as animações dele acabam, ou já, sem nenhuma. */
  wait(): void {
    const seq = ++this.seq;
    // Uma animação do app que não tem fim não segura o aviso.
    const running = (this.host.getAnimations?.() ?? []).filter(
      (animation) => animation.effect?.getComputedTiming().endTime !== Number.POSITIVE_INFINITY
    );
    void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
      if (seq !== this.seq) return;
      this.host.dispatchEvent(new CustomEvent("ark-after-close", { bubbles: true, composed: true }));
    });
  }
}
