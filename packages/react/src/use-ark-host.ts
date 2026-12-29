import {
  createElement,
  type ForwardedRef,
  Fragment,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore
} from "react";
import { createPortal } from "react-dom";
import { DeferHydration } from "./ark-defer-hydration.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

// O elemento cria nós dentro do host, e o React não sabe deles. Na primeira hidratação isso não aparece: o registro só
// acontece no efeito do wrapper, com o HTML do servidor já conferido. Mas o que hidrata depois (o conteúdo de um
// <Suspense>, o segundo pedaço de um streaming) encontra o elemento montado: o React vê filhos que não esperava, descarta
// o HTML daquele trecho inteiro e o refaz no cliente. A pessoa perde o texto que já tinha digitado e o foco, e o app
// recebe um erro. Quem não tem conteúdo do app escapa disso: num host com `dangerouslySetInnerHTML` o React não compara
// os filhos, e o elemento segue como estava. Quem tem conteúdo precisa que o elemento espere, e isso o app liga com
// `ArkDeferHydration`: o servidor marca o host com `defer-hydration`, e o efeito do wrapper tira a marca.

type HostAttrs = Record<string, unknown>;

/** Um objeto só, do módulo: um novo a cada render faria o React reescrever o innerHTML e apagar os nós do elemento. */
const EMPTY_HTML = { __html: "" };

/** Atributo que faz o elemento esperar (ver define-element.ts, em @tooark/web-components). */
const DEFER = "defer-hydration";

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
 * O host `ark-*` de um wrapper: o `createElement` com os atributos e o conteúdo do app. Só muda quando o wrapper assume o
 * HTML do servidor, o que se decide no primeiro render e fica fixo depois dele: vazio, num elemento que já se montou; com
 * conteúdo, num que espera por ele.
 */
export function useArkHost(tag: string, attrs: HostAttrs, children?: ReactNode): ReactElement {
  const [probe] = useState(createHydrationProbe);
  const hydrating = useSyncExternalStore(subscribe, probe.onClient, probe.onServer);
  const defer = useContext(DeferHydration);
  const [Host] = useState(() => {
    // Com um `dangerouslySetInnerHTML` do app o React já não compara os filhos.
    if (!hydrating || attrs.dangerouslySetInnerHTML != null) return null;
    if (!isEmpty(children) || !isEmpty(attrs.children)) return defer ? DeferredHost : null;
    return isRegistered(tag) ? AdoptedHost : null;
  });
  if (Host) return createElement(Host, { tag, attrs, content: children });
  return children === undefined ? createElement(tag, attrs) : createElement(tag, attrs, textChild(children));
}

type HostProps = { tag: string; attrs: HostAttrs; content: ReactNode };

/** O elemento que ainda não se montou: espera o React conferir o conteúdo, e o efeito o libera. */
function DeferredHost({ tag, attrs, content }: HostProps): ReactElement {
  const [ref, setRef] = useForwardedRef<HTMLElement>((attrs.ref ?? null) as ForwardedRef<HTMLElement>);
  useEffect(() => {
    ref.current?.removeAttribute(DEFER);
  }, [ref]);
  // O atributo continua nas props: para o React ele não mudou, e não volta ao host num render seguinte.
  const props = { ...attrs, ref: setRef, [DEFER]: "" };
  return content === undefined ? createElement(tag, props) : createElement(tag, props, textChild(content));
}

/**
 * O elemento que já se montou. O conteúdo que aparecer depois (o rótulo de uma caixa, o ícone de um campo) entra por um
 * portal: trocado o `dangerouslySetInnerHTML` por filhos, o React esvaziaria o host, e os nós do elemento iriam junto.
 */
function AdoptedHost({ tag, attrs, content }: HostProps): ReactElement {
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
