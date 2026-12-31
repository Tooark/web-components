import type { ArkLang, ArkTheme } from "@tooark/core";
import {
  ArkCommandItem as ArkCommandItemElement,
  ArkCommandPalette as ArkCommandPaletteElement
} from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkCommandPalette = defineComponent({
  name: "ArkCommandPalette",
  inheritAttrs: false,
  emits: ["ark-select", "ark-query", "ark-open", "ark-close", "ark-after-close"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    open: { type: Boolean, default: false },
    placeholder: { type: String, default: undefined },
    hotkey: { type: String, default: undefined },
    noScrollLock: { type: Boolean, default: false },
    /** Com a paleta aberta, o resto da página fica `inert`, também para o leitor de tela. */
    inertOutside: { type: Boolean, default: false },
    filter: { type: Boolean, default: false },
    queryDelay: { type: Number, default: undefined },
    /** Nome acessível do diálogo: vira o `aria-label` e vence o que o app pôs nele. */
    label: { type: String, default: undefined },
    hint: { type: String, default: undefined },
    busy: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkCommandPaletteElement);
    const elRef = ref<HTMLElement | null>(null);

    // Eventos customizados do DOM: ouvidos no elemento, não pelo h(), que não mapeia nomes com hífen.
    const handlers: Array<[string, (event: Event) => void]> = [
      [
        "ark-select",
        (event) => {
          if (event.target === event.currentTarget) emit("ark-select", event as CustomEvent<{ value: string }>);
        }
      ],
      // ark-query borbulha e sai do ark-combobox e do ark-command-palette: só o deste elemento chega ao app.
      [
        "ark-query",
        (event) => {
          if (event.target === event.currentTarget) emit("ark-query", event as CustomEvent<{ query: string }>);
        }
      ],
      // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
      // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
      [
        "ark-open",
        (event) => {
          if (event.target === event.currentTarget) emit("ark-open", event as CustomEvent);
        }
      ],
      [
        "ark-close",
        (event) => {
          if (event.target === event.currentTarget) emit("ark-close", event as CustomEvent);
        }
      ],
      [
        "ark-after-close",
        (event) => {
          if (event.target === event.currentTarget) emit("ark-after-close", event as CustomEvent);
        }
      ]
    ];
    onMounted(() => {
      for (const [name, handler] of handlers) elRef.value?.addEventListener(name, handler);
    });
    onBeforeUnmount(() => {
      for (const [name, handler] of handlers) elRef.value?.removeEventListener(name, handler);
    });

    return () =>
      h(
        "ark-command-palette",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          open: props.open ? "" : undefined,
          placeholder: props.placeholder,
          hotkey: props.hotkey,
          "no-scroll-lock": props.noScrollLock ? "" : undefined,
          "inert-outside": props.inertOutside ? "" : undefined,
          filter: props.filter ? "" : undefined,
          "query-delay": props.queryDelay,
          label: props.label,
          hint: props.hint,
          busy: props.busy ? "" : undefined,
          theme: props.theme,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default?.()
      );
  }
});

export const ArkCommandItem = defineComponent({
  name: "ArkCommandItem",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String, required: true },
    group: { type: String, default: undefined },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkCommandItemElement);
    return () =>
      h(
        "ark-command-item",
        {
          ...attrs,
          testid: props.testid,
          value: props.value,
          group: props.group,
          label: props.label,
          disabled: props.disabled ? "" : undefined
        },
        slots.default?.()
      );
  }
});
