import type {
  ArkIntent,
  ArkLang,
  ArkOverflow,
  ArkRounded,
  ArkSize,
  ArkTabsActivation,
  ArkTabsFill,
  ArkTabsVariant,
  ArkTheme
} from "@tooark/core";
import {
  ArkTab as ArkTabElement,
  ArkTabPanel as ArkTabPanelElement,
  ArkTabs as ArkTabsElement
} from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkTabs = defineComponent({
  name: "ArkTabs",
  inheritAttrs: false,
  emits: ["change", "ark-close"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String, default: undefined },
    // Sem padrão em variant, size, intent e theme: só o que o app der ao conjunto é gravado nas abas.
    variant: { type: String as PropType<ArkTabsVariant>, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    rounded: { type: String as PropType<ArkRounded>, default: undefined },
    fill: { type: String as PropType<ArkTabsFill>, default: undefined },
    /** Se a seta já troca a aba ou só move o foco. */
    activation: { type: String as PropType<ArkTabsActivation>, default: undefined },
    /** O que a faixa mostra quando as abas não cabem: nada, um degradê, ou ele e setas. */
    overflow: { type: String as PropType<ArkOverflow>, default: undefined },
    /** Tira o `slot="actions"` da lista de abas. */
    separateActions: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    /** Nome da faixa: vira o `aria-label` e vence o que o app pôs nele. */
    label: { type: String, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkTabsElement);
    const elRef = ref<HTMLElement | null>(null);

    // Evento customizado do DOM: ouvido no elemento, não pelo h(), que não mapeia nomes com hífen.
    // Só o ark-close de uma aba deste host: o evento borbulha e tem o mesmo nome no dialog, no drawer e no menu.
    const closeHandler = (event: Event) => {
      const tab = event.target instanceof Element && event.target.localName === "ark-tab" ? event.target : null;
      if (tab?.closest("ark-tabs") === event.currentTarget) emit("ark-close", event as CustomEvent<{ value: string }>);
    };
    onMounted(() => elRef.value?.addEventListener("ark-close", closeHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-close", closeHandler));

    return () =>
      h(
        "ark-tabs",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          ...valueProp(props.value),
          variant: props.variant,
          size: props.size,
          intent: props.intent,
          rounded: props.rounded,
          fill: props.fill,
          activation: props.activation,
          overflow: props.overflow,
          "separate-actions": props.separateActions ? "" : undefined,
          theme: props.theme,
          label: props.label,
          lang: props.lang,
          "locale-json": props.localeJson,
          // `change` borbulha: o de um campo em slot="actions" não é das abas.
          onChange: (event: CustomEvent<{ value: string }>) => {
            if (event.target === event.currentTarget) emit("change", event);
          }
        },
        slots.default?.()
      );
  }
});

export const ArkTab = defineComponent({
  name: "ArkTab",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    value: { type: String, required: true },
    disabled: { type: Boolean, default: false },
    controls: { type: String, default: undefined },
    closable: { type: Boolean, default: false },
    dirty: { type: Boolean, default: false }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkTabElement);
    return () =>
      h(
        "ark-tab",
        {
          ...attrs,
          testid: props.testid,
          value: props.value,
          controls: props.controls,
          disabled: props.disabled ? "" : undefined,
          closable: props.closable ? "" : undefined,
          dirty: props.dirty ? "" : undefined
        },
        slots.default?.()
      );
  }
});

export const ArkTabPanel = defineComponent({
  name: "ArkTabPanel",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao host. */
    testid: { type: String, default: undefined },
    /** Valor da aba deste painel. */
    value: { type: String, required: true },
    /** id do ark-tabs, quando o painel não fica depois da faixa no mesmo contêiner. */
    for: { type: String, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkTabPanelElement);
    return () =>
      h("ark-tab-panel", { ...attrs, testid: props.testid, value: props.value, for: props.for }, slots.default?.());
  }
});
