// Textos da tabela de dados. O pacote não depende de @tooark/core, então carrega o próprio dicionário, como o
// wysiwyg; `locale-json` troca chave a chave por cima de qualquer idioma, e é a única fonte de `custom`.

import type { ArkChartLabels, ArkChartLang } from "./types";

const en: ArkChartLabels = {
  category: "Category",
  series: "Series {n}",
  value: "Value",
  percent: "Percent",
  table: "Data table"
};
const pt: ArkChartLabels = {
  category: "Categoria",
  series: "Série {n}",
  value: "Valor",
  percent: "Percentual",
  table: "Tabela de dados"
};
const es: ArkChartLabels = {
  category: "Categoría",
  series: "Serie {n}",
  value: "Valor",
  percent: "Porcentaje",
  table: "Tabla de datos"
};

const LOCALES: Record<Exclude<ArkChartLang, "custom">, ArkChartLabels> = { en, pt, es };

/** Lê o `locale-json` (objeto ou JSON); um JSON inválido, ou que não é objeto, não troca nada. */
export function parseChartLocaleJson(
  localeJson: string | Partial<ArkChartLabels> | null | undefined
): Partial<ArkChartLabels> {
  if (typeof localeJson === "string" && localeJson.trim()) {
    try {
      const parsed: unknown = JSON.parse(localeJson);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Partial<ArkChartLabels>) : {};
    } catch {
      return {};
    }
  }
  return localeJson && typeof localeJson === "object" ? localeJson : {};
}

/**
 * Resolve os textos da tabela: `en`, `pt` ou `es`, também com região (`pt-BR` usa o `pt`; desconhecido cai em `en`);
 * `localeJson` (objeto ou JSON) troca chave a chave. Só strings não vazias entram; JSON inválido é ignorado.
 */
export function resolveChartLabels(
  lang?: string | null,
  localeJson?: string | Partial<ArkChartLabels> | null
): ArkChartLabels {
  // Idioma base da tag (`pt-BR` e `pt_br` viram `pt`), buscado como chave própria do mapa.
  const key = (lang || "en").trim().toLowerCase().split(/[-_]/)[0];
  const base: ArkChartLabels = Object.getOwnPropertyDescriptor(LOCALES, key)?.value ?? en;
  const overrides = parseChartLocaleJson(localeJson);
  const labels: ArkChartLabels = { ...base };
  for (const name of Object.keys(labels) as Array<keyof ArkChartLabels>) {
    const value = overrides[name];
    if (typeof value === "string" && value) labels[name] = value;
  }
  return labels;
}
