import type { ArkIntent, ArkLang, ArkOrientation, ArkTheme, ArkTimeFormat } from "@tooark/core";
import { ArkTimeline as ArkTimelineElement, ArkTimelineItem as ArkTimelineItemElement } from "@tooark/web-components";
import { defineComponent, h, type PropType } from "vue";
import { ensureTooarkElementsRegistered } from "./register-elements.js";

export const ArkTimeline = defineComponent({
  name: "ArkTimeline",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao host. */
    testid: { type: String, default: undefined },
    /** `horizontal` põe os itens lado a lado, com a linha entre os marcadores. Padrão: "vertical". */
    orientation: { type: String as PropType<ArkOrientation>, default: undefined },
    theme: { type: String as PropType<ArkTheme>, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkTimelineElement);
    return () =>
      h(
        "ark-timeline",
        { ...attrs, testid: props.testid, orientation: props.orientation, theme: props.theme },
        slots.default ? slots.default() : []
      );
  }
});

export const ArkTimelineItem = defineComponent({
  name: "ArkTimelineItem",
  inheritAttrs: false,
  props: {
    /** Propagado como data-testid ao host e sufixado nas partes. */
    testid: { type: String, default: undefined },
    /** Título do evento. */
    heading: { type: String, default: undefined },
    /** Data e hora do evento (`YYYY-MM-DD[THH:mm]`, local, ou ISO com fuso). */
    datetime: { type: String, default: undefined },
    /** Formato da data, como no ark-time. Padrão: "date". */
    timeFormat: { type: String as PropType<ArkTimeFormat>, default: undefined },
    /** Cor do marcador. Padrão: "neutral". */
    intent: { type: String as PropType<ArkIntent>, default: undefined },
    lang: { type: String as PropType<ArkLang>, default: undefined }
  },
  setup(props, { attrs, slots }) {
    ensureTooarkElementsRegistered(ArkTimelineItemElement);
    return () =>
      h(
        "ark-timeline-item",
        {
          ...attrs,
          testid: props.testid,
          heading: props.heading,
          datetime: props.datetime,
          "time-format": props.timeFormat,
          intent: props.intent,
          lang: props.lang
        },
        slots.default ? slots.default() : []
      );
  }
});
