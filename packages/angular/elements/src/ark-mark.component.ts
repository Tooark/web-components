import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Input, inject } from "@angular/core";
import type { ArkMarkShape, ArkTheme } from "@tooark/core";
import { ArkMark as ArkMarkElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-mark-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-mark
    [attr.testid]="testid"
    [attr.shape]="shape"
    [attr.color]="color"
    [attr.size]="size"
    [attr.label]="label"
    [attr.theme]="theme">
  </ark-mark>`
})
export class ArkMarkComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkMarkElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-mark` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkMarkElement | null {
    return this.host.nativeElement.querySelector<ArkMarkElement>(":scope > ark-mark");
  }

  @Input() testid: string | undefined;
  /** Forma desenhada. Padrão: "circle". */
  @Input() shape: ArkMarkShape = "circle";
  /** Cor CSS da forma. Padrão: a cor do texto ao redor. */
  @Input() color: string | undefined;
  /** Lado do SVG: número em px ou comprimento CSS. Padrão: 16. */
  @Input() size: number | string | undefined;
  /** Nome da marca: vira o `aria-label` e vence o que o app pôs nele. Sem nome ela é decorativa (aria-hidden). */
  @Input() label: string | undefined;
  @Input() theme: ArkTheme = "auto";
}
