import type { ArkChoiceVariant, ArkIntent, ArkOrientation, ArkSize, ArkTheme } from "@tooark/core";
import { ArkRadio as ArkRadioElement, ArkRadioGroup as ArkRadioGroupElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkRadio = defineComponent({
  name: "ArkRadio",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    checked: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    size: { type: String as PropType<ArkSize>, default: "md" },
    /** `card`: um cartão com borda, marcado pelo intent, com o `helper` como descrição. */
    variant: { type: String as PropType<ArkChoiceVariant>, default: undefined },
    name: { type: String, default: undefined },
    /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. */
    defaultChecked: { type: Boolean, default: undefined },
    value: { type: String, default: undefined },
    label: { type: String, default: undefined },
    helper: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkRadioElement);
    return () =>
      h(
        "ark-radio",
        {
          ...attrs,
          testid: props.testid,
          intent: props.intent,
          theme: props.theme,
          size: props.size,
          variant: props.variant,
          name: props.name,
          // Só quando o app passa: o Vue gravaria `undefined` como um padrão explícito.
          ...(props.defaultChecked !== undefined ? { defaultChecked: props.defaultChecked } : {}),
          ...valueProp(props.value),
          label: props.label,
          helper: props.helper,
          checked: props.checked ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
          onChange: (event: CustomEvent<{ value: string }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});

export const ArkRadioGroup = defineComponent({
  name: "ArkRadioGroup",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    /** O `value` do rádio marcado; atribuído, marca o rádio desse valor, e vazio desmarca todos. */
    value: { type: String, default: undefined },
    /** `name` gravado em cada rádio, para o formulário. */
    name: { type: String, default: undefined },
    /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
    defaultValue: { type: String, default: undefined },
    label: { type: String, default: undefined },
    helper: { type: String, default: undefined },
    error: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
    announceError: { type: Boolean, default: false },
    /** Direção da lista. Padrão: "vertical". */
    orientation: { type: String as PropType<ArkOrientation>, default: undefined },
    required: { type: Boolean, default: false },
    /** Com `required`, desenha um asterisco no rótulo. */
    requiredMark: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    // Sem padrão: só o que o app der ao grupo é gravado nos rádios.
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    /** `card`: um cartão com borda, marcado pelo intent, com o `helper` como descrição. */
    variant: { type: String as PropType<ArkChoiceVariant>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkRadioGroupElement);
    return () =>
      h(
        "ark-radio-group",
        {
          ...attrs,
          testid: props.testid,
          ...valueProp(props.value),
          name: props.name,
          // Só quando o app passa: o Vue gravaria `undefined` como um padrão explícito.
          ...(props.defaultValue !== undefined ? { defaultValue: props.defaultValue } : {}),
          label: props.label,
          helper: props.helper,
          orientation: props.orientation,
          intent: props.intent,
          size: props.size,
          variant: props.variant,
          theme: props.theme,
          "error-message": props.errorMessage,
          "announce-error": props.announceError ? "" : undefined,
          error: props.error ? "" : undefined,
          required: props.required ? "" : undefined,
          "required-mark": props.requiredMark ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          // O grupo para o `change` dos rádios e publica o próprio: só o dele (target no host) é reemitido.
          onChange: (event: CustomEvent<{ value: string }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});
