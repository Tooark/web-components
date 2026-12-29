import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, EventEmitter, Input, inject, Output } from "@angular/core";
import type { ArkChart as ArkChartElement, EChartsOption } from "@tooark/chart";

// Entry point @tooark/angular/chart-core: o wrapper do ark-chart sem registrar o elemento, para o app que registra o
// <ark-chart> com o ECharts montado por ele (`registerTooarkChart(echarts)` de @tooark/chart/core). Só tipos do
// @tooark/chart aqui, então o pacote `echarts` inteiro não entra no bundle. O de @tooark/angular/chart estende este e
// registra com o pacote inteiro.
@Component({
  selector: "ark-chart-wrapper",
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
  <ark-chart
    [attr.testid]="testid"
    [attr.theme]="theme"
    [attr.palette]="palette"
    [attr.renderer]="renderer"
    [attr.height]="height"
    [attr.auto-resize]="autoResize === false ? 'false' : null"
    [attr.table]="table"
    [attr.lang]="lang"
    [attr.locale-json]="localeJson"
    [attr.aria-label]="ariaLabel"
    [attr.aria-labelledby]="ariaLabelledby"
    [attr.aria-describedby]="ariaDescribedby"
    [option]="option"
    (ark-chart-click)="clickHandler($event)"></ark-chart>`
})
export class ArkChartComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** O `ark-chart` que este wrapper renderiza, com os métodos e propriedades do elemento; `null` antes da view. */
  get element(): ArkChartElement | null {
    return this.host.nativeElement.querySelector<ArkChartElement>(":scope > ark-chart");
  }

  @Input() testid: string | undefined;
  /** Opções nativas do ECharts, pela propriedade (só com referência nova; cada uma re-renderiza com notMerge). */
  @Input() option: EChartsOption | null = null;
  /** auto (segue o color-scheme da página), light ou dark. Padrão: "auto". */
  @Input() theme: "auto" | "light" | "dark" | undefined;
  /** default ou tokens (cores dos tokens `--ark-color-*`, @tooark/chart 1.7+). Padrão: "default". */
  @Input() palette: "default" | "tokens" | undefined;
  @Input() renderer: "canvas" | "svg" | undefined;
  /** Altura (comprimento CSS). Padrão: "320px". */
  @Input() height: string | undefined;
  /** false desliga o redimensionamento junto com o contêiner. Padrão: true. */
  @Input() autoResize: boolean | undefined;
  /** Tabela de dados lida da `option`: sr-only ou visible (@tooark/chart 1.12+). Padrão: sem tabela. */
  @Input() table: "sr-only" | "visible" | undefined;
  /** Idioma dos textos da tabela (`en`, `pt`, `es`, com ou sem região, ou `custom`). */
  @Input() lang: string | undefined;
  /** JSON com os textos da tabela, trocados chave a chave por cima do idioma do `lang`. */
  @Input() localeJson: string | undefined;
  /** Nome do gráfico (`role="img"`, ou `role="figure"` com a tabela). */
  @Input() ariaLabel: string | undefined;
  /** Id do texto da página que dá nome ao gráfico, no lugar de `ariaLabel`. */
  @Input() ariaLabelledby: string | undefined;
  /** Id do texto que descreve o gráfico, no lugar da descrição do ECharts (`option.aria`). */
  @Input() ariaDescribedby: string | undefined;
  /** Clique numa série, com os params nativos do ECharts em `detail`. */
  @Output() chartClick = new EventEmitter<CustomEvent>();

  protected clickHandler = (event: Event) => this.chartClick.emit(event as CustomEvent);
}
