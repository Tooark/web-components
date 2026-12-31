import type {
  ArkComboboxChangeDetail,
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

export type ArkComboboxProps = PropsWithChildren<
  ArkDomProps<
    ArkComboboxStyleOptions & {
      label?: string;
      placeholder?: string;
      options?: ArkComboboxOption[];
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
      errorMessage,
      announceError,
      error,
      disabled,
      required,
      requiredMark,
      loading,
      clearable,
      localeJson,
      onChange,
      onQuery,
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

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      options: options ? JSON.stringify(options) : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      "locale-json": localeJson,
      error: error ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      "required-mark": requiredMark ? "" : undefined,
      loading: loading ? "" : undefined,
      clearable: clearable ? "" : undefined
    };

    return useArkHost("ark-combobox", attrs, children);
  }
);
