import type { ArkSize, ArkTheme } from "@tooark/core";
import { ArkKbd as ArkKbdElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkKbd = defineComponent({
  name: "ArkKbd",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: "md" },
    theme: { type: String as PropType<ArkTheme>, default: "auto" }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkKbdElement);
    return () =>
      h(
        "ark-kbd",
        {
          ...attrs,
          testid: props.testid,
          size: props.size,
          theme: props.theme
        },
        slots.default ? slots.default() : []
      );
  }
});
