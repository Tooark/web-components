import type { ArkAlertStyleOptions } from "@tooark/core";
import { ArkAlert as ArkAlertElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkAlertProps = PropsWithChildren<
  ArkDomProps<
    ArkAlertStyleOptions & {
      /** Título próprio no início do alerta. */
      heading?: string;
      /** Botão de dispensar (rótulo por lang/localeJson). */
      dismissible?: boolean;
      className?: string;
      /** Depois da saída animada: o host ganha `hidden`; desmontar é do app. */
      onDismiss?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkAlert = forwardRef<ArkAlertElement, ArkAlertProps>(
  function ArkAlert(props, forwardedRef): React.JSX.Element {
    const { children, className, localeJson, dismissible, onDismiss, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkAlertElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkAlertElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onDismiss) return;

      const handler = (event: Event) => {
        if (event.target === event.currentTarget) onDismiss(event as CustomEvent);
      };
      el.addEventListener("ark-dismiss", handler);
      return () => el.removeEventListener("ark-dismiss", handler);
    }, [ref, onDismiss]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      dismissible: dismissible ? "" : undefined,
      "locale-json": localeJson
    };

    return createElement("ark-alert", attrs, textChild(children));
  }
);
