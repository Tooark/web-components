import type { ArkEmptyStyleOptions } from "@tooark/core";
import { ArkEmpty as ArkEmptyElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";

export type ArkEmptyProps = PropsWithChildren<
  ArkDomProps<
    ArkEmptyStyleOptions & {
      /** Título (h3). */
      heading?: string;
      /** Texto abaixo do título. */
      description?: string;
      className?: string;
    }
  >
>;

export const ArkEmpty = forwardRef<ArkEmptyElement, ArkEmptyProps>(
  function ArkEmpty(props, forwardedRef): React.JSX.Element {
    const { children, className, headingLevel, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkEmptyElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      "heading-level": headingLevel
    };

    return createElement("ark-empty", attrs, textChild(children));
  }
);
