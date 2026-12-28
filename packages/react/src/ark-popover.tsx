import type { ArkPopoverStyleOptions } from "@tooark/core";
import { ArkPopover as ArkPopoverElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useOwnEvents } from "./use-own-events.js";

export type ArkPopoverProps = PropsWithChildren<
  ArkDomProps<
    ArkPopoverStyleOptions & {
      /** id do gatilho (vira o atributo for): o painel escreve aria-* nele e escuta o clique. */
      htmlFor?: string;
      /** Aberto; refletido do estado do popover. */
      open?: boolean;
      className?: string;
      onOpen?: (event: CustomEvent) => void;
      onClose?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkPopover = forwardRef<ArkPopoverElement, ArkPopoverProps>(
  function ArkPopover(props, forwardedRef): React.JSX.Element {
    const { children, className, htmlFor, open, onOpen, onClose, ...rest } = props;
    const [, setRef] = useForwardedRef<ArkPopoverElement>(forwardedRef);
    const attach = useOwnEvents(setRef, { "ark-open": onOpen, "ark-close": onClose });

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkPopoverElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: attach,
      class: className,
      for: htmlFor,
      open: open ? "" : undefined
    };

    return createElement("ark-popover", attrs, textChild(children));
  }
);
