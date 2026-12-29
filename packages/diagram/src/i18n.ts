// Textos do diagrama. O pacote não depende de @tooark/core, então carrega o próprio dicionário; `custom` recebe um
// JSON parcial por cima do inglês.

import type { ArkDiagramLabels, ArkDiagramLang } from "./types";

const en: ArkDiagramLabels = {
  diagram: "Diagram",
  zones: "Zones",
  nodes: "Nodes",
  connections: "Connections",
  inside: "in {zone}",
  connection: "{from} to {to}",
  connectionBoth: "{from} and {to}, both ways",
  connectionNone: "{from} with {to}",
  sendsTo: "Sends to {list}",
  receivesFrom: "Receives from {list}",
  connectsTo: "Connects to {list}",
  active: "highlighted",
  failed: "failed",
  selected: "selected"
};

const pt: ArkDiagramLabels = {
  diagram: "Diagrama",
  zones: "Zonas",
  nodes: "Nós",
  connections: "Conexões",
  inside: "em {zone}",
  connection: "{from} para {to}",
  connectionBoth: "{from} e {to}, nos dois sentidos",
  connectionNone: "{from} com {to}",
  sendsTo: "Envia para {list}",
  receivesFrom: "Recebe de {list}",
  connectsTo: "Conecta a {list}",
  active: "em destaque",
  failed: "falhou",
  selected: "selecionado"
};

const es: ArkDiagramLabels = {
  diagram: "Diagrama",
  zones: "Zonas",
  nodes: "Nodos",
  connections: "Conexiones",
  inside: "en {zone}",
  connection: "{from} a {to}",
  connectionBoth: "{from} y {to}, en ambos sentidos",
  connectionNone: "{from} con {to}",
  sendsTo: "Envía a {list}",
  receivesFrom: "Recibe de {list}",
  connectsTo: "Conecta con {list}",
  active: "destacado",
  failed: "falló",
  selected: "seleccionado"
};

const LOCALES: Record<Exclude<ArkDiagramLang, "custom">, ArkDiagramLabels> = { en, pt, es };

/** Textos em inglês, a base de todo idioma. */
export const DIAGRAM_LABELS_EN: Readonly<ArkDiagramLabels> = en;

/**
 * Resolve os textos: `en`, `pt` ou `es`, também com região (`pt-BR` usa o `pt`; desconhecido cai em `en`);
 * `localeJson` (objeto ou JSON) sobrescreve chave a chave e é a única fonte de `custom`. Só strings entram; JSON
 * inválido é ignorado.
 */
export function resolveDiagramLabels(
  lang?: string | null,
  localeJson?: string | Partial<ArkDiagramLabels> | null
): ArkDiagramLabels {
  // Idioma base da tag (`pt-BR` e `pt_br` viram `pt`), buscado como chave própria do mapa.
  const key = (lang || "en").trim().toLowerCase().split(/[-_]/)[0] as Exclude<ArkDiagramLang, "custom">;
  const base: ArkDiagramLabels = Object.getOwnPropertyDescriptor(LOCALES, key)?.value ?? en;
  return mergeDiagramLabels(base, parseLabels(localeJson));
}

/** Copia `base` com as strings não vazias de `overrides` por cima. */
export function mergeDiagramLabels(
  base: ArkDiagramLabels,
  overrides: Partial<ArkDiagramLabels> | null | undefined
): ArkDiagramLabels {
  const labels: ArkDiagramLabels = { ...base };
  if (!overrides) return labels;
  for (const key of Object.keys(labels) as Array<keyof ArkDiagramLabels>) {
    const value = overrides[key];
    if (typeof value === "string" && value) labels[key] = value;
  }
  return labels;
}

/** Lê o `locale-json` (texto ou objeto); inválido vira `{}`. */
export function parseLabels(value: string | Partial<ArkDiagramLabels> | null | undefined): Partial<ArkDiagramLabels> {
  if (typeof value === "string") {
    if (!value.trim()) return {};
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" ? (parsed as Partial<ArkDiagramLabels>) : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" ? value : {};
}

/** Troca `{chave}` pelo valor; chave desconhecida fica como está. */
export function format(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.getOwnPropertyDescriptor(values, name) ? values[name] : match
  );
}
