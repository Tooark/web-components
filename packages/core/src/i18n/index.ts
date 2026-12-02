import { getArkLocale } from "@tooark/tokens";
import { en } from "./en";
import { es } from "./es";
import { pt } from "./pt";
import type { ArkLocale } from "./types";

export type { ArkLocaleSetting } from "@tooark/tokens";
export { getArkLocale, observeArkLocale, setArkLocale } from "@tooark/tokens";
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

// Copia `base` com as chaves de `partial` por cima, só as que o en conhece e no mesmo formato (texto não vazio, ou
// lista de textos): uma chave errada não chega a um componente.
function mergeLocale(base: ArkLocale, partial: Partial<ArkLocale>): ArkLocale {
  const out = { ...base } as Record<string, unknown>;
  const reference = en as unknown as Record<string, unknown>;
  for (const key of Object.keys(reference)) {
    if (!Object.getOwnPropertyDescriptor(partial, key)) continue;
    const value = (partial as Record<string, unknown>)[key];
    const ok = Array.isArray(reference[key])
      ? Array.isArray(value) && value.every((item) => typeof item === "string")
      : typeof value === "string" && value !== "";
    if (ok) out[key] = value;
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
