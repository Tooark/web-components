import type { ArkStepperStyleOptions, ArkStepStyleOptions } from "@tooark/core";
import { ArkStep as ArkStepElement, ArkStepper as ArkStepperElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkStepperProps = PropsWithChildren<
  ArkDomProps<
    ArkStepperStyleOptions & {
      /** Índice do passo atual, a partir de 0. */
      value?: number;
      /** Nome do grupo. Padrão: a string do idioma ("Etapas"). */
      label?: string;
      className?: string;
      /** A pessoa (ou o avanço automático) trocou de passo. */
      onChange?: (event: CustomEvent<{ value: number; previous: number }>) => void;
      onPlay?: (event: CustomEvent) => void;
      onPause?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkStepper = forwardRef<ArkStepperElement, ArkStepperProps>(
  function ArkStepper(props, forwardedRef): React.JSX.Element {
    const { children, className, linear, controls, autoplayMs, localeJson, onChange, onPlay, onPause, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkStepperElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkStepperElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      // Só os do próprio indicador: o `change` de um campo dentro da descrição de um passo também sobe até aqui.
      const own =
        <T,>(handler?: (event: CustomEvent<T>) => void) =>
        (event: Event): void => {
          if (event.target === event.currentTarget) handler?.(event as CustomEvent<T>);
        };
      const handleChange = own(onChange);
      const handlePlay = own(onPlay);
      const handlePause = own(onPause);
      el.addEventListener("change", handleChange);
      el.addEventListener("ark-play", handlePlay);
      el.addEventListener("ark-pause", handlePause);
      return () => {
        el.removeEventListener("change", handleChange);
        el.removeEventListener("ark-play", handlePlay);
        el.removeEventListener("ark-pause", handlePause);
      };
    }, [ref, onChange, onPlay, onPause]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      linear: linear ? "" : undefined,
      controls: controls ? "" : undefined,
      "autoplay-ms": autoplayMs,
      "locale-json": localeJson
    };

    return createElement("ark-stepper", attrs, textChild(children));
  }
);

export type ArkStepProps = PropsWithChildren<
  ArkDomProps<
    ArkStepStyleOptions & {
      /** Rótulo do passo. */
      label?: string;
      /** Fora da navegação. */
      disabled?: boolean;
      className?: string;
    }
  >
>;

export const ArkStep = forwardRef<ArkStepElement, ArkStepProps>(
  function ArkStep(props, forwardedRef): React.JSX.Element {
    const { children, className, disabled, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkStepElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      disabled: disabled ? "" : undefined
    };

    return createElement("ark-step", attrs, textChild(children));
  }
);
