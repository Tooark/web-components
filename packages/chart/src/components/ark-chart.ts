// O `<ark-chart>` da entrada principal: a base com o pacote `echarts` inteiro. Definido à mão
// (`customElements.define("ark-chart", ArkChart)`) também desenha, como sempre.
import * as echarts from "echarts";
import type { ArkEChartsLib } from "../types";
import { ArkChartElement } from "./ark-chart-element";

/**
 * Custom Element que renderiza um gráfico ECharts com o pacote `echarts` inteiro. Funciona em projetos puros e nos
 * frameworks (React/Angular/Vue) via DOM nativo; a API está em `ArkChartElement`.
 */
export class ArkChart extends ArkChartElement {
  /** O pacote `echarts` inteiro. */
  static override echarts: ArkEChartsLib | null = echarts;
}

export default ArkChart;
