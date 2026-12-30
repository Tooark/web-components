import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkIntent, ArkOtpType, ArkSize, ArkTheme } from "@tooark/core";
import { ArkOtpInput as ArkOtpInputElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

// `(input)` e `(change)` no wrapper são os nativos do campo, que borbulham até o host do wrapper.
@Component({
  selector: "ark-otp-input-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-otp-input
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.length]="length"
    [attr.rows]="rows"
    [attr.type]="type"
    [attr.label]="label"
    [attr.name]="name"
    [attr.disabled]="disabled ? '' : null"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.aria-label]="ariaLabel"
    (ark-complete)="completeHandler($event)"></ark-otp-input>`
})
export class ArkOtpInputComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkOtpInputElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-otp-input` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkOtpInputElement | null {
    return this.host.nativeElement.querySelector<ArkOtpInputElement>(":scope > ark-otp-input");
  }

  @Input() testid: string | undefined;
  /** O código. */
  @Input() value: string | undefined;
  /** Quantidade de caracteres. Padrão: 6. */
  @Input() length: number | undefined;
  /** Máximo de linhas em que as caixas se distribuem; "auto" quebra só onde não cabem. Padrão: 1. */
  @Input() rows: number | "auto" | undefined;
  @Input() type: ArkOtpType | undefined;
  /** Rótulo visível do campo. */
  @Input() label: string | undefined;
  @Input() name: string | undefined;
  @Input() disabled = false;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() ariaLabel: string | undefined;
  @Output() arkComplete = new EventEmitter<CustomEvent<{ value: string }>>();

  protected completeHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkComplete.emit(event as CustomEvent<{ value: string }>);
  };
}
