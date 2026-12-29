import type { ArkDatepickerLang, ArkSchedulerEvent, ArkSchedulerStyleOptions } from "@tooark/core";
import { ArkScheduler as ArkSchedulerElement } from "@tooark/web-components";
import type React from "react";
import { forwardRef, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { useArkHost } from "./use-ark-host.js";
import { useForwardedRef } from "./use-forwarded-ref.js";

export type ArkSchedulerProps = ArkDomProps<
  ArkSchedulerStyleOptions & {
    lang?: ArkDatepickerLang;
    /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
    localeJson?: string;
    className?: string;
    onEventClick?: (detail: { event: ArkSchedulerEvent; id: string | null }) => void;
    onSlotClick?: (detail: { start: string; end: string; allDay: boolean }) => void;
    onViewChange?: (detail: { view: string }) => void;
    onRangeChange?: (detail: { start: string; end: string; view: string }) => void;
  }
>;

export const ArkScheduler = forwardRef<ArkSchedulerElement, ArkSchedulerProps>(
  function ArkScheduler(props, forwardedRef): React.JSX.Element {
    const {
      className,
      events,
      hourStart,
      hourEnd,
      slotMinutes,
      hoursFormat,
      localeJson,
      onEventClick,
      onSlotClick,
      onViewChange,
      onRangeChange,
      ...rest
    } = props;
    const [ref, setRef] = useForwardedRef<ArkSchedulerElement>(forwardedRef);

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkSchedulerElement);
    }, []);

    useEffect(() => {
      const el = ref.current;
      if (!el) return;

      const handlers: Array<[string, EventListener]> = [];
      function bind<T>(name: string, handler?: (detail: T) => void): void {
        if (!handler) return;
        const listener: EventListener = (event) => handler((event as CustomEvent<T>).detail);
        el!.addEventListener(name, listener);
        handlers.push([name, listener]);
      }

      bind("ark-event-click", onEventClick);
      bind("ark-slot-click", onSlotClick);
      bind("ark-view-change", onViewChange);
      bind("ark-range-change", onRangeChange);

      return () => {
        for (const [name, listener] of handlers) {
          el.removeEventListener(name, listener);
        }
      };
    }, [ref, onEventClick, onSlotClick, onViewChange, onRangeChange]);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: setRef,
      class: className,
      events: events ? JSON.stringify(events) : undefined,
      "hour-start": hourStart !== undefined ? String(hourStart) : undefined,
      "hour-end": hourEnd !== undefined ? String(hourEnd) : undefined,
      "slot-minutes": slotMinutes !== undefined ? String(slotMinutes) : undefined,
      "hours-format": hoursFormat,
      "locale-json": localeJson
    };

    return useArkHost("ark-scheduler", attrs);
  }
);
