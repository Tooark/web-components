import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkLang, ArkMarkShape, ArkSize, ArkTheme } from "@tooark/core";
import { ArkShapePicker as ArkShapePickerElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-shape-picker-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-shape-picker
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.value]="value"
    [attr.name]="name"
    [defaultValue]="defaultValue"
    [attr.shapes]="shapesAttr"
    [attr.color]="color"
    [attr.label]="label"
    [attr.disabled]="disabled ? '' : null"
    [attr.size]="size"
    [attr.indicator]="indicator ? '' : null"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (change)="onChange($event)">
  </ark-shape-picker>`
})
export class ArkShapePickerComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkShapePickerElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-shape-picker` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkShapePickerElement | null {
    return this.host.nativeElement.querySelector<ArkShapePickerElement>(":scope > ark-shape-picker");
  }

  @Input() testid: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  /** Forma selecionada. */
  @Input() value: ArkMarkShape | undefined;
  /** Nome com que o valor vai ao FormData do formulário. Padrão: fora do formulário. */
  @Input() name: string | undefined;
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
  @Input() defaultValue: string | undefined;
  /** Formas oferecidas, na ordem (ou "all"). Padrão: as dez. */
  @Input() shapes: ArkMarkShape[] | "all" | undefined;
  /** Cor CSS em que as formas são desenhadas. Padrão: a cor do texto ao redor. */
  @Input() color: string | undefined;
  /** Nome acessível do radiogroup: vira o `aria-label` e vence o que o app pôs nele. */
  @Input() label: string | undefined;
  @Input() disabled = false;
  @Input() size: ArkSize = "md";
  /** Contorna a forma escolhida, para a seleção não depender só da cor do fundo. */
  @Input() indicator = false;
  @Input() theme: ArkTheme = "auto";
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  /** Seleção mudou pelo usuário: detail.value é a forma. */
  @Output() changed = new EventEmitter<CustomEvent<{ value: ArkMarkShape }>>();

  get shapesAttr(): string | null {
    if (Array.isArray(this.shapes)) return this.shapes.length > 0 ? this.shapes.join(",") : null;
    return this.shapes ?? null;
  }

  onChange(event: Event): void {
    this.changed.emit(event as CustomEvent<{ value: ArkMarkShape }>);
  }
}
