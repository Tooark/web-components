import type { ArkCodeBlockStyleOptions } from "@tooark/core";
import { ArkCodeBlock as ArkCodeBlockElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkCodeBlockProps = ArkDomProps<ArkCodeBlockStyleOptions & { className?: string }>;

export const ArkCodeBlock = forwardRef<ArkCodeBlockElement, ArkCodeBlockProps>(
  function ArkCodeBlock(props, forwardedRef): React.JSX.Element {
    const {
      className,
      lineNumbers,
      highlightLines,
      addedLines,
      removedLines,
      wrap,
      maxHeight,
      copy,
      localeJson,
      highlight,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkCodeBlockElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCodeBlockElement);
    }, []);

    // Função, então propriedade, gravada só quando a referência muda (cada gravação redesenha): estável com
    // `useMemo`/`useCallback`, ou criada fora do componente.
    useEffect(() => {
      const el = ref.current;
      const next = highlight ?? null;
      if (el && el.highlight !== next) el.highlight = next;
    }, [ref, highlight]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      "line-numbers": lineNumbers ? "" : undefined,
      "highlight-lines": highlightLines,
      "added-lines": addedLines,
      "removed-lines": removedLines,
      wrap: wrap ? "" : undefined,
      "max-height": maxHeight,
      copy: copy ? "" : undefined,
      "locale-json": localeJson
    };

    return useArkHost("ark-code-block", attrs);
  }
);
