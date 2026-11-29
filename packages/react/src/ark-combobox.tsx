import type {
  ArkComboboxChangeDetail,
  ArkComboboxMode,
  ArkComboboxOption,
  ArkComboboxSearchDetail,
  ArkComboboxStyleOptions
} from "@tooark/core";
import type { ArkCombobox as ArkComboboxElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkComponentsRegistered } from "./register.js";
import { textChild } from "./text-child.js";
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
      /** `server`: a lista mostra as opções como vêm, sem filtrar (o app busca no `onSearch`). Padrão: "local". */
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
      /** Strings customizadas (JSON) quando lang é "custom". */
      localeJson?: string;
      className?: string;
      onChange?: (event: CustomEvent<ArkComboboxChangeDetail>) => void;
      onSearch?: (event: CustomEvent<ArkComboboxSearchDetail>) => void;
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
      error,
      disabled,
      required,
      loading,
      clearable,
      localeJson,
      onChange,
      onSearch,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkComboboxElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkComponentsRegistered();
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleChange = (event: Event): void => onChange?.(event as CustomEvent<ArkComboboxChangeDetail>);
      const handleSearch = (event: Event): void => onSearch?.(event as CustomEvent<ArkComboboxSearchDetail>);
      el.addEventListener("change", handleChange);
      el.addEventListener("ark-search", handleSearch);
      return () => {
        el.removeEventListener("change", handleChange);
        el.removeEventListener("ark-search", handleSearch);
      };
    }, [ref, onChange, onSearch]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      options: options ? JSON.stringify(options) : undefined,
      "error-message": errorMessage,
      "locale-json": localeJson,
      error: error ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      loading: loading ? "" : undefined,
      clearable: clearable ? "" : undefined
    };

    return createElement("ark-combobox", attrs, textChild(children));
  }
);
