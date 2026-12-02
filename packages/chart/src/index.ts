// Entry point for the chart package
import "./tag-map";

// Custom Element (o `ArkChart`, com o pacote `echarts` inteiro, sobre a base que a entrada `core` também exporta)
export { ArkChart } from "./components";
export { ArkChartElement } from "./components/ark-chart-element";

// Tipos
// Engine imperativo (uso avançado / sem Custom Element)
export type { ArkChartInstance } from "./engine";
export { createChart, resolveChartTheme, resolveTokenColors } from "./engine";
export { resolveChartLabels } from "./i18n";
export { registerTooarkChart } from "./register";
export type {
  ArkChartCoreOptions,
  ArkChartLabels,
  ArkChartLang,
  ArkChartOptions,
  ArkChartPalette,
  ArkChartRenderer,
  ArkChartTable,
  ArkChartTheme,
  ArkChartType,
  ArkEChartsLib,
  ArkTokenColorOptions,
  EChartsOption
} from "./types";
