import type { ArkAccordionVariant, ArkHeadingLevel, ArkIntent, ArkRounded, ArkSize, ArkTheme } from "@tooark/core";
import {
  ArkAccordion as ArkAccordionElement,
  ArkAccordionItem as ArkAccordionItemElement
} from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkAccordion = defineComponent({
  name: "ArkAccordion",
  inheritAttrs: false,
  emits: ["ark-toggle"],
  props: {
    /** Propagado como data-testid ao elemento principal. */
    testid: { type: String, default: undefined },
    /** Várias seções abertas ao mesmo tempo. Padrão: uma por vez. */
    multiple: { type: Boolean, default: false },
    /** Anima a altura das seções ao abrir e fechar. Padrão: sem animação. */
    animated: { type: Boolean, default: false },
    /** Moldura: "outline" (borda e cantos) ou "ghost" (só as divisórias). */
    variant: { type: String as PropType<ArkAccordionVariant>, default: undefined },
    rounded: { type: String as PropType<ArkRounded>, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    /** Nível do título de cada seção (1 a 6). Padrão: 3. */
    headingLevel: { type: Number as PropType<ArkHeadingLevel>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkAccordionElement);
    const elRef = ref<HTMLElement | null>(null);

    // Só as seções deste accordion: o ark-toggle borbulha, vem também de um accordion aninhado e de outros
    // componentes (ark-nav-group, ark-tree).
    const toggleHandler = (event: Event) => {
      const item = event.target as Element;
      if (item.localName === "ark-accordion-item" && item.closest("ark-accordion") === event.currentTarget) {
        emit("ark-toggle", event as CustomEvent);
      }
    };
    onMounted(() => elRef.value?.addEventListener("ark-toggle", toggleHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-toggle", toggleHandler));

    return () =>
      h(
        "ark-accordion",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          multiple: props.multiple ? "" : undefined,
          animated: props.animated ? "" : undefined,
          variant: props.variant,
          rounded: props.rounded,
          size: props.size,
          intent: props.intent,
          "heading-level": props.headingLevel,
          theme: props.theme
        },
        slots.default ? slots.default() : []
      );
  }
});

export const ArkAccordionItem = defineComponent({
  name: "ArkAccordionItem",
  inheritAttrs: false,
  emits: ["ark-toggle"],
  props: {
    testid: { type: String, default: undefined },
    /** Texto do cabeçalho, o botão que abre e fecha o painel. */
    heading: { type: String, default: undefined },
    open: { type: Boolean, default: false },
    /** Anima a altura ao abrir e fechar; dentro de um ArkAccordion vem dele. Padrão: sem animação. */
    animated: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    /** Identificador da seção, devolvido no `detail` do `ark-toggle`. */
    value: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    headingLevel: { type: Number as PropType<ArkHeadingLevel>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkAccordionItemElement);
    const elRef = ref<HTMLElement | null>(null);

    // Só o desta seção: o de uma seção de um accordion no painel também borbulha até aqui.
    const toggleHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-toggle", event as CustomEvent);
    };
    onMounted(() => elRef.value?.addEventListener("ark-toggle", toggleHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-toggle", toggleHandler));

    return () =>
      h(
        "ark-accordion-item",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          heading: props.heading,
          open: props.open ? "" : undefined,
          // Só quando o app pede: dentro de um accordion animado, é ele quem grava o atributo na seção.
          ...(props.animated ? { animated: "" } : {}),
          disabled: props.disabled ? "" : undefined,
          ...valueProp(props.value),
          size: props.size,
          intent: props.intent,
          "heading-level": props.headingLevel,
          theme: props.theme
        },
        slots.default ? slots.default() : []
      );
  }
});
