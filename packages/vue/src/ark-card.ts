import type { ArkButtonNavigateDetail, ArkCardPadding, ArkHeadingLevel, ArkRounded, ArkTheme } from "@tooark/core";
import { ArkCard as ArkCardElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkCard = defineComponent({
  name: "ArkCard",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    heading: { type: String, default: undefined },
    padding: { type: String as PropType<ArkCardPadding>, default: undefined },
    rounded: { type: String as PropType<ArkRounded>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    /** Nível do título próprio (h1 a h6). Padrão: 2. */
    headingLevel: { type: Number as PropType<ArkHeadingLevel>, default: undefined },
    /** Ações que não cabem quebram em mais linhas, sem esmagar o título. */
    wrapActions: { type: Boolean, default: false },
    /** Endereço de um link próprio esticado sobre o card inteiro; emite `ark-navigate`. */
    href: { type: String, default: undefined },
    /** `target` do link. */
    target: { type: String, default: undefined }
  },
  emits: ["ark-navigate"],
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkCardElement);
    const elRef = ref<HTMLElement | null>(null);

    // Só o do próprio card: o ark-navigate borbulha e vem também de um ark-button ou ark-nav-item dentro dele.
    const navigateHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-navigate", event as CustomEvent<ArkButtonNavigateDetail>);
    };
    onMounted(() => elRef.value?.addEventListener("ark-navigate", navigateHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-navigate", navigateHandler));

    return () =>
      h(
        "ark-card",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          heading: props.heading,
          href: props.href,
          target: props.target,
          padding: props.padding,
          rounded: props.rounded,
          theme: props.theme,
          "heading-level": props.headingLevel,
          "wrap-actions": props.wrapActions ? "" : undefined
        },
        slots.default ? slots.default() : []
      );
  }
});
