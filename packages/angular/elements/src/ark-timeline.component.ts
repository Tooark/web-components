import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Input, inject } from "@angular/core";
import type { ArkIntent, ArkLang, ArkOrientation, ArkTheme, ArkTimeFormat } from "@tooark/core";
import { ArkTimeline as ArkTimelineElement, ArkTimelineItem as ArkTimelineItemElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-timeline-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-timeline [attr.testid]="testid" [attr.orientation]="orientation" [attr.theme]="theme">
    <ng-content></ng-content>
  </ark-timeline>`
})
export class ArkTimelineComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkTimelineElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-timeline` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkTimelineElement | null {
    return this.host.nativeElement.querySelector<ArkTimelineElement>(":scope > ark-timeline");
  }

  @Input() testid: string | undefined;
  /** `horizontal` põe os itens lado a lado, com a linha entre os marcadores. Padrão: "vertical". */
  @Input() orientation: ArkOrientation | undefined;
  @Input() theme: ArkTheme | undefined;
}

@Component({
  selector: "ark-timeline-item-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  // O item fica direto na coluna da linha do tempo: o wrapper não vira uma caixa em volta dele.
  host: { style: "display: contents" },
  template: `
  <ark-timeline-item
    [attr.testid]="testid"
    [attr.heading]="heading"
    [attr.datetime]="datetime"
    [attr.time-format]="timeFormat"
    [attr.intent]="intent"
    [attr.lang]="lang">
    <ng-content></ng-content>
  </ark-timeline-item>`
})
export class ArkTimelineItemComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkTimelineItemElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-timeline-item` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkTimelineItemElement | null {
    return this.host.nativeElement.querySelector<ArkTimelineItemElement>(":scope > ark-timeline-item");
  }

  @Input() testid: string | undefined;
  /** Título do evento. */
  @Input() heading: string | undefined;
  /** Data e hora do evento (`YYYY-MM-DD[THH:mm]`, local, ou ISO com fuso). */
  @Input() datetime: string | undefined;
  /** Formato da data, como no ark-time. Padrão: "date". */
  @Input() timeFormat: ArkTimeFormat | undefined;
  /** Cor do marcador. Padrão: "neutral". */
  @Input() intent: ArkIntent | undefined;
  @Input() lang: ArkLang | undefined;
}
