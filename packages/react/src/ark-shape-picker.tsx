import type { ArkMarkShape, ArkShapePickerStyleOptions } from "@tooark/core";
import { ArkShapePicker as ArkShapePickerElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkShapePickerProps = ArkDomProps<
  ArkShapePickerStyleOptions & {
    /** Forma selecionada. */
    value?: ArkMarkShape;
    /** Formas oferecidas, na ordem (ou "all"). Padrão: as dez. */
    shapes?: ArkMarkShape[] | "all";
    /** Nome acessível do radiogroup: vira o `aria-label` e vence o que o app pôs nele. */
    label?: string;
    disabled?: boolean;
    className?: string;
    /** Seleção mudou pelo usuário: detail.value é a forma. */
    onChange?: (event: CustomEvent<{ value: ArkMarkShape }>) => void;
  }
>;

export const ArkShapePicker = forwardRef<ArkShapePickerElement, ArkShapePickerProps>(
  function ArkShapePicker(props, forwardedRef): React.JSX.Element {
    const { className, disabled, indicator, shapes, localeJson, onChange, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkShapePickerElement>(forwardedRef);

    // Pela propriedade (o React 18 gravaria um atributo que o elemento não lê); sem a prop, o padrão volta ao do primeiro
    // connect.
    useEffect(() => {
      const el = ref.current;
      if (el) el.defaultValue = props.defaultValue ?? null;
    }, [ref, props.defaultValue]);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkShapePickerElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      const handler = (event: Event) => onChange(event as CustomEvent<{ value: ArkMarkShape }>);
      el.addEventListener("change", handler);
      return () => el.removeEventListener("change", handler);
    }, [ref, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      defaultValue: undefined,
      class: className,
      disabled: disabled ? "" : undefined,
      indicator: indicator ? "" : undefined,
      shapes: Array.isArray(shapes) ? (shapes.length > 0 ? shapes.join(",") : undefined) : shapes,
      "locale-json": localeJson
    };

    return useArkHost("ark-shape-picker", attrs);
  }
);
