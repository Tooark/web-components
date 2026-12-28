import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkButtonNavigateDetail, ArkCardPadding, ArkHeadingLevel, ArkRounded, ArkTheme } from "@tooark/core";
import { ArkCard as ArkCardElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-card-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-card
    [attr.testid]="testid"
    [attr.heading]="heading"
    [attr.padding]="padding"
    [attr.rounded]="rounded"
    [attr.theme]="theme"
    [attr.heading-level]="headingLevel"
    [attr.wrap-actions]="wrapActions ? '' : null"
    [attr.href]="href"
    [attr.target]="target"
    (ark-navigate)="navigateHandler($event)">
    <ng-content></ng-content>
  </ark-card>`
})
export class ArkCardComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkCardElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-card` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkCardElement | null {
    return this.host.nativeElement.querySelector<ArkCardElement>(":scope > ark-card");
  }

  @Input() testid: string | undefined;
  /** Título (h2) na linha de cima; com ele o filho slot="header" vira a linha seguinte do cabeçalho. */
  @Input() heading: string | undefined;
  /** Espaçamento interno (padding e gap). Padrão: "md". */
  @Input() padding: ArkCardPadding | undefined;
  /** Raio dos cantos. Padrão: "lg". */
  @Input() rounded: ArkRounded | undefined;
  @Input() theme: ArkTheme = "auto";
  /** Nível do título próprio (h1 a h6). Padrão: 2. */
  @Input() headingLevel: ArkHeadingLevel | undefined;
  /** Ações que não cabem quebram em mais linhas, sem esmagar o título. */
  @Input() wrapActions = false;
  /** Endereço de um link próprio esticado sobre o card inteiro; emite `(arkNavigate)`. */
  @Input() href: string | undefined;
  /** `target` do link. */
  @Input() target: string | undefined;
  /** Clique simples no link do card, cancelável: `preventDefault()` e roteie pelo app. */
  @Output() arkNavigate = new EventEmitter<CustomEvent<ArkButtonNavigateDetail>>();

  // Só o do próprio card: o ark-navigate borbulha e vem também de um ark-button ou ark-nav-item dentro dele.
  protected navigateHandler = (event: Event) => {
    if (event.target === event.currentTarget) this.arkNavigate.emit(event as CustomEvent<ArkButtonNavigateDetail>);
  };
}
