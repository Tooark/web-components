import type {
  ArkBreadcrumbItemStyleOptions,
  ArkBreadcrumbNavigateDetail,
  ArkBreadcrumbStyleOptions
} from "@tooark/core";
import {
  ArkBreadcrumb as ArkBreadcrumbElement,
  ArkBreadcrumbItem as ArkBreadcrumbItemElement
} from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkBreadcrumbProps = PropsWithChildren<
  ArkDomProps<
    ArkBreadcrumbStyleOptions & {
      /** Nome do landmark (vira `aria-label`). Padrão: a string do idioma. */
      label?: string;
      className?: string;
      /** Clique simples num link deste breadcrumb, cancelável: `preventDefault()` e roteie pelo app. */
      onNavigate?: (event: CustomEvent<ArkBreadcrumbNavigateDetail>) => void;
    }
  >
>;

export const ArkBreadcrumb = forwardRef<ArkBreadcrumbElement, ArkBreadcrumbProps>(
  function ArkBreadcrumb(props, forwardedRef): React.JSX.Element {
    const { children, className, localeJson, onNavigate, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkBreadcrumbElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkBreadcrumbElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el) return;
      // Só os itens deste breadcrumb: o ark-navigate borbulha e vem também de ark-button e ark-nav-item.
      const handleNavigate = (event: Event): void => {
        const item = event.target as Element;
        if (item.localName === "ark-breadcrumb-item" && item.closest("ark-breadcrumb") === event.currentTarget) {
          onNavigate?.(event as CustomEvent<ArkBreadcrumbNavigateDetail>);
        }
      };
      el.addEventListener("ark-navigate", handleNavigate);
      return () => el.removeEventListener("ark-navigate", handleNavigate);
    }, [ref, onNavigate]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      "locale-json": localeJson
    };

    return createElement("ark-breadcrumb", attrs, textChild(children));
  }
);

export type ArkBreadcrumbItemProps = PropsWithChildren<
  ArkDomProps<
    ArkBreadcrumbItemStyleOptions & {
      /** Destino do link; sem ele o item é só texto. */
      href?: string;
      target?: string;
      /** Página atual (sem link, `aria-current="page"`). Padrão: a última do breadcrumb. */
      current?: boolean;
      className?: string;
    }
  >
>;

export const ArkBreadcrumbItem = forwardRef<ArkBreadcrumbItemElement, ArkBreadcrumbItemProps>(
  function ArkBreadcrumbItem(props, forwardedRef): React.JSX.Element {
    const { children, className, current, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkBreadcrumbItemElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      current: current ? "" : undefined
    };

    return createElement("ark-breadcrumb-item", attrs, textChild(children));
  }
);
