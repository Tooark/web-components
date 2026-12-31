import {
  type AfterViewInit,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  Input,
  inject,
  type OnChanges
} from "@angular/core";
import type { ArkCodeHighlighter, ArkLang, ArkTheme } from "@tooark/core";
import { ArkCodeBlock as ArkCodeBlockElement } from "@tooark/web-components";
import { ensureTooarkElementsRegistered } from "./register";

@Component({
  selector: "ark-code-block-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-code-block
    [attr.testid]="testid"
    [attr.code]="code"
    [attr.language]="language"
    [attr.filename]="filename"
    [attr.line-numbers]="lineNumbers ? '' : null"
    [attr.highlight-lines]="highlightLines"
    [attr.added-lines]="addedLines"
    [attr.removed-lines]="removedLines"
    [attr.wrap]="wrap ? '' : null"
    [attr.max-height]="maxHeight"
    [attr.copy]="copy ? '' : null"
    [attr.theme]="theme"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"></ark-code-block>`
})
export class ArkCodeBlockComponent implements OnChanges, AfterViewInit {
  constructor() {
    ensureTooarkElementsRegistered(ArkCodeBlockElement);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-code-block` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkCodeBlockElement | null {
    return this.host.nativeElement.querySelector<ArkCodeBlockElement>(":scope > ark-code-block");
  }

  @Input() testid: string | undefined;
  /** O código, como texto (nunca HTML). */
  @Input() code: string | undefined;
  /** Linguagem passada ao `highlight`. */
  @Input() language: string | undefined;
  /** Nome do arquivo, no cabeçalho. */
  @Input() filename: string | undefined;
  @Input() lineNumbers = false;
  /** Linhas destacadas, como "1,3-5". */
  @Input() highlightLines: string | undefined;
  /** Linhas acrescentadas, como "2,5-7". */
  @Input() addedLines: string | undefined;
  /** Linhas removidas, como "1,3-4"; o botão de copiar as deixa de fora. */
  @Input() removedLines: string | undefined;
  @Input() wrap = false;
  /** Altura máxima antes de rolar (comprimento CSS). */
  @Input() maxHeight: string | undefined;
  @Input() copy = false;
  /** Realçador: `(code, language) => trechos` (propriedade JS). */
  @Input() highlight: ArkCodeHighlighter | undefined;
  @Input() theme: ArkTheme = "auto";
  @Input() lang: ArkLang | undefined;
  /** Strings próprias (JSON), por cima do idioma. */
  @Input() localeJson: string | undefined;

  ngOnChanges(): void {
    this.syncHighlight();
  }

  ngAfterViewInit(): void {
    this.syncHighlight();
  }

  // Função, então propriedade, gravada só quando a referência muda (cada gravação redesenha).
  private syncHighlight(): void {
    const el = this.element;
    const next = this.highlight ?? null;
    if (el && el.highlight !== next) el.highlight = next;
  }
}
