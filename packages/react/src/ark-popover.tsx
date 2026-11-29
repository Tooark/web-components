import type { ArkPopoverStyleOptions } from "@tooark/core";
import { ArkPopover as ArkPopoverElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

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
    const [ref, setRef] = useForwardedRef<ArkPopoverElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkPopoverElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      // ark-open e ark-close borbulham: só os deste elemento chegam ao app (um ark-menu dentro do painel tem os seus).
      const handleOpen = (event: Event): void => {
        if (event.target === event.currentTarget) onOpen?.(event as CustomEvent);
      };
      const handleClose = (event: Event): void => {
        if (event.target === event.currentTarget) onClose?.(event as CustomEvent);
      };
      el.addEventListener("ark-open", handleOpen);
      el.addEventListener("ark-close", handleClose);
      return () => {
        el.removeEventListener("ark-open", handleOpen);
        el.removeEventListener("ark-close", handleClose);
      };
    }, [onOpen, onClose]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      for: htmlFor,
      open: open ? "" : undefined
    };

    return createElement("ark-popover", attrs, textChild(children));
  }
);
