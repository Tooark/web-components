import type { ArkDialogCloseReason, ArkDialogStyleOptions } from "@tooark/core";
import { ArkDialog as ArkDialogElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkDialogProps = PropsWithChildren<
  ArkDomProps<
    ArkDialogStyleOptions & {
      /** Aberto; a saída anima antes de sair do top layer. */
      open?: boolean;
      /** Título (h2) e nome acessível. Sem ele, passe aria-label. */
      label?: string;
      /** Esconde o botão de fechar do cabeçalho. */
      noCloseButton?: boolean;
      /** Esc e clique no scrim não fecham. */
      persistent?: boolean;
      /** A página continua rolando com o diálogo aberto. */
      noScrollLock?: boolean;
      "aria-label"?: string;
      className?: string;
      onOpen?: (event: CustomEvent) => void;
      /** O fechamento começou; detail.reason diz por que (escape, backdrop, close-button, api). */
      onClose?: (event: CustomEvent<{ reason: ArkDialogCloseReason }>) => void;
    }
  >
>;

export const ArkDialog = forwardRef<ArkDialogElement, ArkDialogProps>(
  function ArkDialog(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      open,
      width,
      height,
      noCloseButton,
      persistent,
      noScrollLock,
      localeJson,
      headingLevel,
      onOpen,
      onClose,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkDialogElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkDialogElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;

      // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
      // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
      const handleOpen = (event: Event): void => {
        if (event.target === event.currentTarget) onOpen?.(event as CustomEvent);
      };
      const handleClose = (event: Event): void => {
        if (event.target === event.currentTarget) onClose?.(event as CustomEvent<{ reason: ArkDialogCloseReason }>);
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
      open: open ? "" : undefined,
      // Número vira string aqui; o componente acrescenta px a números sem unidade.
      width: width === undefined ? undefined : String(width),
      height: height === undefined ? undefined : String(height),
      "no-close-button": noCloseButton ? "" : undefined,
      persistent: persistent ? "" : undefined,
      "no-scroll-lock": noScrollLock ? "" : undefined,
      "locale-json": localeJson,
      "heading-level": headingLevel
    };

    return createElement("ark-dialog", attrs, textChild(children));
  }
);
