import { type ArkElementClass, registerTooarkElements } from "@tooark/web-components";
import { getCurrentInstance, onMounted } from "vue";

// Registro dos wrappers: cada um define só o próprio elemento (e o que ele cria por dentro). A entrada principal
// (`@tooark/vue`) injeta aqui o registro de todos, que os wrappers fazem desde sempre: com ela importada, o primeiro
// wrapper registra todos os elementos, e uma tag crua na mesma página continua funcionando. Sem ela (só
// `@tooark/vue/elements`), o bundle leva só os elementos dos wrappers usados.

let registerAll: (() => void) | null = null;

/** Uso interno da entrada principal: com ele, os wrappers registram todos os elementos. */
export function setTooarkRegisterAll(register: () => void): void {
  registerAll = register;
}

/**
 * Registra os elementos de um wrapper. Chamado no `setup` do wrapper; sem `customElements`
 * (SSR) a chamada é ignorada e o registro acontece no cliente.
 */
export function ensureTooarkElementsRegistered(...elements: ArkElementClass[]): void {
  if (typeof customElements === "undefined") return;
  const register = (): void => {
    if (registerAll) registerAll();
    else registerTooarkElements(...elements);
  };
  // Hidratação: o Vue compara o HTML do servidor com o que o componente desenha e remove o que não esperava. Registrado
  // agora, o elemento criaria os próprios nós antes dessa comparação, e o Vue os tiraria: o campo ficava sem o <input>.
  // O nó do componente já existir no `setup` é o sinal de que o HTML veio do servidor.
  if (getCurrentInstance()?.vnode.el) onMounted(register);
  else register();
}
