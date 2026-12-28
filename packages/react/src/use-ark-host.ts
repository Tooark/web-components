import {
  createElement,
  type ForwardedRef,
  Fragment,
  type ReactElement,
  type ReactNode,
  useRef,
  useState,
  useSyncExternalStore
} from "react";
import { createPortal } from "react-dom";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

// O elemento cria nós dentro do host, e o React não sabe deles. Na primeira hidratação isso não aparece: o registro só
// acontece no efeito do wrapper, com o HTML do servidor já conferido. Mas o que hidrata depois (o conteúdo de um
// <Suspense>, o segundo pedaço de um streaming) encontra o elemento montado: o React vê filhos que não esperava, descarta
// o HTML daquele trecho inteiro e o refaz no cliente. A pessoa perde o texto que já tinha digitado e o foco, e o app
// recebe um erro. Quem não tem conteúdo do app escapa disso: num host com `dangerouslySetInnerHTML` o React não compara
// os filhos, e o elemento segue como estava.

type HostAttrs = Record<string, unknown>;

/** Um objeto só, do módulo: um novo a cada render faria o React reescrever o innerHTML e apagar os nós do elemento. */
const EMPTY_HTML = { __html: "" };

const isEmpty = (children: unknown): boolean => children == null || typeof children === "boolean";

const isRegistered = (tag: string): boolean =>
  typeof customElements !== "undefined" && customElements.get(tag) !== undefined;

const subscribe = () => () => {};

// O React só chama a função do servidor no servidor e numa hidratação. Ela marca o wrapper, e a do cliente passa a dar a
// mesma resposta: o valor não muda depois, e não há um render a mais.
function createHydrationProbe() {
  let hydrating = false;
  return {
    onClient: () => hydrating,
    onServer: () => {
      hydrating = true;
      return true;
    }
  };
}

/**
 * O host `ark-*` de um wrapper: o `createElement` com os atributos e o conteúdo do app. Só muda quando o wrapper assume,
 * vazio, um elemento que já se montou, o que se decide no primeiro render e fica fixo depois dele.
 */
export function useArkHost(tag: string, attrs: HostAttrs, children?: ReactNode): ReactElement {
  const [probe] = useState(createHydrationProbe);
  const hydrating = useSyncExternalStore(subscribe, probe.onClient, probe.onServer);
  const [adopted] = useState(() => {
    // Com um `dangerouslySetInnerHTML` do app o React já não compara os filhos.
    const empty = isEmpty(children) && isEmpty(attrs.children) && attrs.dangerouslySetInnerHTML == null;
    return hydrating && empty && isRegistered(tag);
  });
  if (adopted) return createElement(AdoptedHost, { tag, attrs, content: children });
  return children === undefined ? createElement(tag, attrs) : createElement(tag, attrs, textChild(children));
}

/**
 * O elemento que já se montou. O conteúdo que aparecer depois (o rótulo de uma caixa, o ícone de um campo) entra por um
 * portal: trocado o `dangerouslySetInnerHTML` por filhos, o React esvaziaria o host, e os nós do elemento iriam junto.
 */
function AdoptedHost({ tag, attrs, content }: { tag: string; attrs: HostAttrs; content: ReactNode }): ReactElement {
  const [ref, setRef] = useForwardedRef<HTMLElement>((attrs.ref ?? null) as ForwardedRef<HTMLElement>);
  // O React esvazia a ref enquanto esconde a tela, e o conteúdo não pode sumir por isso.
  const host = useRef<HTMLElement | null>(null);
  host.current = ref.current ?? host.current;
  const props = {
    ...attrs,
    ref: setRef,
    children: undefined,
    dangerouslySetInnerHTML: attrs.dangerouslySetInnerHTML ?? EMPTY_HTML,
    // O elemento montado também pôs os próprios atributos no host.
    suppressHydrationWarning: true
  };
  const late = host.current && !isEmpty(content) ? createPortal(content, host.current) : null;
  return createElement(Fragment, null, createElement(tag, props), late);
}
