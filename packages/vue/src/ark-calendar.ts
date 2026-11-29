import type { ArkCalendarEvent, ArkDatepickerLang, ArkIntent, ArkTheme } from "@tooark/core";
import { ArkCalendar as ArkCalendarElement } from "@tooark/web-components";
import { defineComponent, h, onBeforeUnmount, onMounted, type PropType, ref } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { valueProp } from "./value-prop.js";

export const ArkCalendar = defineComponent({
  name: "ArkCalendar",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao elemento principal e sufixado nas partes internas. */
    testid: { type: String, default: undefined },
    /** Idioma das strings; sem ele, o de setArkLocale(), senão "en". */
    lang: { type: String as PropType<ArkDatepickerLang>, default: undefined },
    localeJson: { type: [String, Object], default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: "auto" },
    intent: { type: String as PropType<ArkIntent>, default: "primary" },
    accentColor: { type: String, default: undefined },
    value: { type: String, default: undefined },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    events: { type: Array as PropType<ArkCalendarEvent[]>, default: undefined },
    eventDisplay: { type: String as PropType<"dots" | "count" | "list">, default: undefined }
  },
  emits: ["ark-change"],
  setup(props, { attrs, emit }) {
    ensureTooarkElementsRegistered(ArkCalendarElement);
    const elRef = ref<HTMLElement | null>(null);

    const handler = (e: Event) => {
      emit("ark-change", (e as CustomEvent).detail);
    };

    onMounted(() => elRef.value?.addEventListener("ark-change", handler));
    onBeforeUnmount(() => elRef.value?.removeEventListener("ark-change", handler));

    return () => {
      const localeAttr = props.localeJson
        ? typeof props.localeJson === "string"
          ? props.localeJson
          : JSON.stringify(props.localeJson)
        : undefined;

      return h("ark-calendar", {
        ...attrs,
        testid: props.testid,
        ref: elRef,
        lang: props.lang,
        theme: props.theme,
        intent: props.intent,
        "accent-color": props.accentColor,
        "locale-json": localeAttr,
        ...valueProp(props.value),
        min: props.min,
        max: props.max,
        events: props.events ? JSON.stringify(props.events) : undefined,
        "event-display": props.eventDisplay
      });
    };
  }
});
