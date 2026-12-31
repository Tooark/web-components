import type { ArkTabPanelStyleOptions, ArkTabStyleOptions, ArkTabsStyleOptions } from "@tooark/core";
import {
  ArkTab as ArkTabElement,
  ArkTabPanel as ArkTabPanelElement,
  ArkTabs as ArkTabsElement
} from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkTabsProps = PropsWithChildren<
  ArkDomProps<
    ArkTabsStyleOptions & {
      /** Value da aba ativa; sem ele a primeira habilitada assume. */
      value?: string;
      /** Nome da faixa: vira o `aria-label` e vence o que o app pôs nele. */
      label?: string;
      className?: string;
      onChange?: (event: CustomEvent<{ value: string }>) => void;
      /** Uma aba fechável pediu para fechar; remover a aba é do app. */
      onClose?: (event: CustomEvent<{ value: string }>) => void;
    }
  >
>;

export const ArkTabs = forwardRef<ArkTabsElement, ArkTabsProps>(
  function ArkTabs(props, forwardedRef): React.JSX.Element {
    const { children, className, localeJson, onChange, onClose, separateActions, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkTabsElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTabsElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;

      // `change` borbulha: o de um campo em slot="actions" chegava como se fosse das abas.
      const handleChange = (event: Event): void => {
        if (event.target === event.currentTarget) onChange?.(event as CustomEvent<{ value: string }>);
      };
      // Só o ark-close de uma aba deste host: o evento borbulha e tem o mesmo nome no dialog, no drawer e no menu.
      const handleClose = (event: Event): void => {
        const tab = event.target instanceof Element && event.target.localName === "ark-tab" ? event.target : null;
        if (tab?.closest("ark-tabs") === event.currentTarget) onClose?.(event as CustomEvent<{ value: string }>);
      };
      el.addEventListener("change", handleChange);
      el.addEventListener("ark-close", handleClose);
      return () => {
        el.removeEventListener("change", handleChange);
        el.removeEventListener("ark-close", handleClose);
      };
    }, [ref, onChange, onClose]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      "separate-actions": separateActions ? "" : undefined,
      "locale-json": localeJson
    };

    return useArkHost("ark-tabs", attrs, children);
  }
);

export type ArkTabProps = PropsWithChildren<
  ArkDomProps<
    ArkTabStyleOptions & {
      value: string;
      disabled?: boolean;
      /** id do painel que a aba controla (aria-controls). */
      controls?: string;
      /** Botão de fechar, clique do meio e Delete (só na variante editor). */
      closable?: boolean;
      /** Ponto de alterações não salvas. */
      dirty?: boolean;
      className?: string;
    }
  >
>;

export const ArkTab = forwardRef<ArkTabElement, ArkTabProps>(function ArkTab(props, forwardedRef): React.JSX.Element {
  const { children, className, disabled, closable, dirty, ...rest } = props;

  useEffect(() => {
    ensureTooarkElementsRegistered(ArkTabElement);
  }, []);

  const attrs: Record<string, unknown> = {
    ...domAttrs(rest),
    ref: forwardedRef,
    class: className,
    disabled: disabled ? "" : undefined,
    closable: closable ? "" : undefined,
    dirty: dirty ? "" : undefined
  };

  return useArkHost("ark-tab", attrs, children);
});

export type ArkTabPanelProps = PropsWithChildren<
  ArkDomProps<
    ArkTabPanelStyleOptions & {
      /** Valor da aba deste painel. */
      value: string;
      /** id do ark-tabs (vira o atributo for), quando o painel não fica depois da faixa no mesmo contêiner. */
      htmlFor?: string;
      className?: string;
    }
  >
>;

export const ArkTabPanel = forwardRef<ArkTabPanelElement, ArkTabPanelProps>(
  function ArkTabPanel(props, forwardedRef): React.JSX.Element {
    const { children, className, htmlFor, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTabPanelElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      for: htmlFor
    };

    return useArkHost("ark-tab-panel", attrs, children);
  }
);
