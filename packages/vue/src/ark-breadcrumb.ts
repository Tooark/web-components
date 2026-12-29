import type { ArkBreadcrumbSeparator, ArkIntent, ArkLang, ArkSize, ArkTheme } from "@tooark/core";
import {
  ArkBreadcrumb as ArkBreadcrumbElement,
  ArkBreadcrumbItem as ArkBreadcrumbItemElement
} from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkBreadcrumb = defineComponent({
  name: "ArkBreadcrumb",
  inheritAttrs: false,
  emits: ["ark-navigate"],
  props: {
    /** Propagado como data-testid ao host. */
    testid: { type: String, default: undefined },
    /** Nome do landmark (vira `aria-label`). Padrão: a string do idioma. */
    label: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    /** Glifo entre os itens: `chevron`, `slash` ou `dot`. Padrão: "chevron". */
    separator: { type: String as PropType<ArkBreadcrumbSeparator>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkBreadcrumbElement);
    const elRef = ref<HTMLElement | null>(null);

    // Só os itens deste breadcrumb: o ark-navigate borbulha e vem também de ark-button e ark-nav-item.
    const navigateHandler = (event: Event) => {
      const item = event.target as Element;
      if (item.localName === "ark-breadcrumb-item" && item.closest("ark-breadcrumb") === event.currentTarget) {
        emit("ark-navigate", event as CustomEvent);
      }
    };
    onMounted(() => elRef.value?.addEventListener("ark-navigate", navigateHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-navigate", navigateHandler));

    return () =>
      h(
        "ark-breadcrumb",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          label: props.label,
          size: props.size,
          intent: props.intent,
          separator: props.separator,
          theme: props.theme,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default?.()
      );
  }
});

export const ArkBreadcrumbItem = defineComponent({
  name: "ArkBreadcrumbItem",
  inheritAttrs: false,
  props: {
    testid: { type: String, default: undefined },
    /** Destino do link; sem ele o item é só texto. */
    href: { type: String, default: undefined },
    target: { type: String, default: undefined },
    /** Página atual (sem link, `aria-current="page"`). Padrão: a última do breadcrumb. */
    current: { type: Boolean, default: false },
    size: { type: String as PropType<ArkSize>, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkBreadcrumbItemElement);
    return () =>
      h(
        "ark-breadcrumb-item",
        {
          ...attrs,
          testid: props.testid,
          href: props.href,
          target: props.target,
          current: props.current ? "" : undefined,
          size: props.size,
          intent: props.intent
        },
        slots.default?.()
      );
  }
});
