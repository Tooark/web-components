import type { ArkCarouselSnap, ArkIntent, ArkTheme } from "@tooark/core";
import { ArkCarousel as ArkCarouselElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkCarousel = defineComponent({
  name: "ArkCarousel",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    accentColor: { type: String, default: undefined },
    slidesPerView: { type: Number, default: 1 },
    /** Largura mínima de um slide, em px: quando `slidesPerView` não cabem, aparecem menos por vez. */
    minSlideWidth: { type: Number, default: undefined },
    gap: { type: Number, default: 12 },
    startIndex: { type: Number, default: 0 },
    loop: { type: Boolean, default: false },
    autoplay: { type: Boolean, default: false },
    autoplayDelay: { type: Number, default: 4200 },
    showDots: { type: Boolean, default: true },
    showArrows: { type: Boolean, default: true },
    dragFree: { type: Boolean, default: false },
    snap: { type: String as PropType<ArkCarouselSnap>, default: "mandatory" }
  },
  emits: ["ark-slide-change"],
  setup(props, { attrs, emit, slots }) {
    ensureTooarkElementsRegistered(ArkCarouselElement);
    const elRef = ref<HTMLElement | null>(null);

    // Só o ark-slide-change deste carrossel: o evento borbulha, e o de outro dentro de um slide chegava aqui.
    const handler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-slide-change", (event as CustomEvent).detail);
    };

    onMounted(() => elRef.value?.addEventListener("ark-slide-change", handler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-slide-change", handler));

    return () =>
      h(
        "ark-carousel",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          theme: props.theme,
          intent: props.intent,
          "accent-color": props.accentColor,
          "slides-per-view": props.slidesPerView,
          "min-slide-width": props.minSlideWidth,
          gap: props.gap,
          "start-index": props.startIndex,
          loop: props.loop ? "" : undefined,
          autoplay: props.autoplay ? "" : undefined,
          "autoplay-delay": props.autoplayDelay,
          "show-dots": props.showDots ? undefined : "false",
          "show-arrows": props.showArrows ? undefined : "false",
          "drag-free": props.dragFree ? "" : undefined,
          snap: props.snap
        },
        slots.default?.()
      );
  }
});
