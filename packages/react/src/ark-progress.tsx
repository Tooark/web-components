import type { ArkProgressStyleOptions } from "@tooark/core";
import { ArkProgress as ArkProgressElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkProgressProps = ArkDomProps<
  ArkProgressStyleOptions & {
    /** Valor atual, de 0 a max. Padrão: 0. */
    value?: number;
    /** Valor máximo. Padrão: 100. */
    max?: number;
    /** Segmento em loop no lugar do valor (loader contínuo, isento de movimento reduzido). */
    indeterminate?: boolean;
    /** Nome acessível: vira o `aria-label` e vence o que o app pôs nele. Padrão: a string `progress` do idioma. */
    label?: string;
    /** Mostra a porcentagem ao lado do trilho. */
    showValue?: boolean;
    className?: string;
  }
>;

export const ArkProgress = forwardRef<ArkProgressElement, ArkProgressProps>(
  function ArkProgress(props, forwardedRef): React.JSX.Element {
    const { className, value, max, indeterminate, showValue, localeJson, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkProgressElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      value: value === undefined ? undefined : String(value),
      max: max === undefined ? undefined : String(max),
      indeterminate: indeterminate ? "" : undefined,
      "show-value": showValue ? "" : undefined,
      "locale-json": localeJson
    };

    return useArkHost("ark-progress", attrs);
  }
);
