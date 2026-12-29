import type { ArkIntent, ArkLang, ArkProgressVariant, ArkSize, ArkTheme } from "@tooark/core";
import { ArkProgress as ArkProgressElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkProgress = defineComponent({
  name: "ArkProgress",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    indeterminate: { type: Boolean, default: false },
    /** Nome acessível: vira o `aria-label` e vence o que o app pôs nele. Padrão: a string `progress` do idioma. */
    label: { type: String, default: undefined },
    showValue: { type: Boolean, default: false },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    size: { type: String as PropType<ArkSize>, default: "md" },
    /** `ring` desenha um anel com o valor no centro. Padrão: "bar". */
    variant: { type: String as PropType<ArkProgressVariant>, default: undefined },
    /** Divide a barra em blocos (2 ou mais). */
    segments: { type: Number, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs }) {
    ensureTooarkElementsRegistered(ArkProgressElement);
    return () =>
      h("ark-progress", {
        ...attrs,
        testid: props.testid,
        ...valueProp(props.value),
        max: props.max,
        indeterminate: props.indeterminate ? "" : undefined,
        label: props.label,
        "show-value": props.showValue ? "" : undefined,
        intent: props.intent,
        size: props.size,
        variant: props.variant,
        segments: props.segments,
        theme: props.theme,
        lang: props.lang,
        "locale-json": props.localeJson
      });
  }
});
