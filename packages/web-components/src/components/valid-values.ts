// `size` e `rounded` vêm do app e escolhem as classes numa tabela. O valor é conferido contra a lista antes de chegar a
// ela: `tabela[valor] ?? padrão` e `valor in tabela` acham também o que todo objeto do JavaScript traz (`constructor`,
// `__proto__`), que não é classe nenhuma e nunca cai no padrão.
import type { ArkRounded, ArkSize } from "@tooark/core";

const SIZES: ArkSize[] = ["xs", "sm", "md", "lg", "xl"];
const ROUNDED: ArkRounded[] = ["none", "xs", "sm", "md", "lg", "xl", "full"];

/** Normaliza o valor de `size`; ausente ou fora da escala, vale o padrão. */
export function normalizeSize(value: string | null | undefined, fallback: ArkSize = "md"): ArkSize {
  const size = (value || "").toLowerCase() as ArkSize;
  return SIZES.includes(size) ? size : fallback;
}

/** Normaliza o valor de `rounded`; ausente ou fora da escala, vale o padrão do componente. */
export function normalizeRounded(value: string | null | undefined, fallback: ArkRounded): ArkRounded {
  const rounded = (value || "").toLowerCase() as ArkRounded;
  return ROUNDED.includes(rounded) ? rounded : fallback;
}
