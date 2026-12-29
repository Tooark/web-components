// Montar um formatador do Intl custa dezenas de vezes mais que usá-lo, e uma lista com cem datas pede cem vezes o mesmo.
// Cada um é montado uma vez e fica guardado.

/** Formatadores prontos, por construtor: quem troca o `Intl` da página (um polyfill, um teste) não recebe os antigos. */
const formatters = new WeakMap<object, Map<string, unknown>>();

/**
 * O formatador do `Intl` com esse idioma e essas opções, montado na primeira vez. `undefined` é o idioma do navegador. O
 * fuso entra na chave porque o formatador fica preso ao de quando foi montado: sem isso, uma troca de fuso com a página
 * aberta não chegaria às datas.
 */
export function intlFormat<Options, Formatter>(
  Constructor: new (locale?: string, options?: Options) => Formatter,
  locale: string | undefined,
  options?: Options
): Formatter {
  let made = formatters.get(Constructor);
  if (!made) {
    made = new Map();
    formatters.set(Constructor, made);
  }
  const key = JSON.stringify([locale ?? null, new Date().getTimezoneOffset(), options ?? null]);
  let formatter = made.get(key) as Formatter | undefined;
  if (!formatter) {
    formatter = new Constructor(locale, options);
    made.set(key, formatter);
  }
  return formatter;
}
