import type { ArkSkeletonStyleOptions } from "@tooark/core";
import { ArkSkeleton as ArkSkeletonElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";

export type ArkSkeletonProps = PropsWithChildren<
  ArkDomProps<
    ArkSkeletonStyleOptions & {
      /** Número de barras; acima de 1 troca o bloco por barras em coluna. Padrão: 1. */
      rows?: number;
      /** Liga o brilho que varre (opt-in; para sob movimento reduzido). */
      animated?: boolean;
      className?: string;
      style?: React.CSSProperties;
    }
  >
>;

export const ArkSkeleton = forwardRef<ArkSkeletonElement, ArkSkeletonProps>(
  function ArkSkeleton(props, forwardedRef): React.JSX.Element {
    const { children, className, rows, animated, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkSkeletonElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      rows: rows === undefined ? undefined : String(rows),
      animated: animated ? "" : undefined
    };

    return useArkHost("ark-skeleton", attrs, children);
  }
);
