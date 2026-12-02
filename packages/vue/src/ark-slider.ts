import type { ArkIntent, ArkLang, ArkSize, ArkSliderMark, ArkTheme } from "@tooark/core";
import { ArkSlider as ArkSliderElement } from "@tooark/web-components";
import { defineComponent, h, onMounted, type PropType, ref, watch } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

// `@input` e `@change` (CustomEvent com `{ value }` ou `{ values }`) chegam como listeners nativos no elemento, pelos
// atributos repassados: o wrapper não declara os eventos.
export const ArkSlider = defineComponent({
  name: "ArkSlider",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes. */
    testid: { type: String, default: undefined },
    /** O número da alça, ou "baixo,alto" com `range`. */
    value: { type: [Number, String] as PropType<number | string>, default: undefined },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: undefined },
    /** Duas alças, um intervalo. */
    range: { type: Boolean, default: false },
    /** Rótulo visível, que nomeia a alça. */
    label: { type: String, default: undefined },
    name: { type: String, default: undefined },
    /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
    defaultValue: { type: String, default: undefined },
    showValue: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    /** Marcas embaixo da faixa. */
    marks: { type: Array as PropType<Array<number | ArkSliderMark>>, default: undefined },
    /** Escreve o valor mostrado e lido. */
    format: { type: Function as PropType<(value: number) => string>, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs }) {
    ensureTooarkElementsRegistered(ArkSliderElement);
    const elRef = ref<(HTMLElement & { format: ((value: number) => string) | null }) | null>(null);
    // Função vai pela propriedade, e só quando a referência muda.
    const syncFormat = () => {
      const el = elRef.value;
      if (el && el.format !== (props.format ?? null)) el.format = props.format ?? null;
    };
    onMounted(syncFormat);
    watch(() => props.format, syncFormat);

    return () =>
      h("ark-slider", {
        ...attrs,
        ref: elRef,
        testid: props.testid,
        ...valueProp(props.value),
        min: props.min,
        max: props.max,
        step: props.step,
        range: props.range ? "" : undefined,
        label: props.label,
        name: props.name,
        // Só quando o app passa: o Vue gravaria `undefined` como um padrão explícito.
        ...(props.defaultValue !== undefined ? { defaultValue: props.defaultValue } : {}),
        "show-value": props.showValue ? "" : undefined,
        disabled: props.disabled ? "" : undefined,
        marks: props.marks ? JSON.stringify(props.marks) : undefined,
        size: props.size,
        intent: props.intent,
        theme: props.theme,
        lang: props.lang,
        "locale-json": props.localeJson
      });
  }
});
