// Entry point @tooark/react/chart: o wrapper do ark-chart, fora da entrada principal para que o ECharts (peer do
// @tooark/chart) só entre no app que importa este caminho. Também tipa a tag crua <ark-chart> com as propriedades JS
// (chart-wrapper.tsx). Com o ECharts montado pelo app, a subpath é @tooark/react/chart-core.
import { registerTooarkChart } from "@tooark/chart";
import { createArkChart } from "./chart-wrapper.js";

export type { ArkChartProps } from "./chart-wrapper.js";

/** O wrapper do ark-chart; registra o elemento com o pacote `echarts` inteiro ao montar. */
export const ArkChart = createArkChart(registerTooarkChart);
