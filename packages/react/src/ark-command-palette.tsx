import type { ArkCommandItemStyleOptions, ArkCommandPaletteStyleOptions } from "@tooark/core";
import {
  ArkCommandItem as ArkCommandItemElement,
  ArkCommandPalette as ArkCommandPaletteElement
} from "@tooark/web-components";
import type React from "react";
import { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useOwnEvents } from "./use-own-events.js";

export type ArkCommandPaletteProps = PropsWithChildren<
  ArkDomProps<
    ArkCommandPaletteStyleOptions & {
      /** Aberta; a saída anima antes de sair do top layer. */
      open?: boolean;
      /** Placeholder e nome do campo de busca. Padrão: a string `search` do idioma. */
      placeholder?: string;
      /** Atalho global: "/", "mod+k" (Ctrl ou Cmd), "ctrl+shift+p"... */
      hotkey?: string;
      /** Filtra localmente pelo label dos itens. */
      filter?: boolean;
      /** Debounce de ark-query em ms. Padrão: 150. */
      queryDelay?: number;
      /** Nome acessível do diálogo: vira o `aria-label` e vence o que o app pôs nele. */
      label?: string;
      /** Mensagem sem opções enquanto o campo está vazio (no lugar de `noResults`). */
      hint?: string;
      /** Busca assíncrona em andamento: sem opções a mensagem vira `searching`, e o listbox fica aria-busy. */
      busy?: boolean;
      /** A página continua rolando com a paleta aberta. */
      noScrollLock?: boolean;
      /** Com a paleta aberta, o resto da página fica `inert`, também para o leitor de tela. Padrão: false. */
      inertOutside?: boolean;
      "aria-label"?: string;
      className?: string;
      onSelect?: (event: CustomEvent<{ value: string }>) => void;
      onQuery?: (event: CustomEvent<{ query: string }>) => void;
      onOpen?: (event: CustomEvent) => void;
      onClose?: (event: CustomEvent) => void;
      /** A animação de saída acabou: aqui o conteúdo pode sair sem que ninguém o veja sumir. */
      onAfterClose?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkCommandPalette = forwardRef<ArkCommandPaletteElement, ArkCommandPaletteProps>(
  function ArkCommandPalette(props, forwardedRef): React.JSX.Element {
    const {
      children,
      className,
      open,
      filter,
      busy,
      queryDelay,
      noScrollLock,
      inertOutside,
      localeJson,
      onSelect,
      onQuery,
      onOpen,
      onClose,
      onAfterClose,
      ...rest
    } = props;
    const [, setRef] = useForwardedRef<ArkCommandPaletteElement>(forwardedRef);
    const attach = useOwnEvents(setRef, {
      "ark-select": onSelect,
      "ark-query": onQuery,
      "ark-open": onOpen,
      "ark-close": onClose,
      "ark-after-close": onAfterClose
    });

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCommandPaletteElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: attach,
      class: className,
      open: open ? "" : undefined,
      filter: filter ? "" : undefined,
      busy: busy ? "" : undefined,
      "no-scroll-lock": noScrollLock ? "" : undefined,
      "inert-outside": inertOutside ? "" : undefined,
      "query-delay": queryDelay === undefined ? undefined : String(queryDelay),
      "locale-json": localeJson
    };

    return useArkHost("ark-command-palette", attrs, children);
  }
);

export type ArkCommandItemProps = PropsWithChildren<
  ArkDomProps<
    ArkCommandItemStyleOptions & {
      value: string;
      /** Seção em que a paleta lista o item. */
      group?: string;
      /** Texto do filtro e nome da opção. Padrão: o texto dos filhos sem slot. */
      label?: string;
      disabled?: boolean;
      className?: string;
    }
  >
>;

export const ArkCommandItem = forwardRef<ArkCommandItemElement, ArkCommandItemProps>(
  function ArkCommandItem(props, forwardedRef): React.JSX.Element {
    const { children, className, disabled, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCommandItemElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      disabled: disabled ? "" : undefined
    };

    return useArkHost("ark-command-item", attrs, children);
  }
);
