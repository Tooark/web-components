import type { ArkButtonNavigateDetail, ArkCardStyleOptions } from "@tooark/core";
import { ArkCard as ArkCardElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect.js";

export type ArkCardProps = PropsWithChildren<
  ArkDomProps<
    ArkCardStyleOptions & {
      /** Título (h2) na linha de cima; com ele o filho slot="header" vira a linha seguinte do cabeçalho. */
      heading?: string;
      className?: string;
      /** Clique simples no link do card (com `href`), cancelável: `preventDefault()` e roteie pelo app. */
      onNavigate?: (event: CustomEvent<ArkButtonNavigateDetail>) => void;
    }
  >
>;

export const ArkCard = forwardRef<ArkCardElement, ArkCardProps>(
  function ArkCard(props, forwardedRef): React.JSX.Element {
    const { children, className, headingLevel, wrapActions, onNavigate, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkCardElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCardElement);
    }, []);

    useIsomorphicLayoutEffect(() => {
      const el = ref.current;
      if (!el || !onNavigate) return;
      // Só o do próprio card: o ark-navigate borbulha e vem também de um ark-button ou ark-nav-item dentro dele.
      const handleNavigate = (event: Event): void => {
        if (event.target === event.currentTarget) onNavigate(event as CustomEvent<ArkButtonNavigateDetail>);
      };
      el.addEventListener("ark-navigate", handleNavigate);
      return () => el.removeEventListener("ark-navigate", handleNavigate);
    }, [ref, onNavigate]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      "heading-level": headingLevel,
      "wrap-actions": wrapActions ? "" : undefined
    };

    return createElement("ark-card", attrs, textChild(children));
  }
);
