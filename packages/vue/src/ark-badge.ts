import type { ArkBadgeSize, ArkBadgeVariant, ArkIntent, ArkLang, ArkRounded, ArkTheme } from "@tooark/core";
import { ArkBadge as ArkBadgeElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkBadge = defineComponent({
  name: "ArkBadge",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    intent: { type: String as PropType<ArkIntent>, default: "neutral" },
    variant: { type: String as PropType<ArkBadgeVariant>, default: "soft" },
    size: { type: String as PropType<ArkBadgeSize>, default: "md" },
    rounded: { type: String as PropType<ArkRounded>, default: "full" },
    color: { type: String, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    /** Botão de remover no fim, que emite `ark-remove`; tirar o badge é do app. */
    removable: { type: Boolean, default: false },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  emits: ["ark-remove"],
  setup(props, { attrs, slots, emit }) {
    ensureTooarkElementsRegistered(ArkBadgeElement);
    const elRef = ref<HTMLElement | null>(null);

    // Evento com hífen: ouvido no elemento, porque o h() não mapeia o nome.
    const removeHandler = (event: Event) => {
      if (event.target === event.currentTarget) emit("ark-remove", event as CustomEvent);
    };
    onMounted(() => elRef.value?.addEventListener("ark-remove", removeHandler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-remove", removeHandler));

    return () =>
      h(
        "ark-badge",
        {
          ...attrs,
          ref: elRef,
          testid: props.testid,
          intent: props.intent,
          variant: props.variant,
          size: props.size,
          rounded: props.rounded,
          color: props.color,
          theme: props.theme,
          removable: props.removable ? "" : undefined,
          lang: props.lang,
          "locale-json": props.localeJson
        },
        slots.default ? slots.default() : []
      );
  }
});
