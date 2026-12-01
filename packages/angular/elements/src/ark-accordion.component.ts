import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type {
  ArkAccordionToggleDetail,
  ArkAccordionVariant,
  ArkHeadingLevel,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import {
  ArkAccordion as ArkAccordionElement,
  ArkAccordionItem as ArkAccordionItemElement
} from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-accordion-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-accordion
    [attr.testid]="testid"
    [attr.multiple]="multiple ? '' : null"
    [attr.animated]="animated ? '' : null"
    [attr.variant]="variant"
    [attr.rounded]="rounded"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.heading-level]="headingLevel"
    [attr.theme]="theme"
    (ark-toggle)="toggleHandler($event)">
    <ng-content></ng-content>
  </ark-accordion>`
})
export class ArkAccordionComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkAccordionElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-accordion` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkAccordionElement | null {
    return this.host.nativeElement.querySelector<ArkAccordionElement>(":scope > ark-accordion");
  }

  @Input() testid: string | undefined;
  /** Várias seções abertas ao mesmo tempo. Padrão: uma por vez. */
  @Input() multiple = false;
  /** Anima a altura das seções ao abrir e fechar. Padrão: sem animação. */
  @Input() animated = false;
  /** Moldura: "outline" (borda e cantos) ou "ghost" (só as divisórias). */
  @Input() variant: ArkAccordionVariant | undefined;
  @Input() rounded: ArkRounded | undefined;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  /** Nível do título de cada seção (1 a 6). Padrão: 3. */
  @Input() headingLevel: ArkHeadingLevel | undefined;
  @Input() theme: ArkTheme | undefined;
  /** `ark-toggle` de uma seção deste accordion (as de um accordion aninhado ficam com ele). */
  @Output() arkToggle = new EventEmitter<CustomEvent<ArkAccordionToggleDetail>>();

  // Só as seções deste accordion: o ark-toggle borbulha, vem também de um accordion aninhado e de outros
  // componentes (ark-nav-group, ark-tree).
  protected toggleHandler = (event: Event) => {
    const item = event.target as Element;
    if (item.localName === "ark-accordion-item" && item.closest("ark-accordion") === event.currentTarget) {
      this.arkToggle.emit(event as CustomEvent<ArkAccordionToggleDetail>);
    }
  };
}

// Entre o accordion e a seção: display: contents, para a moldura e as divisórias verem a ark-accordion-item como se
// o wrapper não existisse. O accordion acha as seções por descendência.
@Component({
  selector: "ark-accordion-item-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  host: { style: "display: contents" },
  template: `
  <ark-accordion-item
    [attr.testid]="testid"
    [attr.heading]="heading"
    [attr.open]="open ? '' : null"
    [attr.animated]="animated ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.value]="value"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.heading-level]="headingLevel"
    [attr.theme]="theme"
    (ark-toggle)="toggleHandler($event)">
    <ng-content></ng-content>
  </ark-accordion-item>`
})
export class ArkAccordionItemComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkAccordionItemElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** A `ark-accordion-item` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkAccordionItemElement | null {
    return this.host.nativeElement.querySelector<ArkAccordionItemElement>(":scope > ark-accordion-item");
  }

  @Input() testid: string | undefined;
  /** Texto do cabeçalho, o botão que abre e fecha o painel. */
  @Input() heading: string | undefined;
  @Input() open = false;
  /** Anima a altura ao abrir e fechar; dentro de um accordion vem dele. Padrão: sem animação. */
  @Input() animated = false;
  @Input() disabled = false;
  /** Identificador da seção, devolvido no `detail` do `ark-toggle`. */
  @Input() value: string | undefined;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  @Input() headingLevel: ArkHeadingLevel | undefined;
  @Input() theme: ArkTheme | undefined;
  /** A pessoa abriu ou fechou esta seção (ou ela fechou porque outra abriu, numa por vez). */
  @Output() arkToggle = new EventEmitter<CustomEvent<ArkAccordionToggleDetail>>();

  // Só o desta seção: o de uma seção de um accordion no painel também borbulha até aqui.
  protected toggleHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkToggle.emit(event as CustomEvent<ArkAccordionToggleDetail>);
  };
}
