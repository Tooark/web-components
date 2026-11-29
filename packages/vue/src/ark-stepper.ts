import type {
  ArkIntent,
  ArkLang,
  ArkOrientation,
  ArkSize,
  ArkStepperVariant,
  ArkStepStatus,
  ArkTheme
} from "@tooark/core";
import { ArkStep as ArkStepElement, ArkStepper as ArkStepperElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkStepper = defineComponent({
  name: "ArkStepper",
  inheritAttrs: false,
  emits: ["change", "ark-play", "ark-pause"],
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes. */
    testid: { type: String, default: undefined },
    /** Índice do passo atual, a partir de 0. */
    value: { type: Number, default: undefined },
    variant: { type: String as PropType<ArkStepperVariant>, default: undefined },
    orientation: { type: String as PropType<ArkOrientation>, default: undefined },
    /** Só os passos concluídos e o seguinte ao atual respondem. */
    linear: { type: Boolean, default: false },
    /** Botões de anterior e próximo no fim. */
    controls: { type: Boolean, default: false },
    /** Intervalo do avanço automático em ms, com reproduzir e pausar. */
    autoplayMs: { type: Number, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    /** Nome do grupo. Padrão: a string do idioma. */
    label: { type: String, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkStepperElement);
    const elRef = ref<HTMLElement | null>(null);

    // Só os do próprio indicador: o `change` de um campo dentro da descrição de um passo também sobe até aqui.
    const handlers: Array<[string, (event: Event) => void]> = (["change", "ark-play", "ark-pause"] as const).map(
      (name) => [
        name,
        (event: Event) => {
          if (event.target === event.currentTarget) emit(name, event as CustomEvent);
        }
      ]
    );
    onMounted(() => {
      for (const [name, handler] of handlers) elRef.value?.addEventListener(name, handler);
    });
    onBeforeUnmount(() => {
      for (const [name, handler] of handlers) elRef.value?.removeEventListener(name, handler);
    });

    return () =>
      h(
        "ark-stepper",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          ...valueProp(props.value),
          variant: props.variant,
          orientation: props.orientation,
          linear: props.linear ? "" : undefined,
          controls: props.controls ? "" : undefined,
          "autoplay-ms": props.autoplayMs,
          size: props.size,
          intent: props.intent,
          label: props.label,
          theme: props.theme,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default ? slots.default() : []
      );
  }
});

export const ArkStep = defineComponent({
  name: "ArkStep",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes. */
    testid: { type: String, default: undefined },
    /** Rótulo do passo. */
    label: { type: String, default: undefined },
    status: { type: String as PropType<ArkStepStatus>, default: undefined },
    disabled: { type: Boolean, default: false }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkStepElement);
    return () =>
      h(
        "ark-step",
        {
          ...attrs,
          testid: props.testid,
          label: props.label,
          status: props.status,
          disabled: props.disabled ? "" : undefined
        },
        slots.default ? slots.default() : []
      );
  }
});
