import type { ArkLang, ArkSize, ArkTheme } from "@tooark/core";
import { ArkTimer as ArkTimerElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkTimer = defineComponent({
  name: "ArkTimer",
  inheritAttrs: false,
  emits: ["ark-tick", "ark-expire"],
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes. */
    testid: { type: String, default: undefined },
    /** Duração da contagem regressiva: segundos, `mm:ss` ou `hh:mm:ss`. */
    duration: { type: [Number, String] as PropType<number | string>, default: undefined },
    /** Fim da contagem como hora absoluta (ISO). */
    deadline: { type: String, default: undefined },
    running: { type: Boolean, default: false },
    warnAt: { type: Number, default: undefined },
    announceAt: { type: String, default: undefined },
    /** Nome do temporizador. Padrão: a string do idioma. */
    label: { type: String, default: undefined },
    size: { type: String as PropType<ArkSize>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined },
    localeJson: { type: String, default: undefined }
  },
  setup(props, { attrs, emit }) {
    ensureTooarkElementsRegistered(ArkTimerElement);
    const elRef = ref<HTMLElement | null>(null);
    const handlers: Array<[string, (event: Event) => void]> = (["ark-tick", "ark-expire"] as const).map((name) => [
      name,
      (event: Event) => {
        if (event.target === event.currentTarget) emit(name, event as CustomEvent);
      }
    ]);
    onMounted(() => {
      for (const [name, handler] of handlers) elRef.value?.addEventListener(name, handler);
    });
    onBeforeUnmount(() => {
      for (const [name, handler] of handlers) elRef.value?.removeEventListener(name, handler);
    });

    return () =>
      h("ark-timer", {
        ...attrs,
        ref: elRef,
        testid: props.testid,
        duration: props.duration,
        deadline: props.deadline,
        running: props.running ? "" : undefined,
        "warn-at": props.warnAt,
        "announce-at": props.announceAt,
        label: props.label,
        size: props.size,
        theme: props.theme,
        lang: props.lang,
        "locale-json": props.localeJson
      });
  }
});
