import type {
  ArkAutocapitalize,
  ArkCalendarEvent,
  ArkDatepickerInvalidDetail,
  ArkDatepickerLang,
  ArkEnterKeyHint,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { ArkDatepicker as ArkDatepickerElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkDatepicker = defineComponent({
  name: "ArkDatepicker",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    /** Idioma das strings; sem ele, o de setArkLocale(), senão "en". */
    lang: { type: String as PropType<ArkDatepickerLang>, default: undefined },
    localeJson: { type: [String, Object], default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    accentColor: { type: String, default: undefined },
    value: { type: String, default: undefined },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    mode: { type: String as PropType<"datetime" | "date" | "time">, default: "datetime" },
    input: { type: Boolean, default: false },
    placeholder: { type: String, default: undefined },
    name: { type: String, default: undefined },
    format: { type: String, default: undefined },
    seconds: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    events: { type: Array as PropType<ArkCalendarEvent[]>, default: undefined },
    eventDisplay: { type: String as PropType<"dots" | "count" | "list">, default: undefined },
    stepMinutes: { type: Number, default: undefined },
    hoursFormat: { type: String as PropType<"24" | "12">, default: undefined },
    /** Atributos do campo, só com input. */
    label: { type: String, default: undefined },
    helper: { type: String, default: undefined },
    error: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    size: { type: String as PropType<ArkSize>, default: undefined },
    rounded: { type: String as PropType<ArkRounded>, default: undefined },
    autocomplete: { type: String, default: undefined },
    /** O que o teclado do celular obedece, copiado para o campo; `inputmode="none"` deixa só o popup. */
    inputmode: { type: String, default: undefined },
    enterkeyhint: { type: String as PropType<ArkEnterKeyHint>, default: undefined },
    autocapitalize: { type: String as PropType<ArkAutocapitalize>, default: undefined },
    autocorrect: { type: String as PropType<"on" | "off">, default: undefined },
    fullWidth: { type: Boolean, default: false },
    /** Um texto recusado fica no campo, em erro, até ser corrigido. */
    keepInvalid: { type: Boolean, default: false },
    /** Botão "Concluir" no fim do popup com hora, em que escolher não fecha. */
    doneButton: { type: Boolean, default: false }
  },
  emits: ["ark-change", "ark-invalid"],
  setup(props, { attrs, emit }) {
    ensureTooarkElementsRegistered(ArkDatepickerElement);
    const elRef = ref<HTMLElement | null>(null);

    const handler = (e: Event) => {
      emit("ark-change", (e as CustomEvent).detail);
    };
    const invalidHandler = (e: Event) => {
      emit("ark-invalid", (e as CustomEvent<ArkDatepickerInvalidDetail>).detail);
    };

    onMounted(() => {
      elRef.value?.addEventListener("ark-change", handler);
      elRef.value?.addEventListener("ark-invalid", invalidHandler);
    });
    onBeforeUnmount(() => {
      elRef.value?.removeEventListener("ark-change", handler);
      elRef.value?.removeEventListener("ark-invalid", invalidHandler);
    });

    return () => {
      const localeAttr = props.localeJson
        ? typeof props.localeJson === "string"
          ? props.localeJson
          : JSON.stringify(props.localeJson)
        : undefined;

      return h("ark-datepicker", {
        ...attrs,
        testid: props.testid,
        ref: elRef,
        lang: props.lang,
        theme: props.theme,
        intent: props.intent,
        "accent-color": props.accentColor,
        "locale-json": localeAttr,
        ...valueProp(props.value),
        min: props.min,
        max: props.max,
        mode: props.mode,
        placeholder: props.placeholder,
        name: props.name,
        format: props.format,
        input: props.input ? "" : undefined,
        seconds: props.seconds ? "" : undefined,
        disabled: props.disabled ? "" : undefined,
        events: props.events ? JSON.stringify(props.events) : undefined,
        "event-display": props.eventDisplay,
        "step-minutes": props.stepMinutes !== undefined ? String(props.stepMinutes) : undefined,
        "hours-format": props.hoursFormat,
        label: props.label,
        helper: props.helper,
        error: props.error ? "" : undefined,
        "error-message": props.errorMessage,
        required: props.required ? "" : undefined,
        readonly: props.readonly ? "" : undefined,
        size: props.size,
        rounded: props.rounded,
        autocomplete: props.autocomplete,
        inputmode: props.inputmode,
        enterkeyhint: props.enterkeyhint,
        autocapitalize: props.autocapitalize,
        autocorrect: props.autocorrect,
        "full-width": props.fullWidth ? "" : undefined,
        "keep-invalid": props.keepInvalid ? "" : undefined,
        "done-button": props.doneButton ? "" : undefined
      });
    };
  }
});
