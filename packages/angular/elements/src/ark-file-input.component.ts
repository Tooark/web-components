import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkFileRejectDetail, ArkIntent, ArkLang, ArkRounded, ArkSize, ArkTheme } from "@tooark/core";
import { ArkFileInput as ArkFileInputElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-file-input-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-file-input
    [attr.testid]="testid"
    [attr.accept]="accept"
    [attr.multiple]="multiple ? '' : null"
    [attr.directory]="directory ? '' : null"
    [attr.label]="label"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [attr.helper]="helper"
    [attr.error-message]="errorMessage"
    [attr.announce-error]="announceError ? '' : null"
    [attr.error]="error ? '' : null"
    [attr.disabled]="disabled ? '' : null"
    [attr.required]="required ? '' : null"
    [attr.required-mark]="requiredMark ? '' : null"
    [attr.name]="name"
    [attr.intent]="intent"
    [attr.size]="size"
    [attr.rounded]="rounded"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.strict-accept]="strictAccept ? '' : null"
    [attr.max-size]="maxSize"
    [attr.transient]="transient ? '' : null"
    (change)="onChange($event)"
    (ark-reject)="onReject($event)">
  </ark-file-input>`
})
export class ArkFileInputComponent {
  constructor() {
    ensureTooarkElementsRegistered(ArkFileInputElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-file-input` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkFileInputElement | null {
    return this.host.nativeElement.querySelector<ArkFileInputElement>(":scope > ark-file-input");
  }

  @Input() testid: string | undefined;
  /** Tipos aceitos pelo seletor nativo (accept). */
  @Input() accept: string | undefined;
  /** Aceita vários arquivos; sem ele o drop fica com o primeiro. */
  @Input() multiple = false;
  /** Escolhe uma pasta inteira: o seletor abre em modo pasta e a zona lê as pastas soltas. */
  @Input() directory = false;
  /** Rótulo do campo (label for o input oculto; nomeia o botão junto do texto dele). */
  @Input() label: string | undefined;
  /** Ids dos textos da página que dão o nome ao controle, no lugar do rótulo próprio. */
  @Input() ariaLabelledby: string | undefined;
  /** Ids dos textos da página que descrevem o controle, além da dica ou do erro. */
  @Input() ariaDescribedby: string | undefined;
  @Input() helper: string | undefined;
  /** Mensagem de erro; liga aria-invalid e a borda de erro. */
  @Input() errorMessage: string | undefined;
  /** Fala ao leitor de tela a mensagem de erro que aparece ou muda. */
  @Input() announceError = false;
  /** Estado de erro sem mensagem (borda danger e aria-invalid). */
  @Input() error = false;
  @Input() disabled = false;
  @Input() required = false;
  /** Com `required`, desenha um asterisco no rótulo. */
  @Input() requiredMark = false;
  /** Nome no formulário (input nativo oculto). */
  @Input() name: string | undefined;
  @Input() intent: ArkIntent = "primary";
  @Input() size: ArkSize = "md";
  /** Cantos da zona de soltar. Padrão: "lg". */
  @Input() rounded: ArkRounded | undefined;
  @Input() theme: ArkTheme = "auto";
  @Input() lang: ArkLang | undefined;
  @Input() localeJson: string | undefined;
  /** Arquivos escolhidos ou soltos em detail.files (array de File); com `directory`, detail.paths traz os caminhos. */
  @Output() changed = new EventEmitter<CustomEvent<{ files: File[]; paths?: string[] }>>();
  /** O `accept` vale também para os arquivos soltos. */
  @Input() strictAccept = false;
  /** Tamanho máximo de cada arquivo, em bytes. */
  @Input() maxSize: number | undefined;
  /** Entrega os arquivos no `change` e volta vazio, sem lista própria. */
  @Input() transient = false;
  /** Arquivos recusados por `strict-accept` ou `max-size`, com o motivo, em detail. */
  @Output() arkReject = new EventEmitter<CustomEvent<ArkFileRejectDetail>>();

  onChange(event: Event): void {
    this.changed.emit(event as CustomEvent<{ files: File[]; paths?: string[] }>);
  }

  onReject(event: Event): void {
    this.arkReject.emit(event as CustomEvent<ArkFileRejectDetail>);
  }
}
