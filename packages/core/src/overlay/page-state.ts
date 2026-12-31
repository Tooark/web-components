// O estado dos overlays é da página, e não do módulo: as builds ESM e CJS do pacote, e uma segunda cópia dele, leem e
// gravam no mesmo lugar, em globalThis sob um Symbol.for, como o idioma (`locale.ts` de @tooark/tokens). Com um estado
// por cópia, o diálogo de uma e a gaveta da outra não sabiam um do outro: fechados fora de ordem, a página ficava sem
// rolar; com os dois abertos, os dois disputavam o foco. Interno ao core.

/**
 * Formato do que fica guardado, que inclui os métodos de cada trap: uma cópia chama os que a outra criou. Suba o número
 * ao mudar a forma de qualquer parte: duas versões que não se entendem ficam então cada uma com o próprio estado.
 */
const FORMAT = 1;

const STORE = Symbol.for(`tooark.overlay.${FORMAT}`);

/** A parte `name` do estado da página; quem chega primeiro a cria. */
export function pageState<T extends object>(name: string, create: () => T): T {
  const page = globalThis as unknown as { [STORE]?: Record<string, object> };
  page[STORE] ??= {};
  const parts = page[STORE];
  parts[name] ??= create();
  return parts[name] as T;
}
