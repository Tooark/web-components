import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkBadgeSize, ArkBadgeVariant, ArkIntent, ArkLang, ArkRounded, ArkTheme } from "@tooark/core";
import { ArkBadge as ArkBadgeElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-badge-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-badge
    [attr.testid]="testid"
    [attr.intent]="intent"
    [attr.variant]="variant"
    [attr.size]="size"
    [attr.rounded]="rounded"
    [attr.color]="color"
    [attr.theme]="theme"
    [attr.removable]="removable ? '' : null"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (ark-remove)="removeHandler($event)">
    <ng-content></ng-content>
  </ark-badge>`
})
export class ArkBadgeComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkBadgeElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-badge` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkBadgeElement | null {
    return this.host.nativeElement.querySelector<ArkBadgeElement>(":scope > ark-badge");
  }

  @Input() testid: string | undefined;
  @Input() intent: ArkIntent = "neutral";
  @Input() variant: ArkBadgeVariant = "soft";
  @Input() size: ArkBadgeSize = "md";
  @Input() rounded: ArkRounded = "full";
  @Input() color: string | undefined;
  @Input() theme: ArkTheme = "auto";
  /** Botão de remover no fim, que emite `(arkRemove)`; tirar o badge é do app. */
  @Input() removable = false;
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  @Output() arkRemove = new EventEmitter<CustomEvent>();

  protected removeHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkRemove.emit(event as CustomEvent);
  };
}
