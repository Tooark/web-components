import type {
  ArkMenuAlign,
  ArkMenuDirection,
  ArkMenuGroupStyleOptions,
  ArkMenuItemStyleOptions,
  ArkMenuStyleOptions
} from "@tooark/core";
import {
  ArkMenu as ArkMenuElement,
  ArkMenuGroup as ArkMenuGroupElement,
  ArkMenuItem as ArkMenuItemElement
} from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkMenuProps = PropsWithChildren<
  ArkDomProps<
    ArkMenuStyleOptions & {
      /** id do gatilho (vira o atributo for): o menu escreve aria-* nele e escuta clique e setas. */
      htmlFor?: string;
      /** Aberto; refletido do estado do popover. */
      open?: boolean;
      /** Alinhamento em relação ao gatilho. Padrão: "start". */
      align?: ArkMenuAlign;
      /** Lado do gatilho; vira quando não cabe. Padrão: "down". */
      direction?: ArkMenuDirection;
      "aria-label"?: string;
      className?: string;
      /** Um item foi escolhido; o menu fecha em seguida. */
      onSelect?: (event: CustomEvent<{ value: string }>) => void;
      onOpen?: (event: CustomEvent) => void;
      onClose?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkMenu = forwardRef<ArkMenuElement, ArkMenuProps>(
  function ArkMenu(props, forwardedRef): React.JSX.Element {
    const { children, className, htmlFor, open, onSelect, onOpen, onClose, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkMenuElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkMenuElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;

      const handleSelect = (event: Event): void => onSelect?.(event as CustomEvent<{ value: string }>);
      // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
      // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
      const handleOpen = (event: Event): void => {
        if (event.target === event.currentTarget) onOpen?.(event as CustomEvent);
      };
      const handleClose = (event: Event): void => {
        if (event.target === event.currentTarget) onClose?.(event as CustomEvent);
      };
      el.addEventListener("ark-select", handleSelect);
      el.addEventListener("ark-open", handleOpen);
      el.addEventListener("ark-close", handleClose);
      return () => {
        el.removeEventListener("ark-select", handleSelect);
        el.removeEventListener("ark-open", handleOpen);
        el.removeEventListener("ark-close", handleClose);
      };
    }, [onSelect, onOpen, onClose]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      for: htmlFor,
      open: open ? "" : undefined
    };

    return createElement("ark-menu", attrs, textChild(children));
  }
);

export type ArkMenuItemProps = PropsWithChildren<
  ArkDomProps<
    ArkMenuItemStyleOptions & {
      value?: string;
      disabled?: boolean;
      /** Item checkbox: true marcado, false desmarcado; omitido é um item comum. */
      checked?: boolean;
      /** Linha separadora (role separator). */
      divider?: boolean;
      /** Conteúdo não interativo (nome e e-mail), sem role de item. */
      static?: boolean;
      className?: string;
    }
  >
>;

export const ArkMenuItem = forwardRef<ArkMenuItemElement, ArkMenuItemProps>(
  function ArkMenuItem(props, forwardedRef): React.JSX.Element {
    const { children, className, disabled, checked, divider, static: isStatic, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkMenuItemElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      disabled: disabled ? "" : undefined,
      checked: checked === undefined ? undefined : checked ? "" : "false",
      divider: divider ? "" : undefined,
      static: isStatic ? "" : undefined
    };

    return createElement("ark-menu-item", attrs, textChild(children));
  }
);

export type ArkMenuGroupProps = PropsWithChildren<
  ArkDomProps<
    ArkMenuGroupStyleOptions & {
      /** Rótulo visível do grupo, que também o nomeia (aria-labelledby). */
      label?: string;
      className?: string;
    }
  >
>;

export const ArkMenuGroup = forwardRef<ArkMenuGroupElement, ArkMenuGroupProps>(
  function ArkMenuGroup(props, forwardedRef): React.JSX.Element {
    const { children, className, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkMenuGroupElement);
    }, []);

    const attrs: Record<string, unknown> = { ...domAttrs(rest), ref: forwardedRef, class: className };

    return createElement("ark-menu-group", attrs, textChild(children));
  }
);
