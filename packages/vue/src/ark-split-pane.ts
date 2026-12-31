import type { ArkLang, ArkSplitPaneDirection, ArkTheme } from "@tooark/core";
import { ArkSplitPane as ArkSplitPaneElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkSplitPane = defineComponent({
  name: "ArkSplitPane",
  inheritAttrs: false,
  emits: ["ark-resize"],
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    direction: { type: String as PropType<ArkSplitPaneDirection>, default: "horizontal" },
    /** Largura do componente, em px, abaixo da qual os painéis se empilham, com os mesmos `sizes`. */
    breakpoint: { type: Number, default: undefined },
    sizes: { type: Array as PropType<number[]>, default: undefined },
    /** Dois botões em cada alça, para mudar o tamanho com toques, sem arrastar. */
    stepButtons: { type: Boolean, default: false },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkSplitPaneElement);
    const elRef = ref<HTMLElement | null>(null);

    // Evento customizado do DOM: ouvido no elemento, não pelo h(), que não mapeia nomes com hífen.
    // Só o ark-resize deste elemento: o evento borbulha, e o de outro split-pane dentro de um painel chegava aqui com
    // os tamanhos do de dentro.
    const resizeHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-resize", event as CustomEvent<{ sizes: number[] }>);
    };
    onMounted(() => elRef.value?.addEventListener("ark-resize", resizeHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-resize", resizeHandler));

    return () =>
      h(
        "ark-split-pane",
        {
          ...attrs,
          testid: props.testid,
          ref: elRef,
          direction: props.direction,
          breakpoint: props.breakpoint,
          sizes: props.sizes ? props.sizes.join(",") : undefined,
          "step-buttons": props.stepButtons ? "" : undefined,
          theme: props.theme,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default?.()
      );
  }
});
