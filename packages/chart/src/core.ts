// Entry point @tooark/chart/core: o mesmo `<ark-chart>` e o mesmo engine, com o ECharts montado pelo app
// (`echarts/core` + `echarts.use([...])`) no lugar do pacote inteiro. Nada aqui importa o `echarts` como valor.
import "./tag-map";

import { ArkChartElement } from "./components/ark-chart-element";
import { type ArkChartInstance, createChartWith } from "./engine/create";
import type { ArkChartCoreOptions, ArkEChartsLib } from "./types";

// Custom Element (a base: o ECharts sai do `echarts` estático da classe registrada)
export { ArkChartElement } from "./components/ark-chart-element";
// Engine
export type { ArkChartInstance } from "./engine/create";
export { resolveChartTheme, resolveTokenColors } from "./engine/create";
export { resolveChartLabels } from "./i18n";
// Tipos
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

/** O `<ark-chart>` que `registerTooarkChart(echarts)` define, com o ECharts dado na chamada. */
class ArkChartCore extends ArkChartElement {}

/**
 * Registra o `<ark-chart>` com o ECharts montado pelo app. Registre nele os gráficos, componentes e renderers que as
 * `option`s usam (o `renderer="svg"` precisa do `SVGRenderer`). Uma nova chamada troca o ECharts dos gráficos que
 * montarem depois; se a tag já estiver definida (pela entrada principal, por exemplo), ela continua como está.
 */
export function registerTooarkChart(echarts: ArkEChartsLib): void {
  ArkChartCore.echarts = echarts;
  // Fora do navegador (SSR) não há registro de elementos: no-op, e o cliente registra na hidratação.
  if (typeof customElements === "undefined") return;
  if (!customElements.get(ArkChartElement.tagName)) customElements.define(ArkChartElement.tagName, ArkChartCore);
}

/**
 * Cria um gráfico dentro de `container` com o ECharts de `options.echarts`. O ECharts exige que o container tenha
 * dimensões definidas (altura/largura) antes do `init`.
 */
export function createChart(container: HTMLElement, options: ArkChartCoreOptions): ArkChartInstance {
  return createChartWith(options.echarts, container, options);
}
