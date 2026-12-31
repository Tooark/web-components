import type { ArkDatepickerInvalidDetail, ArkDatepickerLang, ArkDatepickerStyleOptions, ArkLocale } from "@tooark/core";
import { ArkDatepicker as ArkDatepickerElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useCallback, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkDatepickerProps = ArkDomProps<
  ArkDatepickerStyleOptions & {
    lang?: ArkDatepickerLang;
    localeJson?: Partial<ArkLocale>;
    value?: string;
    min?: string;
    max?: string;
    onChange?: (detail: { value: string | null; date: Date | null }) => void;
    /** Um texto digitado não virou valor: não é uma data no formato do campo, ou passa de `min` ou `max`. */
    onInvalid?: (detail: ArkDatepickerInvalidDetail) => void;
    className?: string;
  }
>;

export const ArkDatepicker = forwardRef<ArkDatepickerElement, ArkDatepickerProps>(
  function ArkDatepicker(props, forwardedRef): React.JSX.Element {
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
      onInvalid,
      className,
      testid,
      mode,
      input,
      placeholder,
      name,
      format,
      seconds,
      disabled,
      events,
      eventDisplay,
      stepMinutes,
      hoursFormat,
      error,
      errorMessage,
      announceError,
      required,
      requiredMark,
      readonly,
      fullWidth,
      keepInvalid,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkDatepickerElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkDatepickerElement);
    }, []);

    const handleChange = useCallback(
      (e: Event) => {
        if (onChange) {
          const detail = (e as CustomEvent).detail;
          onChange(detail);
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

    useEffect(() => {
      const el = ref.current;
      if (!el || !onInvalid) return;
      const handler = (event: Event) => onInvalid((event as CustomEvent<ArkDatepickerInvalidDetail>).detail);
      el.addEventListener("ark-invalid", handler);
      return () => el.removeEventListener("ark-invalid", handler);
    }, [ref, onInvalid]);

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
      mode,
      placeholder,
      name,
      format,
      input: input ? "" : undefined,
      seconds: seconds ? "" : undefined,
      disabled: disabled ? "" : undefined,
      class: className,
      "accent-color": accentColor,
      "locale-json": localeJson ? JSON.stringify(localeJson) : undefined,
      events: events ? JSON.stringify(events) : undefined,
      "event-display": eventDisplay,
      "step-minutes": stepMinutes !== undefined ? String(stepMinutes) : undefined,
      "hours-format": hoursFormat,
      // label, helper, size, rounded e autocomplete seguem no rest com o mesmo nome do atributo.
      error: error ? "" : undefined,
      "error-message": errorMessage,
      "announce-error": announceError ? "" : undefined,
      required: required ? "" : undefined,
      "required-mark": requiredMark ? "" : undefined,
      readonly: readonly ? "" : undefined,
      "full-width": fullWidth ? "" : undefined,
      "keep-invalid": keepInvalid ? "" : undefined
    };

    return useArkHost("ark-datepicker", { ...attrs, ref: setRef });
  }
);
