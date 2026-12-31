import type { ArkIntent, ArkMenuAlign, ArkMenuDirection, ArkSize, ArkTheme } from "@tooark/core";
import {
  ArkMenu as ArkMenuElement,
  ArkMenuGroup as ArkMenuGroupElement,
  ArkMenuItem as ArkMenuItemElement
} from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkMenu = defineComponent({
  name: "ArkMenu",
  inheritAttrs: false,
  emits: ["ark-select", "ark-open", "ark-close", "ark-after-close"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    for: { type: String, default: undefined },
    open: { type: Boolean, default: false },
    align: { type: String as PropType<ArkMenuAlign>, default: "start" },
    direction: { type: String as PropType<ArkMenuDirection>, default: "down" },
    // Sem padrão: só o que o app der ao menu é gravado nos itens.
    size: { type: String as PropType<ArkSize>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkMenuElement);
    const elRef = ref<HTMLElement | null>(null);

    // Eventos customizados do DOM: ouvidos no elemento, não pelo h(), que não mapeia nomes com hífen.
    // Todos borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
    // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
    const selectHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-select", event as CustomEvent<{ value: string }>);
    };
    const openHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-open", event as CustomEvent);
    };
    const closeHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-close", event as CustomEvent);
    };
    const afterCloseHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-after-close", event as CustomEvent);
    };
    onMounted(() => {
      elRef.value?.addEventListener("ark-select", selectHandler);
      elRef.value?.addEventListener("ark-open", openHandler);
      elRef.value?.addEventListener("ark-close", closeHandler);
      elRef.value?.addEventListener("ark-after-close", afterCloseHandler);
    });
    onBeforeUnmount(() => {
      elRef.value?.removeEventListener("ark-select", selectHandler);
      elRef.value?.removeEventListener("ark-open", openHandler);
      elRef.value?.removeEventListener("ark-close", closeHandler);
      elRef.value?.removeEventListener("ark-after-close", afterCloseHandler);
    });

    return () =>
      h(
        "ark-menu",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          for: props.for,
          open: props.open ? "" : undefined,
          align: props.align,
          direction: props.direction,
          size: props.size,
          theme: props.theme
        },
        slots.default?.()
      );
  }
});

export const ArkMenuItem = defineComponent({
  name: "ArkMenuItem",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    // true/"true" marca e false/"false" desmarca um item checkbox; ausente (undefined) é um item comum, como no React.
    checked: { type: [Boolean, String] as PropType<boolean | "true" | "false">, default: undefined },
    divider: { type: Boolean, default: false },
    static: { type: Boolean, default: false }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkMenuItemElement);
    return () =>
      h(
        "ark-menu-item",
        {
          ...attrs,
          testid: props.testid,
          ...valueProp(props.value),
          intent: props.intent,
          disabled: props.disabled ? "" : undefined,
          // "^" grava como atributo: pela propriedade o Vue converteria o undefined em false (checkbox desmarcado).
          "^checked":
            props.checked === true || props.checked === "true"
              ? ""
              : props.checked === false || props.checked === "false"
                ? "false"
                : undefined,
          divider: props.divider ? "" : undefined,
          static: props.static ? "" : undefined
        },
        slots.default?.()
      );
  }
});

export const ArkMenuGroup = defineComponent({
  name: "ArkMenuGroup",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    /** Rótulo visível do grupo, que também o nomeia (aria-labelledby). */
    label: { type: String, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkMenuGroupElement);
    return () => h("ark-menu-group", { ...attrs, testid: props.testid, label: props.label }, slots.default?.());
  }
});
