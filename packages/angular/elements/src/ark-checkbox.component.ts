import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkChoiceVariant, ArkIntent, ArkSize, ArkTheme } from "@tooark/core";
import { ArkCheckbox as ArkCheckboxElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-checkbox-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-checkbox
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [attr.checked]="checked ? '' : null"
    [attr.indeterminate]="indeterminate ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.size]="size"
    [attr.variant]="variant"
    [attr.name]="name"
    [defaultChecked]="defaultChecked"
    [attr.value]="value"
    [attr.label]="label"
    [attr.helper]="helper"
    [attr.required]="required ? '' : null"
    [attr.required-mark]="requiredMark ? '' : null"
    [attr.error]="error ? '' : null"
    [attr.error-message]="errorMessage"
    [attr.announce-error]="announceError ? '' : null"
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-checkbox>`
})
export class ArkCheckboxComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkCheckboxElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-checkbox` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkCheckboxElement | null {
    return this.host.nativeElement.querySelector<ArkCheckboxElement>(":scope > ark-checkbox");
  }

  @Input() testid: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  /** Ids dos textos da página que dão o nome ao controle, no lugar do rótulo próprio. */
  @Input() ariaLabelledby: string | undefined;
  /** Ids dos textos da página que descrevem o controle, além da dica ou do erro. */
  @Input() ariaDescribedby: string | undefined;
  @Input() checked = false;
  /** Estado misto (aria-checked="mixed", traço); o próximo clique o limpa. */
  @Input() indeterminate = false;
  @Input() disabled = false;
  @Input() intent: ArkIntent = "primary";
  @Input() theme: ArkTheme = "auto";
  @Input() size: ArkSize = "md";
  /** `card`: um cartão com borda, marcado pelo intent, com o `helper` como descrição. */
  @Input() variant: ArkChoiceVariant | undefined;
  /** Nome no formulário (submete `value` quando marcado). */
  @Input() name: string | undefined;
  /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. */
  @Input() defaultChecked: boolean | undefined;
  /** Valor submetido quando marcado. Padrão: "on". */
  @Input() value: string | undefined;
  /** Rótulo próprio (<label for>); sem ele use aria-label ou o conteúdo projetado como rótulo livre. */
  @Input() label: string | undefined;
  /** Dica abaixo do rótulo, ligada ao controle por aria-describedby. */
  @Input() helper: string | undefined;
  /** O envio do formulário para na caixa desmarcada. */
  @Input() required = false;
  /** Com `required`, desenha um asterisco no rótulo. */
  @Input() requiredMark = false;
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
