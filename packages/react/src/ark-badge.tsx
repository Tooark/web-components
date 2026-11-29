import type { ArkBadgeStyleOptions } from "@tooark/core";
import { ArkBadge as ArkBadgeElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkBadgeProps = PropsWithChildren<
  ArkDomProps<
    ArkBadgeStyleOptions & {
      className?: string;
      /** Clique no botão de remover (com `removable`): tire o badge do estado do app. */
      onRemove?: (event: CustomEvent) => void;
    }
  >
>;

export const ArkBadge = forwardRef<ArkBadgeElement, ArkBadgeProps>(
  function ArkBadge(props, forwardedRef): React.JSX.Element {
    const { children, className, removable, localeJson, onRemove, ...rest } = props;
    const [ref, setRef] = useForwardedRef<ArkBadgeElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkBadgeElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onRemove) return;
      const handleRemove = (event: Event): void => {
        if (event.target === event.currentTarget) onRemove(event as CustomEvent);
      };
      el.addEventListener("ark-remove", handleRemove);
      return () => el.removeEventListener("ark-remove", handleRemove);
    }, [ref, onRemove]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      removable: removable ? "" : undefined,
      "locale-json": localeJson
    };

    return createElement("ark-badge", attrs, textChild(children));
  }
);
