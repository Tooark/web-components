import type { ArkColorSwatch, ArkColorSwatchesStyleOptions } from "@tooark/core";
import { ArkColorSwatches as ArkColorSwatchesElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkColorSwatchesProps = ArkDomProps<
  ArkColorSwatchesStyleOptions & {
    /** Cor selecionada (o value da amostra). */
    value?: string;
    /** Amostras { name, value }[]; vai como JSON no atributo. */
    colors?: ArkColorSwatch[];
    /** Nome acessível do radiogroup: vira o `aria-label` e vence o que o app pôs nele. */
    label?: string;
    disabled?: boolean;
    className?: string;
    /** Seleção mudou pelo usuário: detail.value é a cor. */
    onChange?: (event: CustomEvent<{ value: string }>) => void;
  }
>;

export const ArkColorSwatches = forwardRef<ArkColorSwatchesElement, ArkColorSwatchesProps>(
  function ArkColorSwatches(props, forwardedRef): React.JSX.Element {
    const { className, colors, disabled, onChange, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkColorSwatchesElement>(forwardedRef);

    // Pela propriedade (o React 18 gravaria um atributo que o elemento não lê); sem a prop, o padrão volta ao do primeiro
    // connect.
    useEffect(() => {
      const el = ref.current;
      if (el) el.defaultValue = props.defaultValue ?? null;
    }, [ref, props.defaultValue]);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkColorSwatchesElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      const handler = (event: Event) => onChange(event as CustomEvent<{ value: string }>);
      el.addEventListener("change", handler);
      return () => el.removeEventListener("change", handler);
    }, [ref, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      defaultValue: undefined,
      class: className,
      colors: colors ? JSON.stringify(colors) : undefined,
      disabled: disabled ? "" : undefined
    };

    return useArkHost("ark-color-swatches", attrs);
  }
);
