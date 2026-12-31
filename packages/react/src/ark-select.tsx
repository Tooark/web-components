import type { ArkSelectOption, ArkSelectStyleOptions } from "@tooark/core";
import { ArkSelect as ArkSelectElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkSelectProps = PropsWithChildren<
  ArkDomProps<
    ArkSelectStyleOptions & {
      label?: string;
      placeholder?: string;
      options?: ArkSelectOption[];
      value?: string;
      name?: string;
      helper?: string;
      error?: boolean;
      errorMessage?: string;
      disabled?: boolean;
      required?: boolean;
      className?: string;
      onInput?: (event: Event) => void;
      onChange?: (event: CustomEvent<{ value: string }>) => void;
    }
  >
>;

export const ArkSelect = forwardRef<ArkSelectElement, ArkSelectProps>(
  function ArkSelect(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      options,
      errorMessage,
      announceError,
      error,
      disabled,
      required,
      requiredMark,
      onInput,
      onChange,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkSelectElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkSelectElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;

      const handleInput = (event: Event): void => onInput?.(event);
      const handleChange = (event: Event): void => onChange?.(event as CustomEvent<{ value: string }>);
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
      class: className,
      options: options ? JSON.stringify(options) : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      error: error ? "" : undefined,
      disabled: disabled ? "" : undefined,
      required: required ? "" : undefined,
      "required-mark": requiredMark ? "" : undefined
    };

    return useArkHost("ark-select", attrs, children);
  }
);
