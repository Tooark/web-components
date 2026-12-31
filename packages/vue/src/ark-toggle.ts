import type { ArkIntent, ArkOrientation, ArkSize, ArkTheme, ArkToggleVariant } from "@tooark/core";
import { ArkToggle as ArkToggleElement, ArkToggleGroup as ArkToggleGroupElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkToggle = defineComponent({
  name: "ArkToggle",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    pressed: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    /** `chip` desenha uma pílula que ganha a cor do intent quando pressionada. Padrão: "default". */
    variant: { type: String as PropType<ArkToggleVariant>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    /** Contorna o pressionado, para o estado não depender só da cor do fundo. Padrão: o do grupo. */
    indicator: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    size: { type: String as PropType<ArkSize>, default: "md" },
    value: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkToggleElement);
    return () =>
      h(
        "ark-toggle",
        {
          ...attrs,
          testid: props.testid,
          // Só quando o app passa: dentro de um grupo chip, é o grupo quem grava a variante no item.
          ...(props.variant ? { variant: props.variant } : {}),
          intent: props.intent,
          indicator: props.indicator ? "" : undefined,
          theme: props.theme,
          size: props.size,
          ...valueProp(props.value),
          pressed: props.pressed ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
          onChange: (event: CustomEvent<{ pressed: boolean; value: string }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});

export const ArkToggleGroup = defineComponent({
  name: "ArkToggleGroup",
  inheritAttrs: false,
  emits: ["change"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String, default: undefined },
    /** Nome com que o valor vai ao FormData do formulário. Padrão: fora do formulário. */
    name: { type: String, default: undefined },
    /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
    defaultValue: { type: String, default: undefined },
    multiple: { type: Boolean, default: false },
    /** `vertical` empilha os itens numa coluna. Padrão: "horizontal". */
    orientation: { type: String as PropType<ArkOrientation>, default: undefined },
    /** `chip` troca a faixa de segmentos por pílulas soltas. Padrão: "default". */
    variant: { type: String as PropType<ArkToggleVariant>, default: undefined },
    disabled: { type: Boolean, default: false },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    /** Contorna o item pressionado, para o estado não depender só da cor do fundo; gravado nos itens. */
    indicator: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkToggleGroupElement);
    return () =>
      h(
        "ark-toggle-group",
        {
          ...attrs,
          testid: props.testid,
          ...valueProp(props.value),
          name: props.name,
          // Só quando o app passa: o Vue gravaria `undefined` como um padrão explícito.
          ...(props.defaultValue !== undefined ? { defaultValue: props.defaultValue } : {}),
          intent: props.intent,
          indicator: props.indicator ? "" : undefined,
          theme: props.theme,
          size: props.size,
          multiple: props.multiple ? "" : undefined,
          orientation: props.orientation,
          variant: props.variant,
          disabled: props.disabled ? "" : undefined,
          // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
          onChange: (event: CustomEvent<{ value?: string; values?: string[] }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});
