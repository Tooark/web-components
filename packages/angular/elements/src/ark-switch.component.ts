import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { ArkSwitch as ArkSwitchElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-switch-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-switch
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [attr.checked]="checked ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.labels]="labels ? '' : null"
    [attr.icons]="icons ? '' : null"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.size]="size"
    [attr.color]="color"
    [attr.name]="name"
    [defaultChecked]="defaultChecked"
    [attr.value]="value"
    [attr.label]="label"
    [attr.label-on]="labelOn"
    [attr.label-off]="labelOff"
    [attr.label-position]="labelPosition"
    [attr.helper]="helper"
    [attr.required]="required ? '' : null"
    [attr.error]="error ? '' : null"
    [attr.error-message]="errorMessage"
    [attr.announce-error]="announceError ? '' : null"
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-switch>`
})
export class ArkSwitchComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkSwitchElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-switch` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkSwitchElement | null {
    return this.host.nativeElement.querySelector<ArkSwitchElement>(":scope > ark-switch");
  }

  @Input() testid: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  /** Ids dos textos da página que dão o nome ao controle, no lugar do rótulo próprio. */
  @Input() ariaLabelledby: string | undefined;
  /** Ids dos textos da página que descrevem o controle, além da dica ou do erro. */
  @Input() ariaDescribedby: string | undefined;
  @Input() checked = false;
  @Input() disabled = false;
  @Input() labels = false;
  @Input() icons = false;
  @Input() intent: ArkIntent = "primary";
  @Input() theme: ArkTheme = "auto";
  @Input() size: ArkSize = "md";
  @Input() color: string | undefined;
  @Input() name: string | undefined;
  /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. */
  @Input() defaultChecked: boolean | undefined;
  @Input() value: string | undefined;
  @Input() label: string | undefined;
  @Input() labelOn: string | undefined;
  @Input() labelOff: string | undefined;
  /** Lado do rótulo visível (o conteúdo projetado) em relação ao trilho: "start" põe o texto antes. Padrão: "end". */
  @Input() labelPosition: "start" | "end" | undefined;
  /** Dica abaixo do rótulo, que descreve o trilho por aria-describedby. */
  @Input() helper: string | undefined;
  /** O envio do formulário para no interruptor desligado. */
  @Input() required = false;
  @Input() error = false;
  /** Mensagem de erro, no lugar do `helper`. */
  @Input() errorMessage: string | undefined;
  /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
  @Input() announceError = false;
  @Output() changed = new EventEmitter<CustomEvent<{ checked: boolean }>>();

  onChange(event: Event): void {
    // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
    if (event.target === event.currentTarget) this.changed.emit(event as CustomEvent<{ checked: boolean }>);
  }
}
