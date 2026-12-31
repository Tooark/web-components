// Busca por letra das listas percorridas pelo teclado (ark-tree e ark-menu).

/** Pausa que encerra uma busca: a tecla seguinte começa outra. */
const TYPEAHEAD_MS = 500;

/** Texto comparável: minúsculas, sem acentos ("ultima" acha "Última página"). */
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Junta as teclas digitadas em sequência e acha o item cujo texto começa com elas. */
export class Typeahead {
  private typed = "";
  private timer: number | null = null;

  /**
   * O próximo item, depois do atual e dando a volta na lista, cujo texto começa com o que foi digitado; a mesma letra
   * repetida percorre os que começam com ela. `null` quando não há nenhum, e `undefined` quando a tecla não é de busca:
   * uma tecla com nome, o Espaço ou um atalho com Alt, Ctrl ou Meta.
   */
  find<T>(event: KeyboardEvent, items: T[], current: T | null, text: (item: T) => string): T | null | undefined {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return undefined;
    const key = fold(event.key);
    if (!key.trim()) return undefined;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.stop(), TYPEAHEAD_MS);
    this.typed = this.typed === key ? key : this.typed + key;
    const index = current === null ? -1 : items.indexOf(current);
    // Com uma letra só a busca passa adiante do item atual; com mais, ele ainda pode ser o procurado.
    const from = index < 0 ? 0 : index + (this.typed === key ? 1 : 0);
    const ordered = [...items.slice(from), ...items.slice(0, from)];
    return ordered.find((item) => fold(text(item)).startsWith(this.typed)) ?? null;
  }

  /** Esquece o que foi digitado: a lista fechou ou saiu da página. */
  stop(): void {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    this.typed = "";
  }
}
