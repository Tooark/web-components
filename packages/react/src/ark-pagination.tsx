import type { ArkPageChangeDetail, ArkPaginationStyleOptions } from "@tooark/core";
import { ArkPagination as ArkPaginationElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkPaginationProps = ArkDomProps<
  ArkPaginationStyleOptions & {
    /** Página atual, a partir de 1; um clique a reescreve no elemento e emite onPageChange. */
    page?: number;
    /** Itens por página. Padrão: 10. */
    pageSize?: number;
    /** Total de itens. */
    total?: number;
    /**
     * Há página seguinte, para uma lista sem `total` (uma API por cursor): `true` ou `false` deixam só anterior e
     * próxima. Sem a prop, as páginas são contadas por `total`.
     */
    hasNext?: boolean | null;
    /** Opções do seletor de itens por página; sem elas o seletor não aparece. */
    pageSizes?: number[];
    /** Páginas vizinhas da atual, de cada lado, até 5. Padrão: 1. */
    siblings?: number;
    disabled?: boolean;
    className?: string;
    /** Página ou itens por página mudaram: detail é { page, pageSize, pageCount }. */
    onPageChange?: (event: CustomEvent<ArkPageChangeDetail>) => void;
  }
>;

export const ArkPagination = forwardRef<ArkPaginationElement, ArkPaginationProps>(
  function ArkPagination(props, forwardedRef): React.JSX.Element {
    const {
      className,
      page,
      pageSize,
      total,
      hasNext,
      pageSizes,
      siblings,
      disabled,
      localeJson,
      onPageChange,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkPaginationElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkPaginationElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el || !onPageChange) return;

      const handler = (event: Event) => onPageChange(event as CustomEvent<ArkPageChangeDetail>);
      el.addEventListener("ark-page-change", handler);
      return () => el.removeEventListener("ark-page-change", handler);
    }, [ref, onPageChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      page: page !== undefined ? String(page) : undefined,
      "page-size": pageSize !== undefined ? String(pageSize) : undefined,
      total: total !== undefined ? String(total) : undefined,
      "has-next": hasNext == null ? undefined : hasNext ? "" : "false",
      "page-sizes": pageSizes && pageSizes.length > 0 ? pageSizes.join(",") : undefined,
      siblings: siblings !== undefined ? String(siblings) : undefined,
      disabled: disabled ? "" : undefined,
      "locale-json": localeJson
    };

    return useArkHost("ark-pagination", attrs);
  }
);
