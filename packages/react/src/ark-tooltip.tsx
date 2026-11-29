import type { ArkTooltipStyleOptions } from "@tooark/core";
import { ArkTooltip as ArkTooltipElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";

export type ArkTooltipProps = PropsWithChildren<
  ArkDomProps<
    ArkTooltipStyleOptions & {
      /** Texto do balão; para conteúdo rico, passe um filho com slot="content". */
      content?: string;
      /** Aberto; refletido do estado do balão. */
      open?: boolean;
      className?: string;
    }
  >
>;

export const ArkTooltip = forwardRef<ArkTooltipElement, ArkTooltipProps>(
  function ArkTooltip(props, forwardedRef): React.JSX.Element {
    const { children, className, open, delay, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTooltipElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      open: open ? "" : undefined,
      delay: delay === undefined ? undefined : String(delay)
    };

    return createElement("ark-tooltip", attrs, textChild(children));
  }
);
