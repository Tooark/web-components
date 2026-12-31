import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, Input, inject } from "@angular/core";
import type {
  ArkAutocapitalize,
  ArkEnterKeyHint,
  ArkIntent,
  ArkRounded,
  ArkSize,
  ArkTextareaResize,
  ArkTheme
} from "@tooark/core";
import { ArkTextarea as ArkTextareaElement } from "@tooark/web-components";
import { FieldValue } from "./field-value";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-textarea-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-textarea
    [attr.testid]="testid"
    [attr.label]="label"
    [attr.placeholder]="placeholder"
    [attr.value]="field.initial"
    [attr.name]="name"
    [attr.rows]="rows"
    [attr.max-rows]="maxRows"
    [attr.autosize]="autosize ? '' : null"
    [attr.monospace]="monospace ? '' : null"
    [attr.resize]="resize"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.rounded]="rounded"
    [attr.helper]="helper"
    [attr.error]="error ? '' : null"
    [attr.error-message]="errorMessage"
    [attr.disabled]="disabled ? '' : null"
    [attr.required]="required ? '' : null"
    [attr.readonly]="readonly ? '' : null"
    [attr.autocomplete]="autocomplete"
    [attr.inputmode]="inputmode"
    [attr.enterkeyhint]="enterkeyhint"
    [attr.autocapitalize]="autocapitalize"
    [attr.autocorrect]="autocorrect"
    [attr.autofocus]="autofocus ? '' : null"
    [attr.maxlength]="maxlength"
    [attr.minlength]="minlength"
    [attr.spellcheck]="spellcheckAttr"
    [attr.wrap]="wrap"
    [attr.aria-label]="ariaLabel">
    <ng-content></ng-content>
  </ark-textarea>`
})
export class ArkTextareaComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkTextareaElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-textarea` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkTextareaElement | null {
    return this.host.nativeElement.querySelector<ArkTextareaElement>(":scope > ark-textarea");
  }

  @Input() testid: string | undefined;
  @Input() label: string | undefined;
  @Input() placeholder: string | undefined;
  @Input() value: string | undefined;
  @Input() name: string | undefined;
  /** Linhas visíveis iniciais. Padrão: 3. */
  @Input() rows: number | undefined;
  /** Teto do `autosize`, em linhas: dali em diante o campo rola. Padrão: sem teto. */
  @Input() maxRows: number | undefined;
  /** Cresce com o conteúdo (field-sizing nativo, fallback por JS). */
  @Input() autosize = false;
  /** Fonte monoespaçada, para código e dados. */
  @Input() monospace = false;
  @Input() resize: ArkTextareaResize = "vertical";
  @Input() size: ArkSize = "md";
  @Input() intent: ArkIntent = "primary";
  @Input() theme: ArkTheme = "auto";
  @Input() rounded: ArkRounded = "lg";
  @Input() helper: string | undefined;
  @Input() error = false;
  @Input() errorMessage: string | undefined;
  @Input() disabled = false;
  @Input() required = false;
  @Input() readonly = false;
  @Input() autocomplete: string | undefined;
  /** O que o teclado do celular obedece, copiado para o campo interno. */
  @Input() inputmode: string | undefined;
  @Input() enterkeyhint: ArkEnterKeyHint | undefined;
  @Input() autocapitalize: ArkAutocapitalize | undefined;
  @Input() autocorrect: "on" | "off" | undefined;
  @Input() autofocus = false;
  @Input() maxlength: number | undefined;
  @Input() minlength: number | undefined;
  @Input() spellcheck: boolean | undefined;
  /** Quebra de linha do valor enviado (soft/hard) ou sem quebra visual (off), como no <textarea>. */
  @Input() wrap: "soft" | "hard" | "off" | undefined;
  @Input() ariaLabel: string | undefined;

  get spellcheckAttr(): string | null {
    return this.spellcheck === undefined ? null : String(this.spellcheck);
  }

  protected readonly field = new FieldValue();

  ngDoCheck(): void {
    this.field.update(this.value, () => this.element);
  }
}
