import type { ArkDrawerCloseReason, ArkDrawerStyleOptions } from "@tooark/core";
import { ArkDrawer as ArkDrawerElement } from "@tooark/web-components";
import type React from "react";
import { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkDrawerProps = PropsWithChildren<
  ArkDomProps<
    ArkDrawerStyleOptions & {
      /** Aberta; a saída anima antes de esconder. */
      open?: boolean;
      /** Título (h2) e nome acessível. Sem ele, passe aria-label. */
      label?: string;
      /** Esconde o botão de fechar do cabeçalho. */
      noCloseButton?: boolean;
      /** Esc e clique no scrim não fecham (só no overlay). */
      persistent?: boolean;
      /** A página continua rolando com a gaveta aberta em overlay. */
      noScrollLock?: boolean;
      "aria-label"?: string;
      className?: string;
      onOpen?: (event: CustomEvent) => void;
      /** O fechamento começou; detail.reason diz por que (escape, backdrop, close-button, api). */
      onClose?: (event: CustomEvent<{ reason: ArkDrawerCloseReason }>) => void;
    }
  >
>;

export const ArkDrawer = forwardRef<ArkDrawerElement, ArkDrawerProps>(
  function ArkDrawer(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      open,
      size,
      noCloseButton,
      persistent,
      noScrollLock,
      localeJson,
      headingLevel,
      onOpen,
      onClose,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkDrawerElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkDrawerElement);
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
        if (event.target === event.currentTarget) onClose?.(event as CustomEvent<{ reason: ArkDrawerCloseReason }>);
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
      size: size === undefined ? undefined : String(size),
      "no-close-button": noCloseButton ? "" : undefined,
      persistent: persistent ? "" : undefined,
      "no-scroll-lock": noScrollLock ? "" : undefined,
      "locale-json": localeJson,
      "heading-level": headingLevel
    };

    return createElement("ark-drawer", attrs, textChild(children));
  }
);
