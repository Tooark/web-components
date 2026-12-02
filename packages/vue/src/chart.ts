// Entry point @tooark/vue/chart: o wrapper do ark-chart, fora da entrada principal para que o ECharts (peer do
// @tooark/chart) só entre no app que importa este caminho. Com o ECharts montado pelo app, a subpath é
// @tooark/vue/chart-core.
import { registerTooarkChart } from "@tooark/chart";
import { defineArkChart } from "./chart-wrapper.js";

/** O wrapper do ark-chart; registra o elemento com o pacote `echarts` inteiro no setup. */
export const ArkChart = defineArkChart(registerTooarkChart);
