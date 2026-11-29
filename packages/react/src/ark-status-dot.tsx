import type { ArkStatusDotStyleOptions } from "@tooark/core";
import { ArkStatusDot as ArkStatusDotElement } from "@tooark/web-components";
import type React from "react";
import { createElement, forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export type ArkStatusDotProps = ArkDomProps<
  ArkStatusDotStyleOptions & {
    /** Com rótulo o ponto vira role="img" nomeado; sem ele é decorativo (aria-hidden). */
    label?: string;
    className?: string;
  }
>;

export const ArkStatusDot = forwardRef<ArkStatusDotElement, ArkStatusDotProps>(
  function ArkStatusDot(props, forwardedRef): React.JSX.Element {
    const { className, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkStatusDotElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className
    };

    return createElement("ark-status-dot", attrs);
  }
);
