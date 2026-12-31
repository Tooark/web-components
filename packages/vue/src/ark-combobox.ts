import type {
  ArkAutocapitalize,
  ArkComboboxMode,
  ArkComboboxOption,
  ArkEnterKeyHint,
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
  emits: ["change", "ark-query"],
  props: {
    /** Propagado como data-testid ao campo e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    options: { type: Array as PropType<ArkComboboxOption[]>, default: undefined },
    /** Valor da opção escolhida. */
    value: { type: String, default: undefined },
    name: { type: String, default: undefined },
    /** `server`: a lista mostra as opções como vêm, sem filtrar (o app busca no `@ark-query`). Padrão: "client". */
    mode: { type: String as PropType<ArkComboboxMode>, default: undefined },
    /** A lista mostra o texto de busca em andamento no lugar das opções. */
    loading: { type: Boolean, default: false },
    /** Botão que limpa a escolha. */
    clearable: { type: Boolean, default: false },
    /** O que o teclado do celular obedece, copiado para o campo interno. */
    inputmode: { type: String, default: undefined },
    enterkeyhint: { type: String as PropType<ArkEnterKeyHint>, default: undefined },
    autocapitalize: { type: String as PropType<ArkAutocapitalize>, default: undefined },
    autocorrect: { type: String as PropType<"on" | "off">, default: undefined },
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
          ...valueProp(props.value),
          name: props.name,
          mode: props.mode,
          loading: props.loading ? "" : undefined,
          clearable: props.clearable ? "" : undefined,
          inputmode: props.inputmode,
          enterkeyhint: props.enterkeyhint,
          autocapitalize: props.autocapitalize,
          autocorrect: props.autocorrect,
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
