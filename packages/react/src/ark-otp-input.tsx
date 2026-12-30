import type { ArkOtpInputStyleOptions } from "@tooark/core";
import { ArkOtpInput as ArkOtpInputElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkOtpInputProps = ArkDomProps<
  ArkOtpInputStyleOptions & {
    /** O código. */
    value?: string;
    /** Rótulo visível do campo. */
    label?: string;
    /** Nome no formulário. */
    name?: string;
    disabled?: boolean;
    className?: string;
    /** O `input` nativo do campo, a cada caractere. */
    onInput?: (event: Event) => void;
    /** O `change` nativo do campo. */
    onChange?: (event: Event) => void;
    /** O código ficou completo (`length` caracteres). */
    onComplete?: (event: CustomEvent<{ value: string }>) => void;
  }
>;

export const ArkOtpInput = forwardRef<ArkOtpInputElement, ArkOtpInputProps>(
  function ArkOtpInput(props, forwardedRef): React.JSX.Element {
    const {
      className,
      disabled,
      required,
      requiredMark,
      error,
      errorMessage,
      announceError,
      onInput,
      onChange,
      onComplete,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkOtpInputElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkOtpInputElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleInput = (event: Event): void => onInput?.(event);
      const handleChange = (event: Event): void => onChange?.(event);
      const handleComplete = (event: Event): void => {
        if (event.target === event.currentTarget) onComplete?.(event as CustomEvent<{ value: string }>);
      };
      el.addEventListener("input", handleInput);
      el.addEventListener("change", handleChange);
      el.addEventListener("ark-complete", handleComplete);
      return () => {
        el.removeEventListener("input", handleInput);
        el.removeEventListener("change", handleChange);
        el.removeEventListener("ark-complete", handleComplete);
      };
    }, [ref, onInput, onChange, onComplete]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      error: error ? "" : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      "required-mark": requiredMark ? "" : undefined
    };

    return useArkHost("ark-otp-input", attrs);
  }
);
