import type { ArkCalendarEvent, ArkCalendarStyleOptions, ArkDatepickerLang, ArkLocale } from "@tooark/core";
import { ArkCalendar as ArkCalendarElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useCallback, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkCalendarProps = ArkDomProps<
  ArkCalendarStyleOptions & {
    lang?: ArkDatepickerLang;
    localeJson?: Partial<ArkLocale>;
    value?: string;
    min?: string;
    max?: string;
    onChange?: (detail: { value: string | null; date: Date | null; events: ArkCalendarEvent[] }) => void;
    className?: string;
  }
>;

export const ArkCalendar = forwardRef<ArkCalendarElement, ArkCalendarProps>(
  function ArkCalendar(props, forwardedRef): React.JSX.Element {
    const {
      lang,
      localeJson,
      theme,
      intent,
      accentColor,
      value,
      min,
      max,
      onChange,
      className,
      testid,
      events,
      eventDisplay,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkCalendarElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCalendarElement);
    }, []);

    const handleChange = useCallback(
      (e: Event) => {
        if (onChange) {
          onChange((e as CustomEvent).detail);
        }
      },
      [onChange]
    );

    useEffect(() => {
      const el = ref.current;
      if (!el) return;
      el.addEventListener("ark-change", handleChange);
      return () => el.removeEventListener("ark-change", handleChange);
    }, [ref, handleChange]);

    // O rest leva ao elemento o que o wrapper não mapeia (id, style, data-*, aria-*).
    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      lang,
      theme,
      intent,
      value,
      min,
      max,
      testid,
      class: className,
      "accent-color": accentColor,
      "locale-json": localeJson ? JSON.stringify(localeJson) : undefined,
      events: events ? JSON.stringify(events) : undefined,
      "event-display": eventDisplay
    };

    return useArkHost("ark-calendar", { ...attrs, ref: setRef });
  }
);
