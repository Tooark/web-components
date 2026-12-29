// O `style` do host também é do app (HTML, React e Vue o escrevem), e alguns atributos viram uma propriedade dele:
// `color` no ark-button e no ark-mark, `rounded` e `ratio` no ark-skeleton. Limpar a propriedade a cada desenho apagava
// o valor do app, mesmo sem o atributo, e o framework não o escreve de novo, porque para ele o `style` não mudou.

/** Propriedades que o componente grava no `style` do host a partir de um atributo, sem apagar as do app. */
export class OwnStyle {
  /** O valor gravado em cada propriedade, como o navegador o devolve, e o que estava nela antes. */
  private readonly own = new Map<string, { written: string; before: string }>();

  constructor(private readonly host: HTMLElement) {}

  /** Grava `value` na propriedade (nome em CSS). Vazio desfaz o que foi gravado aqui: volta o que o app tinha posto. */
  set(name: string, value: string): void {
    const { style } = this.host;
    const own = this.own.get(name);
    this.own.delete(name);
    if (own && style.getPropertyValue(name) === own.written) style.setProperty(name, own.before);
    if (!value) return;

    const before = style.getPropertyValue(name);
    style.setProperty(name, value);
    const written = style.getPropertyValue(name);
    // Um valor que o navegador recusa deixa a propriedade como estava: não há o que desfazer.
    if (written !== before) this.own.set(name, { written, before });
  }
}
