import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { ArkSwitch as ArkSwitchElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkSwitch = defineComponent({
  name: "ArkSwitch",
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
    labels: { type: Boolean, default: false },
    labelOn: { type: String, default: undefined },
    labelOff: { type: String, default: undefined },
    icons: { type: Boolean, default: false },
    color: { type: String, default: undefined },
    name: { type: String, default: undefined },
    /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. */
    defaultChecked: { type: Boolean, default: undefined },
    value: { type: String, default: undefined },
    label: { type: String, default: undefined },
    /** Lado do rótulo visível (o slot) em relação ao trilho: "start" põe o texto antes. Padrão: "end". */
    labelPosition: { type: String as PropType<"start" | "end">, default: undefined },
    /** Dica abaixo do rótulo, que descreve o trilho por aria-describedby. */
    helper: { type: String, default: undefined },
    /** O envio do formulário para no interruptor desligado. */
    required: { type: Boolean, default: false },
    error: { type: Boolean, default: false },
    /** Mensagem de erro, no lugar do `helper`. */
    errorMessage: { type: String, default: undefined },
    /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
    announceError: { type: Boolean, default: false }
  },
  setup(props, { attrs, emit, slots }) {
    ensureTooarkElementsRegistered(ArkSwitchElement);
    return () =>
      h(
        "ark-switch",
        {
          ...attrs,
          testid: props.testid,
          intent: props.intent,
          theme: props.theme,
          size: props.size,
          color: props.color,
          name: props.name,
          // Só quando o app passa: o Vue gravaria `undefined` como um padrão explícito.
          ...(props.defaultChecked !== undefined ? { defaultChecked: props.defaultChecked } : {}),
          ...valueProp(props.value),
          label: props.label,
          "label-on": props.labelOn,
          "label-off": props.labelOff,
          "label-position": props.labelPosition,
          helper: props.helper,
          required: props.required ? "" : undefined,
          error: props.error ? "" : undefined,
          "error-message": props.errorMessage,
          "announce-error": props.announceError ? "" : undefined,
          checked: props.checked ? "" : undefined,
          disabled: props.disabled ? "" : undefined,
          labels: props.labels ? "" : undefined,
          icons: props.icons ? "" : undefined,
          // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
          onChange: (event: CustomEvent<{ checked: boolean }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});
