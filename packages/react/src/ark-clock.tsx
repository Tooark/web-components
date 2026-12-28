import type { ArkClockStyleOptions, ArkDatepickerLang } from "@tooark/core";
import { ArkClock as ArkClockElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkClockProps = ArkDomProps<
  ArkClockStyleOptions & {
    value?: string;
    lang?: ArkDatepickerLang;
    /** JSON com strings próprias (hours, minutes, seconds), mesclado sobre o inglês, quando lang é "custom". */
    localeJson?: string;
    className?: string;
    onChange?: (detail: { value: string }) => void;
  }
>;

export const ArkClock = forwardRef<ArkClockElement, ArkClockProps>(
  function ArkClock(props, forwardedRef): React.JSX.Element {
    const { className, seconds, stepMinutes, hoursFormat, localeJson, onChange, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkClockElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkClockElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onChange) return;

      const handler = (event: Event): void => onChange((event as CustomEvent).detail);
      el.addEventListener("ark-change", handler);
      return () => el.removeEventListener("ark-change", handler);
    }, [ref, onChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      seconds: seconds ? "" : undefined,
      "step-minutes": stepMinutes !== undefined ? String(stepMinutes) : undefined,
      "hours-format": hoursFormat,
      "locale-json": localeJson
    };

    return useArkHost("ark-clock", attrs);
  }
);
