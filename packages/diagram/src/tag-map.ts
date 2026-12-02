// Tipa document.createElement, querySelector e closest com a classe do elemento (sem cast no consumidor).
import type { ArkDiagram } from "./components";

declare global {
  interface HTMLElementTagNameMap {
    "ark-diagram": ArkDiagram;
  }
}
