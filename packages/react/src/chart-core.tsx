// Entry point @tooark/react/chart-core: o wrapper do ark-chart sem registrar o elemento, para o app que registra o
// <ark-chart> com o ECharts montado por ele (`registerTooarkChart(echarts)` de @tooark/chart/core). Nada daqui importa
// o @tooark/chart como valor, então o pacote `echarts` inteiro não entra no bundle.
import { createArkChart } from "./chart-wrapper.js";

export type { ArkChartProps } from "./chart-wrapper.js";

/** O wrapper do ark-chart, igual ao de @tooark/react/chart, sem o registro. */
export const ArkChart = createArkChart();
