import type { ArkLang, ArkTimelineItemStyleOptions, ArkTimelineStyleOptions } from "@tooark/core";
import { ArkTimeline as ArkTimelineElement, ArkTimelineItem as ArkTimelineItemElement } from "@tooark/web-components";
import React, { createElement, forwardRef, type PropsWithChildren, useEffect } from "react";
import { type ArkDomProps, domAttrs } from "./dom-props.js";
import { ensureTooarkElementsRegistered } from "./register-elements.js";
import { textChild } from "./text-child.js";

export type ArkTimelineProps = PropsWithChildren<
  ArkDomProps<
    ArkTimelineStyleOptions & {
      className?: string;
    }
  >
>;

export const ArkTimeline = forwardRef<ArkTimelineElement, ArkTimelineProps>(
  function ArkTimeline(props, forwardedRef): React.JSX.Element {
    const { children, className, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTimelineElement);
    }, []);

    const attrs: Record<string, unknown> = { ...domAttrs(rest), ref: forwardedRef, class: className };
    return createElement("ark-timeline", attrs, textChild(children));
  }
);

export type ArkTimelineItemProps = PropsWithChildren<
  ArkDomProps<
    ArkTimelineItemStyleOptions & {
      /** Título do evento. */
      heading?: string;
      /** Data e hora do evento (`YYYY-MM-DD[THH:mm]`, local, ou ISO com fuso). */
      datetime?: string;
      /** Idioma da data. Padrão: o de setArkLocale(), ou "en". */
      lang?: ArkLang;
      className?: string;
    }
  >
>;

export const ArkTimelineItem = forwardRef<ArkTimelineItemElement, ArkTimelineItemProps>(
  function ArkTimelineItem(props, forwardedRef): React.JSX.Element {
    const { children, className, timeFormat, ...rest } = props;

    useEffect(() => {
      ensureTooarkElementsRegistered(ArkTimelineItemElement);
    }, []);

    const attrs: Record<string, unknown> = {
      ...domAttrs(rest),
      ref: forwardedRef,
      class: className,
      "time-format": timeFormat
    };
    return createElement("ark-timeline-item", attrs, textChild(children));
  }
);
