import type { ArkColorSwatch, ArkSize, ArkTheme } from "@tooark/core";
import { ArkColorSwatches as ArkColorSwatchesElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkColorSwatches = defineComponent({
  name: "ArkColorSwatches",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String, default: undefined },
    /** Nome com que o valor vai ao FormData do formulário. Padrão: fora do formulário. */
    name: { type: String, default: undefined },
    colors: { type: Array as PropType<ArkColorSwatch[]>, default: undefined },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    size: { type: String as PropType<ArkSize>, default: "md" },
    theme: { type: String as PropType<ArkTheme>, default: "auto" }
  },
  setup(props, { attrs, emit }) {
    ensureTooarkElementsRegistered(ArkColorSwatchesElement);
    return () =>
      h("ark-color-swatches", {
        ...attrs,
        testid: props.testid,
        ...valueProp(props.value),
        name: props.name,
        colors: props.colors ? JSON.stringify(props.colors) : undefined,
        label: props.label,
        disabled: props.disabled ? "" : undefined,
        size: props.size,
        theme: props.theme,
        onChange: (event: CustomEvent<{ value: string }>) => emit("change", event)
      });
  }
});
