// `required` num controle desenhado (ark-file-input, ark-checkbox, ark-switch). Quem barra o envio é o input nativo,
// que ninguém vê, e o navegador dá o foco a ele para mostrar o motivo num balão.

/**
 * O envio que parou num controle desenhado: passa o foco do input ao controle e guarda a mensagem do navegador, cujo
 * balão some com essa troca, para ela ficar na página até o motivo passar.
 */
export class NativeRefusal {
  /** O navegador acabou de recusar o input; vale até o fim da tarefa, em que ele escolhe quem recebe o foco. */
  private refused = false;
  /** O envio parou aqui. */
  private stopped = false;

  constructor(
    private readonly input: HTMLInputElement,
    private readonly control: HTMLElement,
    private readonly update: () => void
  ) {
    input.addEventListener("invalid", this.handleInvalid);
    input.addEventListener("focus", this.handleFocus);
  }

  /**
   * Põe o `required` no input, que só então entra no layout: fora da vista e do fluxo (o host é `ark:relative`), mas
   * onde o navegador pode dar o foco a ele. Com `hidden` o envio parava sem nada na tela.
   */
  require(required: boolean): void {
    if (this.input.required === required) return;
    this.input.required = required;
    this.input.hidden = !required;
    this.input.className = required
      ? "ark:pointer-events-none ark:absolute ark:size-px ark:overflow-hidden ark:opacity-0"
      : "";
  }

  /** A mensagem do navegador, no idioma dele, enquanto o motivo durar; "" sem um envio que parou aqui. */
  message(): string {
    if (!this.stopped) return "";
    const { validationMessage } = this.input;
    this.stopped = validationMessage !== "";
    return validationMessage;
  }

  /** Esquece o envio que parou: só um novo traz a mensagem de volta. */
  clear(): void {
    this.stopped = false;
  }

  // O navegador recusa o input no envio, no `reportValidity()` e também no `checkValidity()`, que um app pode chamar a
  // cada tecla de outro campo para ligar o botão de enviar. O evento é o mesmo; o que muda é que só nos dois primeiros
  // ele leva o foco ao input, na mesma tarefa, e é esse foco que pede a mensagem (ver `handleFocus`). O foco passa ao
  // controle na tarefa seguinte: aí o balão do navegador já existe e fecha ao perder o campo. Na mesma, ele ficaria por
  // cima do controle, e o Firefox, que não veria a saída, não voltaria a dar o foco no próximo envio.
  private readonly handleInvalid = (): void => {
    this.refused = true;
    setTimeout(() => {
      this.refused = false;
      if (this.input.matches(":focus")) this.control.focus();
    }, 0);
  };

  // O input recebe o foco do navegador num envio recusado, quando a mensagem passa a fazer parte da página (o leitor de
  // tela a lê na descrição do controle), e no clique de um rótulo ligado a ele, que só vai ao controle.
  private readonly handleFocus = (): void => {
    if (!this.refused) {
      this.control.focus();
      return;
    }
    this.stopped = true;
    this.update();
  };
}
