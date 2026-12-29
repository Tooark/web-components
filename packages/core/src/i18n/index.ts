import { getArkLocale } from "@tooark/tokens";
import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";
import type { ArkLocale } from "./types";

export type { ArkLocaleSetting } from "@tooark/tokens";
export { getArkLocale, observeArkLocale, resolveIntlLocale, setArkLocale } from "@tooark/tokens";
export { en } from "./en";
export { es } from "./es";
export { pt } from "./pt";
export type { ArkDatepickerLocale, ArkLocale } from "./types";

const builtinLocales: Record<string, ArkLocale> = { en, pt, es };

/**
 * Reduz uma tag de idioma ao idioma das tabelas: minúsculas, sem região nem script (`pt-BR` e `pt_br` viram `pt`,
 * `es-419` vira `es`).
 */
function baseLanguage(lang: string): string {
  return lang.trim().toLowerCase().split(/[-_]/)[0];
}

// O `locale-json` (objeto ou JSON) lido sem lançar: JSON inválido, ou que não é um objeto, vale como vazio.
function parseLocaleJson(value: string | Partial<ArkLocale> | null | undefined): Partial<ArkLocale> {
  if (typeof value === "string") {
    if (!value.trim()) return {};
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Partial<ArkLocale>) : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" ? value : {};
}

// O valor de uma chave no formato que ela tem no en, ou undefined quando ele não serve: texto não vazio; lista de textos
// do mesmo tamanho (com um mês a menos, um calendário mostraria "undefined"); e, no `firstDayOfWeek`, a única chave
// numérica, um inteiro de 0 a 6. Este pode vir em texto (`"1"`), mas sai sempre número: somado à coluna, o texto juntava
// os dois e punha cada data sob o dia da semana errado.
function localeValue(reference: unknown, value: unknown): unknown {
  if (typeof reference === "number") {
    const day = typeof value === "string" && /^[0-6]$/.test(value.trim()) ? Number(value) : value;
    return typeof day === "number" && Number.isInteger(day) && day >= 0 && day <= 6 ? day : undefined;
  }
  if (Array.isArray(reference)) {
    const fits =
      Array.isArray(value) && value.length === reference.length && value.every((item) => typeof item === "string");
    return fits ? value : undefined;
  }
  return typeof value === "string" && value !== "" ? value : undefined;
}

// Copia `base` com as chaves de `partial` por cima, só as que o en conhece e no mesmo formato: uma chave errada não
// chega a um componente.
function mergeLocale(base: ArkLocale, partial: Partial<ArkLocale>): ArkLocale {
  const out = { ...base } as Record<string, unknown>;
  const reference = en as unknown as Record<string, unknown>;
  for (const key of Object.keys(reference)) {
    if (!Object.getOwnPropertyDescriptor(partial, key)) continue;
    const value = localeValue(reference[key], (partial as Record<string, unknown>)[key]);
    if (value !== undefined) out[key] = value;
  }
  return out as unknown as ArkLocale;
}

/**
 * Resolve as strings de um idioma: uma tag com região usa o idioma base (`pt-BR` usa o pt), um lang desconhecido (e
 * `custom`) usa o en, e o `customJson` (o `locale-json`, objeto ou JSON) troca chave a chave por cima do idioma, seja
 * qual for. Sem lang vale o padrão de `setArkLocale()`, com as strings dele por baixo do `customJson`; sem a chamada, o
 * en. JSON inválido é ignorado.
 */
export function resolveLocale(lang: string | null | undefined, customJson?: string | Partial<ArkLocale>): ArkLocale {
  let inherited: Partial<ArkLocale> = {};
  if (!lang) {
    const fallback = getArkLocale();
    lang = fallback.lang;
    inherited = parseLocaleJson(fallback.localeJson as Partial<ArkLocale> | string | null | undefined);
  }
  // A busca é por chave própria: um lang como "constructor" não pode achar um membro do protótipo.
  const base: ArkLocale = Object.getOwnPropertyDescriptor(builtinLocales, baseLanguage(lang ?? "en"))?.value ?? en;
  return mergeLocale(mergeLocale(base, inherited), parseLocaleJson(customJson));
}
