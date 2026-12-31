// Atributos que valem no campo interno e que o app escreve no host. Escrever direto no campo (`inputElement`) era o
// único jeito para os daqui, e continua valendo: sem o atributo no host fica o que o app pôs lá, e isso volta quando o
// do host sai.
import { stampGroupAttr } from "./group-attrs";

/** Maiúscula e correção automáticas do teclado. */
export const CORRECTION_ATTRS = ["autocapitalize", "autocorrect"];

/** O que o teclado do celular obedece: `inputmode` escolhe o teclado, e `enterkeyhint`, o que diz a tecla Enter. */
export const KEYBOARD_ATTRS = ["inputmode", "enterkeyhint", ...CORRECTION_ATTRS];

/** Copia os atributos do host para o campo. `forced` vale no lugar do que o host diz. */
export function mirrorAttrs(
  host: Element,
  field: Element,
  names: readonly string[],
  forced: string | null = null
): void {
  for (const name of names) stampGroupAttr(field, name, forced ?? host.getAttribute(name));
}
