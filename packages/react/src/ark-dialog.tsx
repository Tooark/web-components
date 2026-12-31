import type { ArkDialogCloseReason, ArkDialogStyleOptions } from "@tooark/core";
import { ArkDialog as ArkDialogElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useOwnEvents } from "./use-own-events.js";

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
      /** Com o diálogo aberto, o resto da página fica `inert`, também para o leitor de tela. Padrão: false. */
      inertOutside?: boolean;
      "aria-label"?: string;
      className?: string;
      onOpen?: (event: CustomEvent) => void;
      /** O fechamento começou; detail.reason diz por que (escape, backdrop, close-button, api). */
      onClose?: (event: CustomEvent<{ reason: ArkDialogCloseReason }>) => void;
      /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
      onAfterClose?: (event: CustomEvent<{ reason: ArkDialogCloseReason }>) => void;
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
      inertOutside,
      localeJson,
      headingLevel,
      onOpen,
      onClose,
      onAfterClose,
      ...rest
    } = props;
    const [, setRef] = useForwardedRef<ArkDialogElement>(forwardedRef);
    const attach = useOwnEvents(setRef, {
      "ark-open": onOpen,
      "ark-close": onClose,
      "ark-after-close": onAfterClose
    });

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkDialogElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: attach,
      class: className,
      open: open ? "" : undefined,
      // Número vira string aqui; o componente acrescenta px a números sem unidade.
      width: width === undefined ? undefined : String(width),
      height: height === undefined ? undefined : String(height),
      "no-close-button": noCloseButton ? "" : undefined,
      persistent: persistent ? "" : undefined,
      "no-scroll-lock": noScrollLock ? "" : undefined,
      "inert-outside": inertOutside ? "" : undefined,
      "locale-json": localeJson,
      "heading-level": headingLevel
    };

    return useArkHost("ark-dialog", attrs, children);
  }
);
