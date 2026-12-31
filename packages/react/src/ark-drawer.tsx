import type { ArkDrawerCloseReason, ArkDrawerStyleOptions } from "@tooark/core";
import { ArkDrawer as ArkDrawerElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useOwnEvents } from "./use-own-events.js";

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
      /** Aberta em overlay, o resto da página fica `inert`, também para o leitor de tela. Padrão: false. */
      inertOutside?: boolean;
      "aria-label"?: string;
      className?: string;
      onOpen?: (event: CustomEvent) => void;
      /** O fechamento começou; detail.reason diz por que (escape, backdrop, close-button, api). */
      onClose?: (event: CustomEvent<{ reason: ArkDrawerCloseReason }>) => void;
      /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
      onAfterClose?: (event: CustomEvent<{ reason: ArkDrawerCloseReason }>) => void;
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
      inertOutside,
      localeJson,
      headingLevel,
      onOpen,
      onClose,
      onAfterClose,
      ...rest
    } = props;
    const [, setRef] = useForwardedRef<ArkDrawerElement>(forwardedRef);
    const attach = useOwnEvents(setRef, {
      "ark-open": onOpen,
      "ark-close": onClose,
      "ark-after-close": onAfterClose
    });

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkDrawerElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: attach,
      class: className,
      open: open ? "" : undefined,
      // Número vira string aqui; o componente acrescenta px a números sem unidade.
      size: size === undefined ? undefined : String(size),
      "no-close-button": noCloseButton ? "" : undefined,
      persistent: persistent ? "" : undefined,
      "no-scroll-lock": noScrollLock ? "" : undefined,
      "inert-outside": inertOutside ? "" : undefined,
      "locale-json": localeJson,
      "heading-level": headingLevel
    };

    return useArkHost("ark-drawer", attrs, children);
  }
);
