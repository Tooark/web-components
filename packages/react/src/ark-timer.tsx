import type { ArkTimerStyleOptions } from "@tooark/core";
import { ArkTimer as ArkTimerElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkTimerProps = ArkDomProps<
  ArkTimerStyleOptions & {
    /** Nome do temporizador. Padrão: a string do idioma ("Cronômetro"). */
    label?: string;
    className?: string;
    /** A cada segundo, com os segundos que faltam (regressiva) ou que passaram. */
    onTick?: (event: CustomEvent<{ seconds: number }>) => void;
    /** A contagem regressiva chegou a zero. */
    onExpire?: (event: CustomEvent) => void;
  }
>;

export const ArkTimer = forwardRef<ArkTimerElement, ArkTimerProps>(
  function ArkTimer(props, forwardedRef): React.JSX.Element {
    const { className, running, warnAt, announceAt, localeJson, onTick, onExpire, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkTimerElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTimerElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      const handleTick = (event: Event): void => {
        if (event.target === event.currentTarget) onTick?.(event as CustomEvent<{ seconds: number }>);
      };
      const handleExpire = (event: Event): void => {
        if (event.target === event.currentTarget) onExpire?.(event as CustomEvent);
      };
      el.addEventListener("ark-tick", handleTick);
      el.addEventListener("ark-expire", handleExpire);
      return () => {
        el.removeEventListener("ark-tick", handleTick);
        el.removeEventListener("ark-expire", handleExpire);
      };
    }, [ref, onTick, onExpire]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      running: running ? "" : undefined,
      "warn-at": warnAt,
      "announce-at": announceAt,
      "locale-json": localeJson
    };

    return useArkHost("ark-timer", attrs);
  }
);
