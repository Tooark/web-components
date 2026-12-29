import { setFocusReturn } from "@tooark/core";

/**
 * Registra, ao abrir um menu ou popover e quando o gatilho muda com ele aberto, para onde o foco segue depois dele: o
 * gatilho ou, sem gatilho, quem tem o foco agora. O item que abre um diálogo já sumiu quando o diálogo fecha, e o foco
 * cairia no body.
 */
export function noteReturn(panel: HTMLElement, trigger: HTMLElement | null): void {
  const active = document.activeElement;
  const opener = active instanceof HTMLElement && !panel.contains(active) ? active : null;
  setFocusReturn(panel, trigger ?? opener);
}
