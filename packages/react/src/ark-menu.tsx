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
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useOwnEvents } from "./use-own-events.js";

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
      /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
      onAfterClose?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkMenu = forwardRef<ArkMenuElement, ArkMenuProps>(
  function ArkMenu(props, forwardedRef): React.JSX.Element {
    const { children, className, htmlFor, open, onSelect, onOpen, onClose, ...rest } = props;
    const [, setRef] = useForwardedRef<ArkMenuElement>(forwardedRef);
    const { onAfterClose, ...domProps } = rest;
    const attach = useOwnEvents(setRef, {
      "ark-select": onSelect,
      "ark-open": onOpen,
      "ark-close": onClose,
      "ark-after-close": onAfterClose
    });

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkMenuElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(domProps),
      ref: attach,
      class: className,
      for: htmlFor,
      open: open ? "" : undefined
    };

    return useArkHost("ark-menu", attrs, children);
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

    return useArkHost("ark-menu-item", attrs, children);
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

    return useArkHost("ark-menu-group", attrs, children);
  }
);
