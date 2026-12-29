import type { ArkStatusDotStyleOptions } from "@tooark/core";
import { ArkStatusDot as ArkStatusDotElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkStatusDotProps = ArkDomProps<
  ArkStatusDotStyleOptions & {
    /** Nome do ponto: vira o `aria-label` e vence o que o app pôs nele. Sem nome ele é decorativo (aria-hidden). */
    label?: string;
    className?: string;
  }
>;

export const ArkStatusDot = forwardRef<ArkStatusDotElement, ArkStatusDotProps>(
  function ArkStatusDot(props, forwardedRef): React.JSX.Element {
    const { className, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkStatusDotElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className
    };

    return useArkHost("ark-status-dot", attrs);
  }
);
