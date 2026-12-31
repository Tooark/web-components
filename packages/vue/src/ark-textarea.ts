import type {
  ArkAutocapitalize,
  ArkEnterKeyHint,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkTextareaResize,
  ArkTheme
} from "@tooark/core";
import { ArkTextarea as ArkTextareaElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkTextarea = defineComponent({
  name: "ArkTextarea",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    value: { type: String, default: undefined },
    name: { type: String, default: undefined },
    rows: { type: Number, default: undefined },
    /** Teto do `autosize`, em linhas: dali em diante o campo rola. Padrão: sem teto. */
    maxRows: { type: Number, default: undefined },
    autosize: { type: Boolean, default: false },
    monospace: { type: Boolean, default: false },
    resize: { type: String as PropType<ArkTextareaResize>, default: "vertical" },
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
    autocomplete: { type: String, default: undefined },
    /** O que o teclado do celular obedece, copiado para o campo interno. */
    inputmode: { type: String, default: undefined },
    enterkeyhint: { type: String as PropType<ArkEnterKeyHint>, default: undefined },
    autocapitalize: { type: String as PropType<ArkAutocapitalize>, default: undefined },
    autocorrect: { type: String as PropType<"on" | "off">, default: undefined },
    autofocus: { type: Boolean, default: false },
    maxlength: { type: Number, default: undefined },
    minlength: { type: Number, default: undefined },
    // String, não Boolean: Vue converte Boolean ausente em false, o que desligaria a correção por padrão.
    spellcheck: { type: String as PropType<"true" | "false">, default: undefined },
    wrap: { type: String as PropType<"soft" | "hard" | "off">, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkTextareaElement);
    return () =>
      h(
        "ark-textarea",
        {
          ...attrs,
          testid: props.testid,
          label: props.label,
          placeholder: props.placeholder,
          ...valueProp(props.value),
          name: props.name,
          rows: props.rows,
          "max-rows": props.maxRows,
          autosize: props.autosize ? "" : undefined,
          monospace: props.monospace ? "" : undefined,
          resize: props.resize,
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
          autocomplete: props.autocomplete,
          inputmode: props.inputmode,
          enterkeyhint: props.enterkeyhint,
          autocapitalize: props.autocapitalize,
          autocorrect: props.autocorrect,
          autofocus: props.autofocus ? "" : undefined,
          maxlength: props.maxlength,
          minlength: props.minlength,
          spellcheck: props.spellcheck,
          wrap: props.wrap
        },
        slots.default?.()
      );
  }
});
