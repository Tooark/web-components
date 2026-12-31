import { coerceBooleanAttr } from "@tooark/core";
import type { ArkElementClass } from "./register-elements";

// Um framework grava a prop como propriedade quando a acha no elemento (`key in el`). Sem ela, o Vue escreve `false` como
// o texto "false", que liga o atributo, e o Angular cria uma propriedade solta, que ninguém lê. Cada classe lista em
// `booleanProps` as que o registro cria, e dá o tipo delas com `declare`. Ficam de fora os atributos ligados por padrão
// (`show-dots`): numa propriedade booleana o Vue troca a prop ausente por `false`, e eles sairiam desligados.

/** Um par de `get` e `set` que lê e escreve no próprio elemento. */
type Accessor = { get(): unknown; set(value: unknown): void } & ThisType<HTMLElement & Record<string, unknown>>;

/** Cria a propriedade, se a classe ainda não a tem. */
function define(prototype: object, name: string, accessor: Accessor): void {
  if (!(name in prototype)) Object.defineProperty(prototype, name, { configurable: true, ...accessor });
}

/** Cria no protótipo da classe as propriedades de `booleanProps`, cada uma também pelo nome que os templates procuram. */
export function defineBooleanProps({ booleanProps = [], prototype }: ArkElementClass): void {
  for (const name of booleanProps) {
    const attr = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    define(prototype, name, {
      get() {
        return this.hasAttribute(attr);
      },
      // O `toggleAttribute` não escreve quando o atributo já está como se pede.
      set(value) {
        this.toggleAttribute(attr, coerceBooleanAttr(value));
      }
    });
    // O template do Vue procura o nome do atributo (`full-width`), e o do Angular troca `[readonly]` por `readOnly`.
    define(prototype, name === "readonly" ? "readOnly" : attr, {
      get() {
        return this[name];
      },
      set(value) {
        this[name] = value;
      }
    });
  }
}
