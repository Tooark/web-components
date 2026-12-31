import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type {
  ArkComboboxChangeDetail,
  ArkComboboxMode,
  ArkComboboxOption,
  ArkComboboxQueryDetail,
  ArkIntent,
  ArkLang,
  ArkRounded,
  ArkSize,
  ArkTheme
} from "@tooark/core";
import { ArkCombobox as ArkComboboxElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-combobox-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-combobox
    [attr.testid]="testid"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [attr.label]="label"
    [attr.placeholder]="placeholder"
    [attr.options]="optionsStr"
    [attr.value]="value"
    [attr.name]="name"
    [attr.mode]="mode"
    [attr.loading]="loading ? '' : null"
    [attr.clearable]="clearable ? '' : null"
    [attr.size]="size"
    [attr.intent]="intent"
    [attr.theme]="theme"
    [attr.rounded]="rounded"
    [attr.helper]="helper"
    [attr.error]="error ? '' : null"
    [attr.error-message]="errorMessage"
    [attr.announce-error]="announceError ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.required]="required ? '' : null"
    [attr.required-mark]="requiredMark ? '' : null"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    (change)="changeHandler($event)"
    (ark-query)="queryHandler($event)">
    <ng-content></ng-content>
  </ark-combobox>`
})
export class ArkComboboxComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkComboboxElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-combobox` que este wrapper renderiza; `null` antes da view. */
  get element(): ArkComboboxElement | null {
    return this.host.nativeElement.querySelector<ArkComboboxElement>(":scope > ark-combobox");
  }

  @Input() testid: string | undefined;
  /** Nome acessível, repassado ao elemento (o aria-label no wrapper ficaria no host errado). */
  @Input() ariaLabel: string | undefined;
  /** Ids dos textos da página que dão o nome ao controle, no lugar do rótulo próprio. */
  @Input() ariaLabelledby: string | undefined;
  /** Ids dos textos da página que descrevem o controle, além da dica ou do erro. */
  @Input() ariaDescribedby: string | undefined;
  @Input() label: string | undefined;
  @Input() placeholder: string | undefined;
  @Input() options: ArkComboboxOption[] | undefined;
  /** Valor da opção escolhida. */
  @Input() value: string | undefined;
  @Input() name: string | undefined;
  /** `server`: a lista mostra as opções como vêm, sem filtrar (o app busca no `(arkQuery)`). Padrão: "client". */
  @Input() mode: ArkComboboxMode | undefined;
  /** A lista mostra o texto de busca em andamento no lugar das opções. */
  @Input() loading = false;
  /** Botão que limpa a escolha. */
  @Input() clearable = false;
  @Input() size: ArkSize | undefined;
  @Input() intent: ArkIntent | undefined;
  @Input() theme: ArkTheme | undefined;
  @Input() rounded: ArkRounded | undefined;
  @Input() helper: string | undefined;
  @Input() error = false;
  @Input() errorMessage: string | undefined;
  /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
  @Input() announceError = false;
  @Input() disabled = false;
  @Input() required = false;
  /** Com `required`, desenha um asterisco no rótulo. */
  @Input() requiredMark = false;
  @Input() lang: ArkLang | undefined;
  /** JSON com textos do app, trocados chave a chave por cima de qualquer idioma (`custom` parte do inglês). */
  @Input() localeJson: string | undefined;
  @Output() changed = new EventEmitter<CustomEvent<ArkComboboxChangeDetail>>();
  @Output() arkQuery = new EventEmitter<CustomEvent<ArkComboboxQueryDetail>>();

  get optionsStr(): string | null {
    return this.options ? JSON.stringify(this.options) : null;
  }

  protected changeHandler = (event: Event) => {
    this.changed.emit(event as CustomEvent<ArkComboboxChangeDetail>);
  };

  // ark-query borbulha e sai do ark-combobox e do ark-command-palette: só o deste elemento chega ao app.
  protected queryHandler = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    this.arkQuery.emit(event as CustomEvent<ArkComboboxQueryDetail>);
  };
}
