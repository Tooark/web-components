import type { ArkAccordionItemStyleOptions, ArkAccordionStyleOptions, ArkAccordionToggleDetail } from "@tooark/core";
import {
  ArkAccordion as ArkAccordionElement,
  ArkAccordionItem as ArkAccordionItemElement
} from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkAccordionProps = PropsWithChildren<
  ArkDomProps<
    ArkAccordionStyleOptions & {
      className?: string;
      /** `ark-toggle` de uma seção deste accordion (as de um accordion aninhado ficam com ele). */
      onToggle?: (event: CustomEvent<ArkAccordionToggleDetail>) => void;
    }
  >
>;

export const ArkAccordion = forwardRef<ArkAccordionElement, ArkAccordionProps>(
  function ArkAccordion(props, forwardedRef): React.JSX.Element {
    const { children, className, multiple, animated, headingLevel, onToggle, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkAccordionElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkAccordionElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      // Só as seções deste accordion: o ark-toggle borbulha, vem também de um accordion aninhado e de outros
      // componentes (ark-nav-group, ark-tree).
      const handleToggle = (event: Event): void => {
        const item = event.target as Element;
        if (item.localName === "ark-accordion-item" && item.closest("ark-accordion") === event.currentTarget) {
          onToggle?.(event as CustomEvent<ArkAccordionToggleDetail>);
        }
      };
      el.addEventListener("ark-toggle", handleToggle);
      return () => el.removeEventListener("ark-toggle", handleToggle);
    }, [ref, onToggle]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      multiple: multiple ? "" : undefined,
      animated: animated ? "" : undefined,
      "heading-level": headingLevel
    };

    return createElement("ark-accordion", attrs, textChild(children));
  }
);

export type ArkAccordionItemProps = PropsWithChildren<
  ArkDomProps<
    ArkAccordionItemStyleOptions & {
      className?: string;
      /** A pessoa abriu ou fechou esta seção (ou ela fechou porque outra abriu, numa por vez). */
      onToggle?: (event: CustomEvent<ArkAccordionToggleDetail>) => void;
    }
  >
>;

export const ArkAccordionItem = forwardRef<ArkAccordionItemElement, ArkAccordionItemProps>(
  function ArkAccordionItem(props, forwardedRef): React.JSX.Element {
    const { children, className, open, animated, disabled, headingLevel, onToggle, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkAccordionItemElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkAccordionItemElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      // Só o desta seção: o de uma seção de um accordion no painel também borbulha até aqui.
      const handleToggle = (event: Event): void => {
        if (event.target === event.currentTarget) onToggle?.(event as CustomEvent<ArkAccordionToggleDetail>);
      };
      el.addEventListener("ark-toggle", handleToggle);
      return () => el.removeEventListener("ark-toggle", handleToggle);
    }, [ref, onToggle]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      open: open ? "" : undefined,
      // Só quando o app pede: dentro de um accordion animado, é ele quem grava o atributo na seção.
      ...(animated ? { animated: "" } : {}),
      disabled: disabled ? "" : undefined,
      "heading-level": headingLevel
    };

    return createElement("ark-accordion-item", attrs, textChild(children));
  }
);
