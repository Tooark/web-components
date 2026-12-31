import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkIntent, ArkOrientation, ArkSize, ArkTheme, ArkToggleVariant } from "@tooark/core";
import { ArkToggle as ArkToggleElement, ArkToggleGroup as ArkToggleGroupElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-toggle-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-toggle
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.pressed]="pressed ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.variant]="variant"
    [attr.intent]="intent"
    [attr.indicator]="indicator ? '' : null"
    [attr.theme]="theme"
    [attr.size]="size"
    [attr.value]="value"
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-toggle>`
})
export class ArkToggleComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkToggleElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-toggle` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkToggleElement | null {
    return this.host.nativeElement.querySelector<ArkToggleElement>(":scope > ark-toggle");
  }

  @Input() testid: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  @Input() pressed = false;
  @Input() disabled = false;
  /** `chip` desenha uma pílula que ganha a cor do intent quando pressionada. Padrão: "default". */
  @Input() variant: ArkToggleVariant | undefined;
  @Input() intent: ArkIntent = "primary";
  /** Contorna o pressionado, para o estado não depender só da cor do fundo. Padrão: o do grupo. */
  @Input() indicator = false;
  @Input() theme: ArkTheme = "auto";
  @Input() size: ArkSize = "md";
  @Input() value: string | undefined;
  @Output() changed = new EventEmitter<CustomEvent<{ pressed: boolean; value: string }>>();

  onChange(event: Event): void {
    // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
    if (event.target === event.currentTarget)
      this.changed.emit(event as CustomEvent<{ pressed: boolean; value: string }>);
  }
}

@Component({
  selector: "ark-toggle-group-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-toggle-group
    [attr.testid]="testid"
    [attr.value]="value"
    [attr.name]="name"
    [defaultValue]="defaultValue"
    [attr.multiple]="multiple ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.orientation]="orientation"
    [attr.variant]="variant"
    [attr.intent]="intent"
    [attr.indicator]="indicator ? '' : null"
    [attr.theme]="theme"
    [attr.size]="size"
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-toggle-group>`
})
export class ArkToggleGroupComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkToggleGroupElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-toggle-group` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkToggleGroupElement | null {
    return this.host.nativeElement.querySelector<ArkToggleGroupElement>(":scope > ark-toggle-group");
  }

  @Input() testid: string | undefined;
  @Input() value: string | undefined;
  /** Nome com que o valor vai ao FormData do formulário. Padrão: fora do formulário. */
  @Input() name: string | undefined;
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
  @Input() defaultValue: string | undefined;
  @Input() multiple = false;
  /** `vertical` empilha os itens numa coluna. Padrão: "horizontal". */
  @Input() orientation: ArkOrientation | undefined;
  /** `chip` troca a faixa de segmentos por pílulas soltas. Padrão: "default". */
  @Input() variant: ArkToggleVariant | undefined;
  @Input() disabled = false;
  @Input() intent: ArkIntent | undefined;
  /** Contorna o item pressionado, para o estado não depender só da cor do fundo; gravado nos itens. */
  @Input() indicator = false;
  @Input() theme: ArkTheme | undefined;
  @Input() size: ArkSize | undefined;
  @Output() changed = new EventEmitter<CustomEvent<{ value?: string; values?: string[] }>>();

  onChange(event: Event): void {
    // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
    if (event.target === event.currentTarget)
      this.changed.emit(event as CustomEvent<{ value?: string; values?: string[] }>);
  }
}
