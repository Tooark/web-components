import type { ArkInput, ArkTextarea } from "@tooark/web-components";

// O atributo `value` de um campo de texto é o valor inicial: um `reset` volta a ele, e ele aparece no HTML da página.
// Ligado ao valor corrente, recebia cada tecla que o app devolve pela entrada: a senha digitada ia para o HTML, e o
// `reset` não desfazia nada. Aqui a digitação fica na propriedade do elemento, como no React 19 e no Vue.

/** Leva a entrada `value` de um wrapper ao campo: o atributo só acompanha o que veio do app, e nunca uma senha. */
export class FieldValue {
  /** O valor inicial do campo, que o template liga em `[attr.value]`. */
  initial: string | undefined;
  /** O último valor que veio do app. */
  private last: string | undefined;
  private started = false;

  /**
   * Chamado no `ngDoCheck`, e não no `ngOnChanges`, que não vê o valor gravado direto no componente (por uma
   * `ViewChild`, por um teste ou num wrapper criado por código).
   */
  update(value: string | undefined, getElement: () => ArkInput | ArkTextarea | null, isSecret = false): void {
    const isFirst = !this.started;
    if (!isFirst && Object.is(value, this.last)) return;
    const last = String(this.last ?? "");
    this.started = true;
    this.last = value;
    // Só o atributo no primeiro valor: num campo que veio do servidor ele já está lá, e a digitação de antes fica.
    if (isFirst && !(isSecret && value)) {
      this.initial = value;
      return;
    }

    // O servidor só tem o atributo para mandar: uma senha espera o navegador.
    const el = typeof customElements === "undefined" ? null : getElement();
    // O campo mostra o que veio do app (o último valor, ou o inicial a que um `reset` voltou): a mudança não é digitação.
    // Antes do registro da tag o elemento não tem `value`, e ninguém digitou nele.
    const shown = el?.value ?? last;
    if (!isSecret && (shown === last || shown === String(this.initial ?? ""))) this.initial = value;
    if (!el) return;
    el.value = value ?? "";
    // Fora da página o elemento guarda a propriedade no próprio atributo, e o template a apagaria de lá.
    if (el.getAttribute("value") === value) this.initial = value;
  }
}
