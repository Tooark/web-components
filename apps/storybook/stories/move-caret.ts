/**
 * Leva o cursor de um editor para depois da letra `offset` do primeiro texto, pela seleção do DOM. A seta do user-event
 * não serve: ela procura o ponto seguinte entre os nós e, no Firefox e no WebKit, não sai do lugar.
 */
export function moveCaret(content: HTMLElement, offset: number): void {
  const text = document.createTreeWalker(content, NodeFilter.SHOW_TEXT).nextNode() as Text;
  getSelection()?.collapse(text, offset);
}
