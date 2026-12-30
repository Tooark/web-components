import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkChoiceVariant, ArkIntent, ArkOrientation, ArkSize, ArkTheme } from "@tooark/core";
import { ArkRadio as ArkRadioElement, ArkRadioGroup as ArkRadioGroupElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-radio-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-radio
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [attr.checked]="checked ? '' : null"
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
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-radio>`
})
export class ArkRadioComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkRadioElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-radio` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkRadioElement | null {
    return this.host.nativeElement.querySelector<ArkRadioElement>(":scope > ark-radio");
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
  @Input() intent: ArkIntent = "primary";
  @Input() theme: ArkTheme = "auto";
  @Input() size: ArkSize = "md";
  /** `card`: um cartão com borda, marcado pelo intent, com o `helper` como descrição. */
  @Input() variant: ArkChoiceVariant | undefined;
  /** Nome do grupo: agrupa no formulário e para setas/roving tabindex. */
  @Input() name: string | undefined;
  /** Estado que um `reset` do formulário devolve; sem ela, o `checked` do primeiro connect. */
  @Input() defaultChecked: boolean | undefined;
  /** Valor submetido e publicado em `change` quando marcado. Padrão: "on". */
  @Input() value: string | undefined;
  /** Rótulo próprio (<label for>); sem ele use aria-label ou o conteúdo projetado como rótulo livre. */
  @Input() label: string | undefined;
  /** Dica abaixo do rótulo, ligada ao controle por aria-describedby. */
  @Input() helper: string | undefined;
  /** Dispara só no radio que ganhou a marca. */
  @Output() changed = new EventEmitter<CustomEvent<{ value: string }>>();

  onChange(event: Event): void {
    // `change` borbulha: o de um campo no conteúdo do app não é deste elemento.
    if (event.target === event.currentTarget) this.changed.emit(event as CustomEvent<{ value: string }>);
  }
}

@Component({
  selector: "ark-radio-group-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-radio-group
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [attr.value]="value"
    [attr.name]="name"
    [defaultValue]="defaultValue"
    [attr.label]="label"
    [attr.helper]="helper"
    [attr.error]="error ? '' : null"
    [attr.error-message]="errorMessage"
    [attr.announce-error]="announceError ? '' : null"
    [attr.orientation]="orientation"
    [attr.required]="required ? '' : null"
    [attr.required-mark]="requiredMark ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.intent]="intent"
    [attr.size]="size"
    [attr.variant]="variant"
    [attr.theme]="theme"
    (change)="onChange($event)">
    <ng-content></ng-content>
  </ark-radio-group>`
})
export class ArkRadioGroupComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkRadioGroupElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-radio-group` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkRadioGroupElement | null {
    return this.host.nativeElement.querySelector<ArkRadioGroupElement>(":scope > ark-radio-group");
  }

  @Input() testid: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  /** Ids dos textos da página que dão o nome ao controle, no lugar do rótulo próprio. */
  @Input() ariaLabelledby: string | undefined;
  /** Ids dos textos da página que descrevem o controle, além da dica ou do erro. */
  @Input() ariaDescribedby: string | undefined;
  /** O `value` do rádio marcado; atribuído, marca o rádio desse valor, e vazio desmarca todos. */
  @Input() value: string | undefined;
  /** `name` gravado em cada rádio, para o formulário. */
  @Input() name: string | undefined;
  /** Valor que um `reset` do formulário devolve; sem ela, o `value` do primeiro connect. */
  @Input() defaultValue: string | undefined;
  /** Legenda própria do grupo. */
  @Input() label: string | undefined;
  @Input() helper: string | undefined;
  /** Marca o grupo como inválido, com ou sem mensagem. */
  @Input() error = false;
  @Input() errorMessage: string | undefined;
  /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
  @Input() announceError = false;
  /** Direção da lista. Padrão: "vertical". */
  @Input() orientation: ArkOrientation | undefined;
  @Input() required = false;
  /** Com `required`, desenha um asterisco no rótulo. */
  @Input() requiredMark = false;
  @Input() disabled = false;
  // Sem padrão: só o que o app der ao grupo é gravado nos rádios.
  @Input() intent: ArkIntent | undefined;
  @Input() size: ArkSize | undefined;
  /** `card`: um cartão com borda, marcado pelo intent, com o `helper` como descrição. */
  @Input() variant: ArkChoiceVariant | undefined;
  @Input() theme: ArkTheme | undefined;
  /** Um só por mudança, do grupo, com o `value` do rádio que ganhou a marca. */
  @Output() changed = new EventEmitter<CustomEvent<{ value: string }>>();

  // O grupo para o `change` dos rádios e publica o próprio: só o dele (target no host) é reemitido.
  onChange(event: Event): void {
    if (event.target === event.currentTarget) this.changed.emit(event as CustomEvent<{ value: string }>);
  }
}
