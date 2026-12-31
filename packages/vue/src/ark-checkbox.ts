import type { ArkChoiceVariant, ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { ArkCheckbox as ArkCheckboxElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkCheckbox = defineComponent({
  name: "ArkCheckbox",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    checked: { type: Boolean, default: false },
    indeterminate: { type: Boolean, default: false },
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
    helper: { type: String, default: undefined },
    /** O envio do formulário para na caixa desmarcada. */
    required: { type: Boolean, default: false },
    /** Com `required`, desenha um asterisco no rótulo. */
    requiredMark: { type: Boolean, default: false },
    error: { type: Boolean, default: false },
    /** Mensagem de erro, no lugar do `helper`. */
    errorMessage: { type: String, default: undefined },
    /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
    announceError: { type: Boolean, default: false }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkCheckboxElement);
    return () =>
      h(
        "ark-checkbox",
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
          required: props.required ? "" : undefined,
          "required-mark": props.requiredMark ? "" : undefined,
          error: props.error ? "" : undefined,
          "error-message": props.errorMessage,
          "announce-error": props.announceError ? "" : undefined,
          checked: props.checked ? "" : undefined,
          indeterminate: props.indeterminate ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
          onChange: (event: CustomEvent<{ checked: boolean }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});
