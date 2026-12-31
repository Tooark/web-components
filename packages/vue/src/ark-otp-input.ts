import type { ArkIntent, ArkOtpType, ArkSize, ArkTheme } from "@tooark/core";
import { ArkOtpInput as ArkOtpInputElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

// `@input` e `@change` são os nativos do campo e chegam como listeners no elemento, pelos atributos repassados.
export const ArkOtpInput = defineComponent({
  name: "ArkOtpInput",
  inheritAttrs: false,
  emits: ["ark-complete"],
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes. */
    testid: { type: String, default: undefined },
    /** O código. */
    value: { type: String, default: undefined },
    /** Quantidade de caracteres. Padrão: 6. */
    length: { type: Number, default: undefined },
    /** Máximo de linhas em que as caixas se distribuem; "auto" quebra só onde não cabem. Padrão: 1. */
    rows: { type: [Number, String] as PropType<number | "auto">, default: undefined },
    type: { type: String as PropType<ArkOtpType>, default: undefined },
    /** Rótulo visível do campo. */
    label: { type: String, default: undefined },
    name: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, emit }) {
    ensureTooarkElementsRegistered(ArkOtpInputElement);
    const elRef = ref<HTMLElement | null>(null);
    const completeHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-complete", event as CustomEvent<{ value: string }>);
    };
    onMounted(() => elRef.value?.addEventListener("ark-complete", completeHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-complete", completeHandler));

    return () =>
      h("ark-otp-input", {
        ...attrs,
        ref: elRef,
        testid: props.testid,
        ...valueProp(props.value),
        length: props.length,
        rows: props.rows,
        type: props.type,
        label: props.label,
        name: props.name,
        disabled: props.disabled ? "" : undefined,
        size: props.size,
        intent: props.intent,
        theme: props.theme
      });
  }
});
