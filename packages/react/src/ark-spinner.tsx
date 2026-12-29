import type { ArkSpinnerStyleOptions } from "@tooark/core";
import { ArkSpinner as ArkSpinnerElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkSpinnerProps = ArkDomProps<
  ArkSpinnerStyleOptions & {
    /** Rótulo só para leitores de tela; vence o `aria-label` do app. Padrão: a string `loading` do idioma. */
    label?: string;
    className?: string;
  }
>;

export const ArkSpinner = forwardRef<ArkSpinnerElement, ArkSpinnerProps>(
  function ArkSpinner(props, forwardedRef): React.JSX.Element {
    const { className, localeJson, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkSpinnerElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      "locale-json": localeJson
    };

    return useArkHost("ark-spinner", attrs);
  }
);
