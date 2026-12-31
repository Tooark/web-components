import type {
  ArkDrawerCloseReason,
  ArkDrawerMode,
  ArkDrawerSide,
  ArkHeadingLevel,
  ArkLang,
  ArkTheme
} from "@tooark/core";
import { ArkDrawer as ArkDrawerElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkDrawer = defineComponent({
  name: "ArkDrawer",
  inheritAttrs: false,
  emits: ["ark-open", "ark-close", "ark-after-close"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    open: { type: Boolean, default: false },
    side: { type: String as PropType<ArkDrawerSide>, default: "right" },
    mode: { type: String as PropType<ArkDrawerMode>, default: "overlay" },
    size: { type: [String, Number], default: undefined },
    label: { type: String, default: undefined },
    noCloseButton: { type: Boolean, default: false },
    persistent: { type: Boolean, default: false },
    noScrollLock: { type: Boolean, default: false },
    /** Com a gaveta aberta em overlay, o resto da página fica `inert`, também para o leitor de tela. */
    inertOutside: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    /** Nível do título próprio (h1 a h6). Padrão: 2. */
    headingLevel: { type: Number as PropType<ArkHeadingLevel>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkDrawerElement);
    const elRef = ref<HTMLElement | null>(null);

    // Eventos customizados do DOM: ouvidos no elemento, não pelo h(), que não mapeia nomes com hífen.
    // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
    // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
    const openHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-open", event as CustomEvent);
    };
    const closeHandler = (event: Event) => {
      if (event.target === event.currentTarget)
        emit("ark-close", event as CustomEvent<{ reason: ArkDrawerCloseReason }>);
    };
    const afterCloseHandler = (event: Event) => {
      if (event.target === event.currentTarget)
        emit("ark-after-close", event as CustomEvent<{ reason: ArkDrawerCloseReason }>);
    };
    onMounted(() => {
      elRef.value?.addEventListener("ark-open", openHandler);
      elRef.value?.addEventListener("ark-close", closeHandler);
      elRef.value?.addEventListener("ark-after-close", afterCloseHandler);
    });
    onBeforeUnmount(() => {
      elRef.value?.removeEventListener("ark-open", openHandler);
      elRef.value?.removeEventListener("ark-close", closeHandler);
      elRef.value?.removeEventListener("ark-after-close", afterCloseHandler);
    });

    return () =>
      h(
        "ark-drawer",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          open: props.open ? "" : undefined,
          side: props.side,
          mode: props.mode,
          size: props.size,
          label: props.label,
          "no-close-button": props.noCloseButton ? "" : undefined,
          persistent: props.persistent ? "" : undefined,
          "no-scroll-lock": props.noScrollLock ? "" : undefined,
          "inert-outside": props.inertOutside ? "" : undefined,
          theme: props.theme,
          "heading-level": props.headingLevel,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default?.()
      );
  }
});
