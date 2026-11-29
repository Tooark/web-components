import type { ReactNode } from "react";

// O React troca um filho único de texto por `textContent` quando o elemento tem outros filhos (os nós do componente),
// e isso tira do host todos os filhos de uma vez. Os elementos devolvem os próprios nós, mas eles saem e voltam: um
// popover fecha, um elemento dentro deles reconecta. Numa lista de um item o texto vira um nó de texto, que o React
// atualiza no lugar sem tocar nos irmãos. Não precisa de `key`: o aviso de chave só vale para elementos.

/** Um texto (ou número) solto vira uma lista de um item, para o React atualizar o nó de texto no lugar. */
export function textChild(children: ReactNode): ReactNode {
  return typeof children === "string" || typeof children === "number" ? [children] : children;
}
