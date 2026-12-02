// Engine da entrada principal: o `createChart` com o pacote `echarts` inteiro (ou o `echarts` das opções).
import * as echarts from "echarts";
import type { ArkChartOptions } from "../types";
import { type ArkChartInstance, createChartWith } from "./create";

export type { ArkChartInstance } from "./create";
export { resolveChartTheme, resolveTokenColors } from "./create";

/**
 * Cria um gráfico ECharts dentro de `container`.
 *
 * O ECharts exige que o container tenha dimensões definidas (altura/largura)
 * antes do `init` — garanta isso via CSS no elemento que você passar.
 */
export function createChart(container: HTMLElement, options: ArkChartOptions): ArkChartInstance {
  return createChartWith(options.echarts ?? echarts, container, options);
}
