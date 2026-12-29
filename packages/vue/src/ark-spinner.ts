import type { ArkIntent, ArkLang, ArkSize, ArkTheme } from "@tooark/core";
import { ArkSpinner as ArkSpinnerElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkSpinner = defineComponent({
  name: "ArkSpinner",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: "md" },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    /** Rótulo só para leitores de tela; vence o `aria-label` do app. Padrão: a string `loading` do idioma. */
    label: { type: String, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs }) {
    ensureTooarkElementsRegistered(ArkSpinnerElement);
    return () =>
      h("ark-spinner", {
        ...attrs,
        testid: props.testid,
        size: props.size,
        intent: props.intent,
        label: props.label,
        theme: props.theme,
        lang: props.lang,
        "locale-json": props.localeJson
      });
  }
});
