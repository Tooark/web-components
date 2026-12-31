import type {
  ArkComboboxMode,
  ArkComboboxOption,
  ArkIntent,
  ArkLang,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { ArkCombobox as ArkComboboxElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkCombobox = defineComponent({
  name: "ArkCombobox",
  inheritAttrs: false,
  emits: ["change", "ark-query", "ark-resolve"],
  props: {
    /** Propagado como data-testid ao campo e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    options: { type: Array as PropType<ArkComboboxOption[]>, default: undefined },
    /** Opções que o app conhece e a lista não traz: dão o rótulo do `value`, ou dizem, com `invalid`, que ele não vale mais. */
    knownOptions: { type: Array as PropType<ArkComboboxElement["knownOptions"]>, default: undefined },
    /** Valor da opção escolhida. */
    value: { type: String, default: undefined },
    name: { type: String, default: undefined },
    /** `server`: a lista mostra as opções como vêm, sem filtrar (o app busca no `@ark-query`). Padrão: "client". */
    mode: { type: String as PropType<ArkComboboxMode>, default: undefined },
    /** A lista mostra o texto de busca em andamento no lugar das opções. */
    loading: { type: Boolean, default: false },
    /** Botão que limpa a escolha. */
    clearable: { type: Boolean, default: false },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    rounded: { type: String as PropType<ArkRounded>, default: undefined },
    helper: { type: String, default: undefined },
    error: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkComboboxElement);
    const elRef = ref<HTMLElement | null>(null);

    // Evento com hífen: ouvido no elemento, porque o h() não mapeia o nome. ark-query borbulha e sai também do
    // ark-command-palette: só o deste elemento chega ao app.
    const queryHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-query", event as CustomEvent);
    };
    onMounted(() => elRef.value?.addEventListener("ark-query", queryHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-query", queryHandler));
    // O `value` não tem opção conhecida, e o app responde em `knownOptions`.
    const resolveHandler = (event: Event) => emit("ark-resolve", event as CustomEvent);
    onMounted(() => elRef.value?.addEventListener("ark-resolve", resolveHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-resolve", resolveHandler));

    return () =>
      h(
        "ark-combobox",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          label: props.label,
          placeholder: props.placeholder,
          options: props.options ? JSON.stringify(props.options) : undefined,
          "known-options": props.knownOptions ? JSON.stringify(props.knownOptions) : undefined,
          ...valueProp(props.value),
          name: props.name,
          mode: props.mode,
          loading: props.loading ? "" : undefined,
          clearable: props.clearable ? "" : undefined,
          size: props.size,
          intent: props.intent,
          theme: props.theme,
          rounded: props.rounded,
          helper: props.helper,
          "error-message": props.errorMessage,
          error: props.error ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          required: props.required ? "" : undefined,
          lang: props.lang,
          "locale-json": props.localeJson,
          onChange: (event: CustomEvent) => emit("change", event)
        },
        slots.default?.()
      );
  }
});
