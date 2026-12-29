// Vários componentes gravam no próprio host atributos que também são do app: `aria-label`, `aria-hidden`, `role`. Quem
// não lembra o que gravou apaga o valor do app a cada desenho, ou deixa o próprio para trás quando o `label` sai. Aqui
// fica essa memória, com as duas regras que os componentes seguem: `set`, em que o componente vence, e `offer`, em que
// o app vence.

/** Atributos que o componente grava no próprio host, sem perder os que o app pôs nele. */
export class WrittenAttrs {
  /** O valor gravado aqui em cada atributo e o do app, que volta quando o do componente sai. */
  private readonly written = new Map<string, { value: string; app: string | null }>();
  /** O atributo em gravação: o attributeChangedCallback do host roda dentro do próprio setAttribute. */
  private writing: string | null = null;

  constructor(private readonly host: HTMLElement) {}

  /** O componente vence: grava por cima do valor do app. `null` desfaz, e volta o que o app tinha posto. */
  set(name: string, value: string | null): void {
    this.write(name, value, this.appValue(name));
  }

  /** O app vence: grava só onde ele não pôs nada (vazio conta como nada). `null` tira o que foi gravado aqui. */
  offer(name: string, value: string | null): void {
    const app = this.appValue(name);
    this.write(name, app ? null : value, app);
  }

  /**
   * Para o attributeChangedCallback: diz se a mudança veio daqui. A que vem de fora é do app, mesmo com um valor igual
   * ao gravado aqui, e a partir dela o atributo é dele.
   */
  isOwnChange(name: string): boolean {
    if (this.writing === name) return true;
    this.written.delete(name);
    return false;
  }

  private appValue(name: string): string | null {
    const current = this.host.getAttribute(name);
    const own = this.written.get(name);
    return own && own.value === current ? own.app : current;
  }

  private write(name: string, value: string | null, app: string | null): void {
    if (value === null) this.written.delete(name);
    else this.written.set(name, { value, app });

    const next = value ?? app;
    if (this.host.getAttribute(name) === next) return;
    this.writing = name;
    if (next === null) this.host.removeAttribute(name);
    else this.host.setAttribute(name, next);
    this.writing = null;
  }
}
