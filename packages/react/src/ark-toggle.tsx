import type { ArkToggleGroupStyleOptions, ArkToggleStyleOptions } from "@tooark/core";
import { ArkToggle as ArkToggleElement, ArkToggleGroup as ArkToggleGroupElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkToggleProps = PropsWithChildren<
  ArkDomProps<
    ArkToggleStyleOptions & {
      disabled?: boolean;
      className?: string;
      onChange?: (event: CustomEvent<{ pressed: boolean; value: string }>) => void;
    }
  >
>;

export const ArkToggle = forwardRef<ArkToggleElement, ArkToggleProps>(
  function ArkToggle(props, forwardedRef): React.JSX.Element {
    const { children, className, pressed, disabled, indicator, onChange, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkToggleElement);
    }, []);

    const [ref, setRef] = useForwardedRef<ArkToggleElement>(forwardedRef);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      // `change` borbulha: o de um campo no conteúdo do app chegava como se fosse deste elemento.
      const handler = (event: Event) => {
        if (event.target === event.currentTarget) onChange(event as CustomEvent<{ pressed: boolean; value: string }>);
      };
      el.addEventListener("change", handler);
      return () => el.removeEventListener("change", handler);
    }, [ref, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      pressed: pressed ? "" : undefined,
      disabled: disabled ? "" : undefined,
      indicator: indicator ? "" : undefined
    };

    return useArkHost("ark-toggle", attrs, children);
  }
);

export type ArkToggleGroupProps = PropsWithChildren<
  ArkDomProps<
    ArkToggleGroupStyleOptions & {
      disabled?: boolean;
      className?: string;
      onChange?: (event: CustomEvent<{ value?: string; values?: string[] }>) => void;
    }
  >
>;

export const ArkToggleGroup = forwardRef<ArkToggleGroupElement, ArkToggleGroupProps>(
  function ArkToggleGroup(props, forwardedRef): React.JSX.Element {
    const { children, className, multiple, disabled, onChange, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkToggleGroupElement);
    }, []);

    const [ref, setRef] = useForwardedRef<ArkToggleGroupElement>(forwardedRef);

    // Pela propriedade (o React 18 gravaria um atributo que o elemento não lê); sem a prop, o padrão volta ao do primeiro
    // connect.
    useEffect(() => {
      const el = ref.current;
      if (el) el.defaultValue = props.defaultValue ?? null;
    }, [ref, props.defaultValue]);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      // `change` borbulha: o de um campo no conteúdo do app chegava como se fosse deste elemento.
      const handler = (event: Event) => {
        if (event.target === event.currentTarget) onChange(event as CustomEvent<{ value?: string; values?: string[] }>);
      };
      el.addEventListener("change", handler);
      return () => el.removeEventListener("change", handler);
    }, [ref, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      defaultValue: undefined,
      indicator: props.indicator ? "" : undefined,
      class: className,
      multiple: multiple ? "" : undefined,
      disabled: disabled ? "" : undefined
    };

    return useArkHost("ark-toggle-group", attrs, children);
  }
);
