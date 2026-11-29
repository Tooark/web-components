import type { ArkKbdStyleOptions } from "@tooark/core";
import { ArkKbd as ArkKbdElement } from "@tooark/web-components";
import type React from "react";
import { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";

export type ArkKbdProps = PropsWithChildren<
  ArkDomProps<
    ArkKbdStyleOptions & {
      className?: string;
    }
  >
>;

export const ArkKbd = forwardRef<ArkKbdElement, ArkKbdProps>(function ArkKbd(props, forwardedRef): React.JSX.Element {
  const { children, className, ...rest } = props;

  useEffect(() => {
    ensureTooarkElementsRegistered(ArkKbdElement);
  }, []);

  const attrs: Record<string, unknown> = {
    ...domAttrs(rest),
    ref: forwardedRef,
    class: className
  };

  return createElement("ark-kbd", attrs, textChild(children));
});
