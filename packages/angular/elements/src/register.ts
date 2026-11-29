import { type ArkElementClass, registerTooarkElements } from "@tooark/web-components";

// Registro dos wrappers desta entrada: cada um define só o próprio elemento (e o que ele cria por dentro). A entrada
// principal (`@tooark/angular`) injeta aqui o registro de todos, que os wrappers fazem desde sempre: com ela importada,
// o primeiro wrapper registra todos os elementos, e uma tag crua na mesma página continua funcionando.

let registerAll: (() => void) | null = null;

/** Uso interno da entrada principal: com ele, os wrappers registram todos os elementos. */
export function setTooarkRegisterAll(register: () => void): void {
  registerAll = register;
}

/**
 * Registra os elementos de um wrapper. Chamado no construtor (e não no top-level do módulo), para importar o pacote
 * não ter efeito colateral e para funcionar em SSR, onde não há `customElements`.
 */
export function ensureTooarkElementsRegistered(...elements: ArkElementClass[]): void {
  if (typeof window === "undefined" || typeof customElements === "undefined") return;
  if (registerAll) registerAll();
  else registerTooarkElements(...elements);
}
