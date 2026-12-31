import type { ArkTextareaResize, ArkTextareaStyleOptions } from "@tooark/core";
import { ArkTextarea as ArkTextareaElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useFieldValue } from "./use-field-value.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkTextareaProps = PropsWithChildren<
  ArkDomProps<
    ArkTextareaStyleOptions & {
      label?: string;
      placeholder?: string;
      value?: string;
      name?: string;
      /** Linhas visíveis iniciais. Padrão: 3. */
      rows?: number;
      /** Cresce com o conteúdo (field-sizing nativo, fallback por JS). */
      autosize?: boolean;
      /** Teto do `autosize`, em linhas: dali em diante o campo rola. Padrão: sem teto. */
      maxRows?: number;
      /** Fonte monoespaçada, para código e dados. */
      monospace?: boolean;
      /** Direções de redimensionamento pelo usuário. Padrão: "vertical". */
      resize?: ArkTextareaResize;
      helper?: string;
      error?: boolean;
      errorMessage?: string;
      disabled?: boolean;
      required?: boolean;
      readonly?: boolean;
      autocomplete?: string;
      autofocus?: boolean;
      maxlength?: number;
      minlength?: number;
      spellcheck?: boolean;
      /** Quebra de linha do valor enviado (soft/hard) ou sem quebra visual (off), como no <textarea>. */
      wrap?: "soft" | "hard" | "off";
      "aria-label"?: string;
      className?: string;
      onInput?: (event: Event) => void;
      onChange?: (event: Event) => void;
    }
  >
>;

// Atributo do custom element: string ou ausente.
function attr(value: string | number | undefined): string | undefined {
  return value === undefined ? undefined : String(value);
}

export const ArkTextarea = forwardRef<ArkTextareaElement, ArkTextareaProps>(
  function ArkTextarea(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      rows,
      maxRows,
      autosize,
      monospace,
      errorMessage,
      announceError,
      error,
      disabled,
      required,
      requiredMark,
      readonly,
      autofocus,
      maxlength,
      minlength,
      spellcheck,
      onInput,
      onChange,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkTextareaElement>(forwardedRef);
    const value = useFieldValue(ref, rest.value);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTextareaElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;

      const handleInput = (event: Event): void => onInput?.(event);
      const handleChange = (event: Event): void => onChange?.(event);
      el.addEventListener("input", handleInput);
      el.addEventListener("change", handleChange);
      return () => {
        el.removeEventListener("input", handleInput);
        el.removeEventListener("change", handleChange);
      };
    }, [ref, onInput, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      value,
      ref: setRef,
      class: className,
      rows: attr(rows),
      "max-rows": attr(maxRows),
      autosize: autosize ? "" : undefined,
      monospace: monospace ? "" : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      error: error ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      "required-mark": requiredMark ? "" : undefined,
      readonly: readonly ? "" : undefined,
      // Booleanos, não strings: o React 19 grava nas propriedades nativas autofocus/spellcheck do host (onde "" seria
      // false e "false" seria true), e o React 18 os serializa no atributo.
      autofocus: autofocus || undefined,
      maxlength: attr(maxlength),
      minlength: attr(minlength),
      spellcheck
    };

    return useArkHost("ark-textarea", attrs, children);
  }
);
