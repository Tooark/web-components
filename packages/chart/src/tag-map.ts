// Tipa document.createElement, querySelector e closest com a classe do elemento (sem cast no consumidor). A base,
// e não o `ArkChart`, porque as duas entradas registram a mesma tag: a principal com o pacote inteiro, a `core` com o
// ECharts do app.
import type { ArkChartElement } from "./components/ark-chart-element";

declare global {
  interface HTMLElementTagNameMap {
    "ark-chart": ArkChartElement;
  }
}
