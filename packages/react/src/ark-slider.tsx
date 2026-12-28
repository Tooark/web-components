import type { ArkSliderMark, ArkSliderStyleOptions } from "@tooark/core";
import { ArkSlider as ArkSliderElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

/** `detail` do `input` e do `change` do ark-slider: `value` com uma alça, `values` com `range`. */
export type ArkSliderChangeDetail = { value?: number; values?: number[] };

export type ArkSliderProps = ArkDomProps<
  ArkSliderStyleOptions & {
    /** O número da alça, ou "baixo,alto" (ou `[baixo, alto]`) com `range`. */
    value?: number | string | number[];
    /** Rótulo visível, que nomeia a alça. */
    label?: string;
    /** Nome no formulário (inputs ocultos). */
    name?: string;
    disabled?: boolean;
    /** Marcas embaixo da faixa. */
    marks?: Array<number | ArkSliderMark>;
    /** Escreve o valor mostrado e lido. */
    format?: (value: number) => string;
    className?: string;
    /** Durante o movimento (arraste ou tecla). */
    onInput?: (event: CustomEvent<ArkSliderChangeDetail>) => void;
    /** Ao soltar (ou a cada tecla). */
    onChange?: (event: CustomEvent<ArkSliderChangeDetail>) => void;
  }
>;

export const ArkSlider = forwardRef<ArkSliderElement, ArkSliderProps>(
  function ArkSlider(props, forwardedRef): React.JSX.Element {
    const { className, value, range, showValue, disabled, marks, format, localeJson, onInput, onChange, ...rest } =
      props;
    const [ref, setRef] = useForwardedRef<ArkSliderElement>(forwardedRef);

    // Pela propriedade (o React 18 gravaria um atributo que o elemento não lê); sem a prop, o padrão volta ao do primeiro
    // connect.
    useEffect(() => {
      const el = ref.current;
      if (el) el.defaultValue = props.defaultValue ?? null;
    }, [ref, props.defaultValue]);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkSliderElement);
    }, []);

    // Função vai pela propriedade, e só quando a referência muda.
    useEffect(() => {
      const el = ref.current;
      if (el && el.format !== (format ?? null)) el.format = format ?? null;
    }, [ref, format]);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleInput = (event: Event): void => {
        if (event.target === event.currentTarget) onInput?.(event as CustomEvent<ArkSliderChangeDetail>);
      };
      const handleChange = (event: Event): void => {
        if (event.target === event.currentTarget) onChange?.(event as CustomEvent<ArkSliderChangeDetail>);
      };
      el.addEventListener("input", handleInput);
      el.addEventListener("change", handleChange);
      return () => {
        el.removeEventListener("input", handleInput);
        el.removeEventListener("change", handleChange);
      };
    }, [ref, onInput, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      defaultValue: undefined,
      class: className,
      value: Array.isArray(value) ? value.join(",") : value,
      range: range ? "" : undefined,
      "show-value": showValue ? "" : undefined,
      disabled: disabled ? "" : undefined,
      marks: marks ? JSON.stringify(marks) : undefined,
      "locale-json": localeJson
    };

    return useArkHost("ark-slider", attrs);
  }
);
