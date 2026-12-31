import type { ArkLang, ArkMarkShape, ArkSize, ArkTheme } from "@tooark/core";
import { ArkShapePicker as ArkShapePickerElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkShapePicker = defineComponent({
  name: "ArkShapePicker",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String as PropType<ArkMarkShape>, default: undefined },
    /** Nome com que o valor vai ao FormData do formulário. Padrão: fora do formulário. */
    name: { type: String, default: undefined },
    /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
    defaultValue: { type: String, default: undefined },
    /** Formas oferecidas, na ordem (ou "all"). Padrão: as dez. */
    shapes: { type: [Array, String] as PropType<ArkMarkShape[] | "all">, default: undefined },
    color: { type: String, default: undefined },
    /** Nome acessível do radiogroup: vira o `aria-label` e vence o que o app pôs nele. */
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    size: { type: String as PropType<ArkSize>, default: "md" },
    /** Contorna a forma escolhida, para a seleção não depender só da cor do fundo. */
    indicator: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, emit }) {
    ensureTooarkElementsRegistered(ArkShapePickerElement);
    return () =>
      h("ark-shape-picker", {
        ...attrs,
        testid: props.testid,
        ...valueProp(props.value),
        name: props.name,
        // Só quando o app passa: o Vue gravaria `undefined` como um padrão explícito.
        ...(props.defaultValue !== undefined ? { defaultValue: props.defaultValue } : {}),
        shapes: Array.isArray(props.shapes)
          ? props.shapes.length > 0
            ? props.shapes.join(",")
            : undefined
          : props.shapes,
        color: props.color,
        label: props.label,
        disabled: props.disabled ? "" : undefined,
        size: props.size,
        indicator: props.indicator ? "" : undefined,
        theme: props.theme,
        lang: props.lang,
        "locale-json": props.localeJson,
        onChange: (event: CustomEvent<{ value: ArkMarkShape }>) => emit("change", event)
      });
  }
});
