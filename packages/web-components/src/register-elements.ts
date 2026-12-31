import { defineElement } from "./define-element";

// Registro por elemento: com o dist em um arquivo por módulo, uma página que importa só algumas classes leva só elas,
// mas um componente composto cria outros por dentro (o datepicker cria input, calendário e relógio) e um contêiner
// coordena os seus itens (as abas, o menu). Cada classe declara esses elementos em `dependencies`, e esta função os
// define antes dela. `registerTooarkComponents()` continua definindo todos.

/** Classe de um elemento ark-*: o construtor, o nome da tag e os elementos que ele cria por dentro ou coordena. */
export type ArkElementClass = CustomElementConstructor & {
  /** Nome da tag. */
  readonly tagName: string;
  /** Elementos que esta classe cria por dentro ou coordena, definidos antes dela. */
  readonly dependencies?: readonly ArkElementClass[];
  /** Propriedades booleanas que o registro cria no elemento, ou completa com o nome do atributo (`soft-disabled`). */
  readonly booleanProps?: readonly string[];
};

/**
 * Define as classes passadas e, antes de cada uma, as das suas `dependencies` (sem repetir e sem redefinir uma tag já
 * registrada). Sem `customElements` (SSR) não faz nada.
 */
export function registerTooarkElements(...elements: ArkElementClass[]): void {
  if (typeof customElements === "undefined") return;
  const seen = new Set<ArkElementClass>();
  const define = (element: ArkElementClass): void => {
    if (seen.has(element)) return;
    seen.add(element);
    for (const dependency of element.dependencies ?? []) define(dependency);
    defineElement(element);
  };
  for (const element of elements) define(element);
}
