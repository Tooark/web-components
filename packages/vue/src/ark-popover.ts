import type { ArkPopoverSide, ArkPopoverTrigger, ArkTheme } from "@tooark/core";
import { ArkPopover as ArkPopoverElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkPopover = defineComponent({
  name: "ArkPopover",
  inheritAttrs: false,
  emits: ["ark-open", "ark-close", "ark-after-close"],
  props: {
    /** Propagado como data-testid ao host. */
    testid: { type: String, default: undefined },
    /** id do gatilho: o painel escreve aria-* nele e escuta o clique. */
    for: { type: String, default: undefined },
    open: { type: Boolean, default: false },
    /** Lado preferido; troca para o oposto quando não cabe. Padrão: "bottom". */
    side: { type: String as PropType<ArkPopoverSide>, default: undefined },
    /** `hover` abre também com o ponteiro sobre o gatilho. Padrão: "click". */
    trigger: { type: String as PropType<ArkPopoverTrigger>, default: undefined },
    /** Nome do painel: vira o `aria-label` e vence o que o app pôs nele. Padrão: o texto do gatilho. */
    label: { type: String, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkPopoverElement);
    const elRef = ref<HTMLElement | null>(null);

    // ark-open e ark-close borbulham: só os deste elemento chegam ao app (um ark-menu dentro do painel tem os seus).
    const openHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-open", event as CustomEvent);
    };
    const closeHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-close", event as CustomEvent);
    };
    const afterCloseHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-after-close", event as CustomEvent);
    };
    onMounted(() => {
      elRef.value?.addEventListener("ark-open", openHandler);
      elRef.value?.addEventListener("ark-close", closeHandler);
      elRef.value?.addEventListener("ark-after-close", afterCloseHandler);
    });
    onBeforeUnmount(() => {
      elRef.value?.removeEventListener("ark-open", openHandler);
      elRef.value?.removeEventListener("ark-close", closeHandler);
      elRef.value?.removeEventListener("ark-after-close", afterCloseHandler);
    });

    return () =>
      h(
        "ark-popover",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          for: props.for,
          open: props.open ? "" : undefined,
          side: props.side,
          trigger: props.trigger,
          label: props.label,
          theme: props.theme
        },
        slots.default?.()
      );
  }
});
