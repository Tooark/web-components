import { registerTooarkComponents } from "@tooark/web-components";

let isRegistered = false;

/**
 * Registra todos os custom elements uma única vez. A entrada principal o injeta na entrada `elements`, cujos wrappers
 * o chamam no construtor (e não no top-level do módulo): importar o pacote não registra nada, e no servidor, sem
 * `customElements`, a chamada é ignorada e o registro acontece na hidratação do cliente.
 */
export function ensureTooarkComponentsRegistered(): void {
  if (isRegistered) return;
  if (typeof window === "undefined" || typeof customElements === "undefined") return;
  registerTooarkComponents();
  isRegistered = true;
}
