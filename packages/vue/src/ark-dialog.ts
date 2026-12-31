import type { ArkDialogCloseReason, ArkDialogSize, ArkHeadingLevel, ArkLang, ArkTheme } from "@tooark/core";
import { ArkDialog as ArkDialogElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkDialog = defineComponent({
  name: "ArkDialog",
  inheritAttrs: false,
  emits: ["ark-open", "ark-close", "ark-after-close"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    open: { type: Boolean, default: false },
    label: { type: String, default: undefined },
    noCloseButton: { type: Boolean, default: false },
    persistent: { type: Boolean, default: false },
    noScrollLock: { type: Boolean, default: false },
    /** Com o diálogo aberto, o resto da página fica `inert`, também para o leitor de tela. */
    inertOutside: { type: Boolean, default: false },
    size: { type: String as PropType<ArkDialogSize>, default: "md" },
    width: { type: [String, Number], default: undefined },
    height: { type: [String, Number], default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    /** Nível do título próprio (h1 a h6). Padrão: 2. */
    headingLevel: { type: Number as PropType<ArkHeadingLevel>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkDialogElement);
    const elRef = ref<HTMLElement | null>(null);

    // Eventos customizados do DOM: ouvidos no elemento, não pelo h(), que não mapeia nomes com hífen.
    // ark-open e ark-close borbulham: só os deste elemento chegam ao app. Os de um overlay de dentro chegavam também
    // (um ark-menu que fechava dentro de um diálogo chamava o onClose do diálogo).
    const openHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-open", event as CustomEvent);
    };
    const closeHandler = (event: Event) => {
      if (event.target === event.currentTarget)
        emit("ark-close", event as CustomEvent<{ reason: ArkDialogCloseReason }>);
    };
    const afterCloseHandler = (event: Event) => {
      if (event.target === event.currentTarget)
        emit("ark-after-close", event as CustomEvent<{ reason: ArkDialogCloseReason }>);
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
        "ark-dialog",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          open: props.open ? "" : undefined,
          label: props.label,
          "no-close-button": props.noCloseButton ? "" : undefined,
          persistent: props.persistent ? "" : undefined,
          "no-scroll-lock": props.noScrollLock ? "" : undefined,
          "inert-outside": props.inertOutside ? "" : undefined,
          size: props.size,
          width: props.width,
          height: props.height,
          theme: props.theme,
          "heading-level": props.headingLevel,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default?.()
      );
  }
});
