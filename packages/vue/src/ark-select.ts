import type { ArkIntent, ArkRounded, ArkSelectOption, ArkSize, ArkTheme } from "@tooark/core";
import { ArkSelect as ArkSelectElement } from "@tooark/web-components";
import { defineComponent, h, type PropType, ref, watch } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkSelect = defineComponent({
  name: "ArkSelect",
  inheritAttrs: false,
  emits: ["change", "input"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    options: { type: Array as PropType<ArkSelectOption[]>, default: undefined },
    value: { type: String, default: undefined },
    name: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: "md" },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    rounded: { type: String as PropType<ArkRounded>, default: "lg" },
    helper: { type: String, default: undefined },
    error: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
    announceError: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    /** Com `required`, desenha um asterisco no rótulo. */
    requiredMark: { type: Boolean, default: false }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkSelectElement);
    const elRef = ref<ArkSelectElement | null>(null);

    // Uma prop `value` que some vira `el.value = ""` no Vue. Sem placeholder não há opção vazia, e o campo ficava em
    // branco e fora do envio, em vez de voltar à primeira opção, como antes de haver valor.
    watch(
      () => props.value,
      (value) => {
        if (value === undefined && elRef.value) elRef.value.value = undefined;
      },
      { flush: "post" }
    );

    return () =>
      h(
        "ark-select",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          label: props.label,
          placeholder: props.placeholder,
          options: props.options ? JSON.stringify(props.options) : undefined,
          ...valueProp(props.value),
          name: props.name,
          size: props.size,
          intent: props.intent,
          theme: props.theme,
          rounded: props.rounded,
          helper: props.helper,
          "error-message": props.errorMessage,
          "announce-error": props.announceError ? "" : undefined,
          error: props.error ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          required: props.required ? "" : undefined,
          "required-mark": props.requiredMark ? "" : undefined,
          onChange: (event: CustomEvent<{ value: string }>) => emit("change", event),
          onInput: (event: Event) => emit("input", event)
        },
        slots.default?.()
      );
  }
});
