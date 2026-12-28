/**
 * Só os itens que são objetos, e a própria lista quando todos são. Uma lista que o app recebe de uma API pode trazer
 * `null` ou um texto no meio, e um item assim não pode derrubar os outros.
 */
export function objectItems<T>(list: T[]): T[] {
  const isObject = (item: T): boolean => typeof item === "object" && item !== null;
  return list.every(isObject) ? list : list.filter(isObject);
}
