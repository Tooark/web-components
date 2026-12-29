import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Input, inject } from "@angular/core";
import type { ArkIntent, ArkLang, ArkProgressVariant, ArkSize, ArkTheme } from "@tooark/core";
import { ArkProgress as ArkProgressElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-progress-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-progress
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.max]="max"
    [attr.indeterminate]="indeterminate ? '' : null"
    [attr.label]="label"
    [attr.show-value]="showValue ? '' : null"
    [attr.intent]="intent"
    [attr.size]="size"
    [attr.variant]="variant"
    [attr.segments]="segments"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson">
  </ark-progress>`
})
export class ArkProgressComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkProgressElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-progress` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkProgressElement | null {
    return this.host.nativeElement.querySelector<ArkProgressElement>(":scope > ark-progress");
  }

  @Input() testid: string | undefined;
  /** Valor atual, de 0 a max. Padrão: 0. */
  @Input() value: number | undefined;
  /** Valor máximo. Padrão: 100. */
  @Input() max: number | undefined;
  /** Segmento em loop no lugar do valor (loader contínuo, isento de movimento reduzido). */
  @Input() indeterminate = false;
  /** Nome acessível: vira o `aria-label` e vence o que o app pôs nele. Padrão: a string `progress` do idioma. */
  @Input() label: string | undefined;
  /** Mostra a porcentagem ao lado do trilho. */
  @Input() showValue = false;
  @Input() intent: ArkIntent = "primary";
  @Input() size: ArkSize = "md";
  /** `ring` desenha um anel com o valor no centro. Padrão: "bar". */
  @Input() variant: ArkProgressVariant | undefined;
  /** Divide a barra em blocos (2 ou mais). */
  @Input() segments: number | undefined;
  @Input() theme: ArkTheme = "auto";
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
}
