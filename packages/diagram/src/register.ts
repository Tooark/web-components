import { ArkDiagram } from "./components";

/**
 * Registra o Custom Element `<ark-diagram>` no navegador.
 * Chame antes de usar o componente em qualquer ambiente (puro, React, Angular, Vue).
 */
export function registerTooarkDiagram(): void {
  // Fora do navegador (SSR) não há registro de elementos: no-op, e o cliente registra na hidratação.
  if (typeof customElements === "undefined") return;
  if (!customElements.get(ArkDiagram.tagName)) {
    customElements.define(ArkDiagram.tagName, ArkDiagram);
  }
}
