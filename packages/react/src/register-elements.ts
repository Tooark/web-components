import { type ArkElementClass, registerTooarkElements } from "@tooark/web-components";

// Registro dos wrappers: cada um define só o próprio elemento (e o que ele cria por dentro). A entrada principal
// (`@tooark/react`) injeta aqui o registro de todos, que os wrappers fazem desde sempre: com ela importada, o primeiro
// wrapper registra todos os elementos, e uma tag crua na mesma página continua funcionando. Sem ela (só
// `@tooark/react/elements`), o bundle leva só os elementos dos wrappers usados.

let registerAll: (() => void) | null = null;

/** Uso interno da entrada principal: com ele, os wrappers registram todos os elementos. */
export function setTooarkRegisterAll(register: () => void): void {
  registerAll = register;
}

/**
 * Registra os elementos de um wrapper. Chamado no efeito do wrapper, que não roda no servidor; sem `customElements`
 * (SSR) a chamada é ignorada e o registro acontece no cliente.
 */
export function ensureTooarkElementsRegistered(...elements: ArkElementClass[]): void {
  if (typeof customElements === "undefined") return;
  if (registerAll) registerAll();
  else registerTooarkElements(...elements);
}
