import type {
  ArkAutocapitalize,
  ArkEnterKeyHint,
  ArkInputType,
  ArkIntent,
  ArkLang,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { ArkInput as ArkInputElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkInput = defineComponent({
  name: "ArkInput",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    /** Tipo do campo; um fora da lista vira "text". */
    type: { type: String as PropType<ArkInputType | (string & {})>, default: "text" },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    value: { type: String, default: undefined },
    name: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: "md" },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    rounded: { type: String as PropType<ArkRounded>, default: "lg" },
    helper: { type: String, default: undefined },
    error: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    reveal: { type: Boolean, default: false },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined },
    autocomplete: { type: String, default: undefined },
    autofocus: { type: Boolean, default: false },
    inputmode: { type: String, default: undefined },
    /** O que o teclado do celular obedece, copiado para o campo interno. */
    enterkeyhint: { type: String as PropType<ArkEnterKeyHint>, default: undefined },
    autocapitalize: { type: String as PropType<ArkAutocapitalize>, default: undefined },
    autocorrect: { type: String as PropType<"on" | "off">, default: undefined },
    /** Id de um `<datalist>` da página com as sugestões do campo. */
    list: { type: String, default: undefined },
    maxlength: { type: Number, default: undefined },
    minlength: { type: Number, default: undefined },
    pattern: { type: String, default: undefined },
    min: { type: [String, Number], default: undefined },
    max: { type: [String, Number], default: undefined },
    step: { type: [String, Number], default: undefined },
    // String, não Boolean: Vue converte Boolean ausente em false, o que desligaria a correção por padrão.
    spellcheck: { type: String as PropType<"true" | "false">, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkInputElement);
    return () =>
      h(
        "ark-input",
        {
          ...attrs,
          testid: props.testid,
          type: props.type,
          label: props.label,
          placeholder: props.placeholder,
          ...valueProp(props.value),
          name: props.name,
          size: props.size,
          intent: props.intent,
          theme: props.theme,
          rounded: props.rounded,
          helper: props.helper,
          "error-message": props.errorMessage,
          error: props.error ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          required: props.required ? "" : undefined,
          readonly: props.readonly ? "" : undefined,
          reveal: props.reveal ? "" : undefined,
          lang: props.lang,
          "locale-json": props.localeJson,
          autocomplete: props.autocomplete,
          autofocus: props.autofocus ? "" : undefined,
          inputmode: props.inputmode,
          enterkeyhint: props.enterkeyhint,
          autocapitalize: props.autocapitalize,
          autocorrect: props.autocorrect,
          list: props.list,
          maxlength: props.maxlength,
          minlength: props.minlength,
          pattern: props.pattern,
          min: props.min,
          max: props.max,
          step: props.step,
          spellcheck: props.spellcheck
        },
        slots.default?.()
      );
  }
});
