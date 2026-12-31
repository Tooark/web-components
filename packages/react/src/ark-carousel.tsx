import type { ArkCarouselSnap, ArkCarouselStyleOptions } from "@tooark/core";
import { ArkCarousel as ArkCarouselElement } from "@tooark/web-components";
import React, { forwardRef, type PropsWithChildren, useCallback, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkCarouselProps = PropsWithChildren<
  ArkDomProps<
    ArkCarouselStyleOptions & {
      snap?: ArkCarouselSnap;
      onSlideChange?: (detail: { index: number }) => void;
      className?: string;
    }
  >
>;

export const ArkCarousel = forwardRef<ArkCarouselElement, ArkCarouselProps>(
  function ArkCarousel(props, forwardedRef): React.JSX.Element {
    const {
      children,
      theme,
      intent,
      accentColor,
      slidesPerView,
      minSlideWidth,
      gap,
      startIndex,
      loop,
      autoplay,
      autoplayDelay,
      showDots,
      showArrows,
      dragFree,
      snap,
      onSlideChange,
      className,
      testid,
      ...rest
    } = props;

    const [ref, setRef] = useForwardedRef<ArkCarouselElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkCarouselElement);
    }, []);

    const handleSlideChange = useCallback(
      // Só o ark-slide-change deste carrossel: o evento borbulha, e o de outro dentro de um slide chegava aqui.
      (event: Event) => {
        if (onSlideChange && event.target === event.currentTarget) {
          onSlideChange((event as CustomEvent).detail);
        }
      },
      [onSlideChange]
    );

    useEffect(() => {
      const el = ref.current;
      if (!el) return;

      el.addEventListener("ark-slide-change", handleSlideChange);
      return () => el.removeEventListener("ark-slide-change", handleSlideChange);
    }, [ref, handleSlideChange]);

    // O rest leva ao elemento o que o wrapper não mapeia (id, style, data-*, aria-*).
    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      theme,
      intent,
      "accent-color": accentColor,
      "slides-per-view": slidesPerView,
      "min-slide-width": minSlideWidth,
      gap,
      "start-index": startIndex,
      "autoplay-delay": autoplayDelay,
      snap,
      testid,
      class: className,
      loop: loop ? true : undefined,
      autoplay: autoplay ? true : undefined,
      "drag-free": dragFree ? true : undefined,
      "show-dots": showDots === undefined ? undefined : showDots ? true : "false",
      "show-arrows": showArrows === undefined ? undefined : showArrows ? true : "false"
    };

    return useArkHost("ark-carousel", { ...attrs, ref: setRef }, children);
  }
);
