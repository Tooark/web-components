import { type RefObject, useRef, useState, version } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

// O atributo `value` de um campo de texto é o valor inicial: um `reset` volta a ele, e ele aparece no HTML da página. O
// React 19 grava a prop na propriedade do elemento. O React 18 grava no atributo toda prop de um custom element, e com o
// valor no estado do app cada tecla ia para lá: a senha digitada aparecia no HTML, e o `reset` não desfazia nada.

/** O elemento do campo; antes do registro da tag ele não tem `value`. */
type Field = HTMLElement & { value?: string };

type UseFieldValue = <T extends Field>(
  ref: RefObject<T | null>,
  value: string | undefined,
  isSecret?: boolean
) => string | undefined;

// A regra é a do `FieldValue` do Angular: o atributo recebe o primeiro valor e só acompanha o que veio do app, nunca a
// digitação nem uma senha; os valores seguintes vão pela propriedade.
const useInitialValue: UseFieldValue = (ref, value, isSecret = false) => {
  const [initial] = useState(isSecret && value ? undefined : value);
  const last = useRef(initial);
  useIsomorphicLayoutEffect(() => {
    const el: Field | null = ref.current;
    if (!el || last.current === value) return;
    const previous = String(last.current ?? "");
    last.current = value;
    const shown = el.value ?? previous;
    if (!isSecret && (shown === previous || shown === (el.getAttribute("value") ?? ""))) {
      if (value === undefined) el.removeAttribute("value");
      else el.setAttribute("value", value);
    }
    el.value = value ?? "";
  }, [ref, value, isSecret]);
  return initial;
};

/** O que o wrapper de um campo de texto passa ao elemento em `value`. Só muda alguma coisa antes do React 19. */
export const useFieldValue: UseFieldValue =
  Number.parseInt(version, 10) < 19 ? useInitialValue : (_ref, value) => value;
