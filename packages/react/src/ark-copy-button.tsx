import type { ArkCopyButtonStyleOptions } from "@tooark/core";
import { ArkCopyButton as ArkCopyButtonElement } from "@tooark/web-components";
import type React from "react";
import { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkCopyButtonProps = PropsWithChildren<
  ArkDomProps<
    ArkCopyButtonStyleOptions & {
      /** Texto a copiar. */
      value?: string;
      /** id de um elemento (vira o atributo for): copia o value de inputs/textareas ou o textContent. */
      htmlFor?: string;
      /** Duração do feedback "copiado" em ms. Padrão: 1500. */
      feedbackMs?: number;
      disabled?: boolean;
      /** Desabilitado só para a ação: continua no Tab e sob o ponteiro, para um tooltip dizer o motivo. */
      softDisabled?: boolean;
      className?: string;
      onCopy?: (event: CustomEvent<{ value: string }>) => void;
    }
  >
>;

export const ArkCopyButton = forwardRef<ArkCopyButtonElement, ArkCopyButtonProps>(
  function ArkCopyButton(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      htmlFor,
      feedbackMs,
      textColor,
      localeJson,
      loading,
      iconOnly,
      fullWidth,
      disabled,
      softDisabled,
      onCopy,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkCopyButtonElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCopyButtonElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onCopy) return;

      const handler = (event: Event) => onCopy(event as CustomEvent<{ value: string }>);
      el.addEventListener("ark-copy", handler);
      return () => el.removeEventListener("ark-copy", handler);
    }, [ref, onCopy]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      for: htmlFor,
      "feedback-ms": feedbackMs === undefined ? undefined : String(feedbackMs),
      "text-color": textColor,
      "locale-json": localeJson,
      loading: loading ? "" : undefined,
      disabled: disabled ? "" : undefined,
      "soft-disabled": softDisabled ? "" : undefined,
      "icon-only": iconOnly ? "" : undefined,
      "full-width": fullWidth ? "" : undefined
    };

    return createElement("ark-copy-button", attrs, textChild(children));
  }
);
