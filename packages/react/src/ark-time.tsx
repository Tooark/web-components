import type { ArkTimeFormat, ArkTimeStyleOptions } from "@tooark/core";
import { ArkTime as ArkTimeElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkTimeProps = ArkDomProps<
  ArkTimeStyleOptions & {
    /** Instante: ISO com ou sem fuso, só a data (`YYYY-MM-DD`), um `Date` ou ms; `null` fica vazio. */
    datetime?: string | number | Date | null;
    /** relative ("há 3 minutos"), date, time ou datetime. Padrão: "relative". */
    format?: ArkTimeFormat;
    className?: string;
  }
>;

/** `Date` e número viram ISO: o atributo é texto. */
function isoOf(value: string | number | Date | null | undefined): string | undefined {
  // `null` é a data que não existe no dado: `new Date(null)` seria o começo de 1970.
  if (value === undefined || value === null || typeof value === "string") return value || undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export const ArkTime = forwardRef<ArkTimeElement, ArkTimeProps>(
  function ArkTime(props, forwardedRef): React.JSX.Element {
    const { className, datetime, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTimeElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      datetime: isoOf(datetime)
    };

    return useArkHost("ark-time", attrs);
  }
);
