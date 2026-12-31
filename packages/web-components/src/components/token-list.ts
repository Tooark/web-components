/**
 * Troca numa lista do DOM (o `classList` do host) os tokens que o componente pôs por último, `previous`, pelos de
 * `next`, sem tocar nos do app, e devolve `next`. São no máximo duas gravações: cada uma avisa o próprio elemento e
 * quem observa a página, e um botão tem mais de trinta classes.
 */
export function swapTokens(list: DOMTokenList, previous: readonly string[], next: string[]): string[] {
  const gone = previous.filter((token) => !next.includes(token) && list.contains(token));
  const missing = next.filter((token) => !list.contains(token));
  if (gone.length > 0) list.remove(...gone);
  if (missing.length > 0) list.add(...missing);
  return next;
}
