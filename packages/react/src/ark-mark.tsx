import type { ArkMarkStyleOptions } from "@tooark/core";
import { ArkMark as ArkMarkElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkMarkProps = ArkDomProps<
  ArkMarkStyleOptions & {
    /** Nome da marca: vira o `aria-label` e vence o que o app pôs nele. Sem nome ela é decorativa (aria-hidden). */
    label?: string;
    className?: string;
  }
>;

export const ArkMark = forwardRef<ArkMarkElement, ArkMarkProps>(
  function ArkMark(props, forwardedRef): React.JSX.Element {
    const { className, size, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkMarkElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      size: size === undefined ? undefined : String(size)
    };

    return useArkHost("ark-mark", attrs);
  }
);
