import type { ArkMarkShape, ArkTheme } from "@tooark/core";
import { ArkMark as ArkMarkElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkMark = defineComponent({
  name: "ArkMark",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    shape: { type: String as PropType<ArkMarkShape>, default: "circle" },
    color: { type: String, default: undefined },
    size: { type: [Number, String], default: undefined },
    /** Nome da marca: vira o `aria-label` e vence o que o app pôs nele. Sem nome ela é decorativa (aria-hidden). */
    label: { type: String, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" }
  },
  setup(props, { attrs }) {
    ensureTooarkElementsRegistered(ArkMarkElement);
    return () =>
      h("ark-mark", {
        ...attrs,
        testid: props.testid,
        shape: props.shape,
        color: props.color,
        size: props.size,
        label: props.label,
        theme: props.theme
      });
  }
});
