import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { ArkStatusDot as ArkStatusDotElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkStatusDot = defineComponent({
  name: "ArkStatusDot",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: "neutral" },
    /** Nome do ponto: vira o `aria-label` e vence o que o app pôs nele. Sem nome ele é decorativo (aria-hidden). */
    label: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: "md" },
    theme: { type: String as PropType<ArkTheme>, default: "auto" }
  },
  setup(props, { attrs }) {
    ensureTooarkElementsRegistered(ArkStatusDotElement);
    return () =>
      h("ark-status-dot", {
        ...attrs,
        testid: props.testid,
        intent: props.intent,
        label: props.label,
        size: props.size,
        theme: props.theme
      });
  }
});
