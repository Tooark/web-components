import type {
  ArkComboboxChangeDetail,
  ArkComboboxKnownOption,
  ArkComboboxMode,
  ArkComboboxOption,
  ArkComboboxQueryDetail,
  ArkComboboxStyleOptions
} from "@tooark/core";
import { ArkCombobox as ArkComboboxElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkComboboxProps = PropsWithChildren<
  ArkDomProps<
    ArkComboboxStyleOptions & {
      label?: string;
      placeholder?: string;
      options?: ArkComboboxOption[];
      /** Opções que o app conhece e a lista não traz: dão o rótulo do `value`, ou dizem, com `invalid`, que ele não vale mais. */
      knownOptions?: ArkComboboxKnownOption[];
      /** Valor da opção escolhida. */
      value?: string;
      name?: string;
      /** `server`: a lista mostra as opções como vêm, sem filtrar (o app busca no `onQuery`). Padrão: "client". */
      mode?: ArkComboboxMode;
      /** A lista mostra o texto de busca em andamento no lugar das opções. */
      loading?: boolean;
      /** Botão que limpa a escolha. */
      clearable?: boolean;
      helper?: string;
      error?: boolean;
      errorMessage?: string;
      disabled?: boolean;
      required?: boolean;
      /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
      localeJson?: string;
      className?: string;
      onChange?: (event: CustomEvent<ArkComboboxChangeDetail>) => void;
      /** O `value` não tem opção conhecida: responda em `knownOptions`. */
      onResolve?: (event: CustomEvent<{ value: string }>) => void;
      onQuery?: (event: CustomEvent<ArkComboboxQueryDetail>) => void;
    }
  >
>;

export const ArkCombobox = forwardRef<ArkComboboxElement, ArkComboboxProps>(
  function ArkCombobox(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      options,
      knownOptions,
      errorMessage,
      error,
      disabled,
      required,
      loading,
      clearable,
      localeJson,
      onChange,
      onQuery,
      onResolve,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkComboboxElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkComboboxElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleChange = (event: Event): void => onChange?.(event as CustomEvent<ArkComboboxChangeDetail>);
      // ark-query borbulha e sai do ark-combobox e do ark-command-palette: só o deste elemento chega ao app.
      const handleQuery = (event: Event): void => {
        if (event.target === event.currentTarget) onQuery?.(event as CustomEvent<ArkComboboxQueryDetail>);
      };
      el.addEventListener("change", handleChange);
      el.addEventListener("ark-query", handleQuery);
      return () => {
        el.removeEventListener("change", handleChange);
        el.removeEventListener("ark-query", handleQuery);
      };
    }, [ref, onChange, onQuery]);

    // O elemento pergunta logo depois de montar: num efeito comum o ouvinte podia chegar tarde.
    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleResolve = (event: Event): void => onResolve?.(event as CustomEvent<{ value: string }>);
      el.addEventListener("ark-resolve", handleResolve);
      return () => el.removeEventListener("ark-resolve", handleResolve);
    }, [ref, onResolve]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      options: options ? JSON.stringify(options) : undefined,
      "known-options": knownOptions ? JSON.stringify(knownOptions) : undefined,
      "error-message": errorMessage,
      "locale-json": localeJson,
      error: error ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      loading: loading ? "" : undefined,
      clearable: clearable ? "" : undefined
    };

    return useArkHost("ark-combobox", attrs, children);
  }
);
