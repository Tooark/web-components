import type { ArkSwitchStyleOptions } from "@tooark/core";
import { ArkSwitch as ArkSwitchElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkSwitchProps = PropsWithChildren<
  ArkDomProps<
    ArkSwitchStyleOptions & {
      disabled?: boolean;
      name?: string;
      value?: string;
      label?: string;
      className?: string;
      onChange?: (event: CustomEvent<{ checked: boolean }>) => void;
    }
  >
>;

export const ArkSwitch = forwardRef<ArkSwitchElement, ArkSwitchProps>(
  function ArkSwitch(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      checked,
      labels,
      labelOn,
      labelOff,
      labelPosition,
      icons,
      disabled,
      required,
      error,
      errorMessage,
      announceError,
      onChange,
      ...rest
    } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkSwitchElement);
    }, []);

    const [ref, setRef] = useForwardedRef<ArkSwitchElement>(forwardedRef);

    // Pela propriedade (o React 18 gravaria um atributo que o elemento não lê); sem a prop, o padrão volta ao do primeiro
    // connect.
    useEffect(() => {
      const el = ref.current;
      if (el) el.defaultChecked = props.defaultChecked ?? null;
    }, [ref, props.defaultChecked]);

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
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      error: error ? "" : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      labels: labels ? "" : undefined,
      icons: icons ? "" : undefined,
      "label-on": labelOn,
      "label-off": labelOff,
      "label-position": labelPosition
    };

    // Filhos viram o rótulo visível do switch (o host inteiro alterna ao clique).
    return useArkHost("ark-switch", attrs, children);
  }
);
