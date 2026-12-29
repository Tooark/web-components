import { type ArkElementClass, registerTooarkElements } from "@tooark/web-components";
import { getCurrentInstance, type InjectionKey, inject, onMounted, ssrContextKey } from "vue";

// Registro dos wrappers: cada um define só o próprio elemento (e o que ele cria por dentro). A entrada principal
// (`@tooark/vue`) injeta aqui o registro de todos, que os wrappers fazem desde sempre: com ela importada, o primeiro
// wrapper registra todos os elementos, e uma tag crua na mesma página continua funcionando. Sem ela (só
// `@tooark/vue/elements`), o bundle leva só os elementos dos wrappers usados.

let registerAll: (() => void) | null = null;

/** Atributo que faz o elemento esperar (ver define-element.ts, em @tooark/web-components). */
const DEFER = "defer-hydration";

/** Ligada por `ArkDeferHydration`: no servidor, os wrappers com conteúdo marcam o host para esperar o Vue. */
export const deferHydrationKey: InjectionKey<boolean> = Symbol("ark-defer-hydration");

/** Uso interno da entrada principal: com ele, os wrappers registram todos os elementos. */
export function setTooarkRegisterAll(register: () => void): void {
  registerAll = register;
}

/**
 * Registra os elementos de um wrapper. Chamado no `setup` do wrapper; sem `customElements`
 * (SSR) a chamada é ignorada e o registro acontece no cliente.
 */
export function ensureTooarkElementsRegistered(...elements: ArkElementClass[]): void {
  const instance = getCurrentInstance();
  // Só o servidor marca o host, e só se houver conteúdo: sem ele o Vue não mexe nos filhos, e o elemento já pode se montar.
  // Os wrappers repassam os `attrs` ao host.
  if (instance?.slots.default && inject(ssrContextKey, null) && inject(deferHydrationKey, false)) {
    instance.attrs[DEFER] = "";
  }
  if (typeof customElements === "undefined") return;
  const register = (): void => {
    if (registerAll) registerAll();
    else registerTooarkElements(...elements);
  };
  // Hidratação: o Vue compara o HTML do servidor com o que o componente desenha e remove o que não esperava. Registrado
  // agora, o elemento criaria os próprios nós antes dessa comparação, e o Vue os tiraria: o campo ficava sem o <input>.
  // O nó do componente já existir no `setup` é o sinal de que o HTML veio do servidor. Num trecho que hidrata depois o
  // elemento já está registrado, e só espera se o servidor marcou o host.
  const host = instance?.vnode.el;
  if (host) {
    onMounted(() => {
      if (host instanceof Element) host.removeAttribute(DEFER);
      register();
    });
  } else register();
}
