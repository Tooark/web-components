import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { ArkChartComponent as ArkChartCoreComponent } from "@tooark/angular/chart-core";
import { registerTooarkChart } from "@tooark/chart";

// Entry point @tooark/angular/chart: fora da entrada principal para que o ECharts (peer do @tooark/chart) só entre no
// app que importa este caminho. É o componente de @tooark/angular/chart-core (entradas, saída e `element` herdados)
// mais o registro do elemento com o pacote `echarts` inteiro. O template repete o de lá: o compilador do Angular só lê
// um template literal.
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
export class ArkChartComponent extends ArkChartCoreComponent {
  constructor() {
    super();
    registerTooarkChart();
  }
}
