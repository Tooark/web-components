import { useCallback, useRef } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

// Os painéis (diálogo, gaveta, paleta, popover e menu) também fecham pela mão da pessoa enquanto o React esconde a tela:
// um <Suspense> que volta a esperar, ou um <Activity> escondido, desliga os efeitos e solta as refs, mas deixa os
// elementos na página. Ligado num efeito, o ouvinte sumia nesse intervalo: o Esc fechava o painel, o onClose não vinha,
// e o estado do app ficava preso em "aberto", com o botão de abrir sem efeito. Por isso ele é ligado uma vez por
// elemento, na ref, e some junto com o elemento.

/** Handlers por nome de evento. As chaves são fixas em cada wrapper; o valor pode mudar a cada render. */
type OwnEventHandlers = Record<string, ((event: CustomEvent<never>) => void) | undefined>;

/**
 * A callback ref do wrapper, que também ouve os eventos do próprio elemento e chama o handler do último render. Eles
 * borbulham: o de um painel ou de um item de dentro não chega ao app como se fosse deste elemento.
 */
export function useOwnEvents<T extends HTMLElement>(
  setRef: (node: T | null) => void,
  handlers: OwnEventHandlers
): (node: T | null) => void {
  const latest = useRef(handlers);
  const bound = useRef<T | null>(null);

  useIsomorphicLayoutEffect(() => {
    latest.current = handlers;
  });

  return useCallback(
    (node: T | null): void => {
      // O React solta e devolve o mesmo nó ao esconder e mostrar a tela: o ouvinte já está nele.
      if (node && node !== bound.current) {
        bound.current = node;
        for (const name of Object.keys(latest.current)) {
          node.addEventListener(name, (event) => {
            // Fora da página o componente já foi desmontado: nada chega ao app, como com o ouvinte num efeito.
            if (event.target === node && node.isConnected) latest.current[name]?.(event as CustomEvent<never>);
          });
        }
      }
      setRef(node);
    },
    [setRef]
  );
}
