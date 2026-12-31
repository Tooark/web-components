import { hasPopoverAbove } from "@tooark/core";

// No Android, o Voltar fecha o que está aberto por cima da página antes de sair dela. O navegador faz isso sozinho com
// o `<dialog>` e com um popover `auto` (o ark-menu, o ark-popover). Os painéis que usam esta classe abrem como
// `manual`, que fica fora dessa fila: quem os põe nela é o `CloseWatcher`.
//
// Só o painel de cima tem uma vigia. O navegador trata como uma só as que nascem sem um gesto da pessoa entre elas, e
// um Voltar fecharia juntos o diálogo e o que o app abriu por cima dele num timer.

/** A parte do `CloseWatcher` usada aqui: a lib DOM do TypeScript ainda não o declara. */
interface CloseRequestWatcher {
  onclose: (() => void) | null;
  destroy(): void;
}

/** Fecha o painel com o Voltar do aparelho (atributo `close-on-back`). Num navegador sem a API, não faz nada. */
export class CloseOnBack {
  /** Existe só enquanto o atributo pede e o painel é o de cima. */
  private watcher: CloseRequestWatcher | null = null;
  private wanted = false;
  private onTop = false;

  constructor(
    private readonly host: HTMLElement,
    private readonly close: () => void
  ) {}

  /** Se os atributos do painel pedem que o Voltar o feche (chamar a cada atualização da aparência). */
  want(wanted: boolean): void {
    this.wanted = wanted;
    this.sync();
  }

  /** O painel passou a ser o de cima na tela, ou deixou de ser (`onActiveChange` do `trapFocus`). */
  setOnTop(onTop: boolean): void {
    this.onTop = onTop;
    this.sync();
  }

  // Nunca troca uma vigia que já existe: a nova iria para o fim da fila, na frente da de um menu aberto por cima.
  private readonly sync = (): void => {
    if (!this.wanted || !this.onTop) {
      this.stop();
      return;
    }
    const Watcher = (window as unknown as { CloseWatcher?: new () => CloseRequestWatcher }).CloseWatcher;
    if (this.watcher || !Watcher) return;
    // Volta a ser o de cima com um popover do navegador ainda aberto sobre ele (o do botão que abriu o painel que acaba
    // de fechar): o próximo Voltar é desse popover, e a vigia daqui passaria na frente da dele. Ela espera ele fechar.
    if (hasPopoverAbove(this.host)) {
      document.addEventListener("toggle", this.sync, { capture: true, once: true });
      return;
    }
    this.watcher = new Watcher();
    this.watcher.onclose = this.handleBack;
    window.addEventListener("keydown", this.handleKeydown, true);
  };

  private stop(): void {
    this.watcher?.destroy();
    this.watcher = null;
    window.removeEventListener("keydown", this.handleKeydown, true);
  }

  // Para o navegador, o Esc também é um pedido de fechar, e ele o entrega à vigia quando ninguém cancela a tecla. O
  // painel já trata o Esc, e quem o usa aqui dentro pode só parar a propagação (o calendário de um campo de data que
  // fecha): a vigia fecharia o painel junto. Ela sai enquanto a tecla é tratada.
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") return;
    this.stop();
    setTimeout(this.sync);
  };

  private readonly handleBack = (): void => {
    this.stop();
    // O calendário de um campo de data e a lista de um ark-combobox são popovers `manual` dentro do painel, sem vigia
    // própria. Um Voltar fecha uma coisa por vez: o primeiro vai a eles, como o Esc que já sabem tratar. Se ninguém o
    // usar, ele chega ao painel, que fecha.
    const popup = this.host.querySelector(':popover-open:not([role="tooltip"])');
    if (popup) {
      const active = document.activeElement;
      const target = active && popup.parentElement?.contains(active) ? active : popup;
      target.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true, composed: true })
      );
    } else {
      this.close();
    }
    this.sync();
  };
}
