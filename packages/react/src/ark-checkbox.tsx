import type { ArkCheckboxStyleOptions } from "@tooark/core";
import { ArkCheckbox as ArkCheckboxElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkCheckboxProps = PropsWithChildren<
  ArkDomProps<
    ArkCheckboxStyleOptions & {
      disabled?: boolean;
      /** Nome no formulário (submete `value` quando marcado). */
      name?: string;
      /** Valor submetido quando marcado. Padrão: "on". */
      value?: string;
      /** Rótulo próprio (<label for>); sem ele use aria-label ou filhos como rótulo livre. */
      label?: string;
      /** Dica abaixo do rótulo, ligada ao controle por aria-describedby. */
      helper?: string;
      className?: string;
      onChange?: (event: CustomEvent<{ checked: boolean }>) => void;
    }
  >
>;

export const ArkCheckbox = forwardRef<ArkCheckboxElement, ArkCheckboxProps>(
  function ArkCheckbox(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      checked,
      indeterminate,
      disabled,
      required,
      requiredMark,
      error,
      errorMessage,
      announceError,
      onChange,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkCheckboxElement>(forwardedRef);

    // Pela propriedade (o React 18 gravaria um atributo que o elemento não lê); sem a prop, o padrão volta ao do primeiro
    // connect.
    useEffect(() => {
      const el = ref.current;
      if (el) el.defaultChecked = props.defaultChecked ?? null;
    }, [ref, props.defaultChecked]);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCheckboxElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      // `change` borbulha: o de um campo no conteúdo do app chegava como se fosse deste elemento.
      const handler = (event: Event) => {
        if (event.target === event.currentTarget) onChange(event as CustomEvent<{ checked: boolean }>);
      };
      el.addEventListener("change", handler);
      return () => el.removeEventListener("change", handler);
    }, [ref, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      defaultChecked: undefined,
      class: className,
      checked: checked ? "" : undefined,
      indeterminate: indeterminate ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      error: error ? "" : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      "required-mark": requiredMark ? "" : undefined
    };

    return useArkHost("ark-checkbox", attrs, children);
  }
);
