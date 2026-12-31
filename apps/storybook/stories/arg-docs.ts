// Tabela de parâmetros da Docs completa para todo elemento: `withDocs(tag, argTypes)` lê os `observedAttributes` da
// classe registrada (mais os atributos que `arg-docs-data.ts` documenta para a tag) e acrescenta, aos argTypes que a
// story declara (controles), um argType de documentação para cada atributo que ela não declara (sem controle), mais os
// eventos e as propriedades JS listados lá; descrição e padrão vêm de lá também para os argTypes existentes que não os
// têm. Elementos filhos (o `ark-tab` na
// página do `ark-tabs`) entram com a tag como categoria.
import { ATTRS, EVENTS, PROPS, SHARED } from "./arg-docs-data";

/** Documentação de um parâmetro: texto, tipo e padrão, como a tabela da Docs mostra. */
export type ArgDoc = { description: string; type?: string; default?: string };

type ArgType = {
  name?: string;
  description?: string;
  control?: unknown;
  options?: unknown;
  table?: { category?: string; subcategory?: string; type?: { summary: string }; defaultValue?: { summary: string } };
  [key: string]: unknown;
};

/** Atributos do HTML que alguns componentes observam para cuidar dos próprios: não são parâmetros deles. */
const HIDDEN = new Set(["class", "tabindex"]);

const kebab = (s: string): string => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
const camel = (s: string): string => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

const asDoc = (doc: string | ArgDoc | undefined): ArgDoc | undefined =>
  typeof doc === "string" ? { description: doc } : doc;

// A descrição é a do elemento, senão a comum. O tipo e o padrão andam juntos e vêm do primeiro que diz o tipo: a
// entrada do elemento, a comum ou a lista dos booleanos. Um tipo próprio não recebe o padrão de outro.
function docOf(tag: string, attr: string): ArgDoc | undefined {
  const shared = asDoc(SHARED[attr]);
  const doc = asDoc(ATTRS[tag]?.[attr]) ?? shared;
  if (!doc || doc.type) return doc;
  return { ...(shared?.type ? { type: shared.type, default: shared.default } : typeOf(attr)), ...doc };
}

// Tipo e padrão dos atributos de presença (booleanos), quando nenhuma das duas entradas diz.
function typeOf(attr: string): Pick<ArgDoc, "type" | "default"> {
  if (BOOLEAN.has(attr)) return { type: "boolean", default: "false" };
  return {};
}
const BOOLEAN = new Set([
  "disabled",
  "checked",
  "indeterminate",
  "open",
  "loading",
  "required",
  "required-mark",
  "announce-error",
  "readonly",
  "selected",
  "pressed",
  "persistent",
  "multiple",
  "searchable",
  "selectable",
  "reorderable",
  "clickable",
  "collapsed",
  "expandable",
  "expanded",
  "lazy",
  "propagate",
  "labels",
  "icons",
  "full-width",
  "icon-only",
  "soft-disabled",
  "clearable",
  "directory",
  "transient",
  "strict-accept",
  "input",
  "seconds",
  "show-value",
  "range",
  "linear",
  "controls",
  "animated",
  "no-scroll-lock",
  "no-view-selector",
  "no-close-button",
  "dismissible",
  "removable",
  "closable",
  "dirty",
  "current",
  "hidden",
  "divider",
  "static",
  "autosize",
  "monospace",
  "reveal",
  "busy",
  "running",
  "wrap",
  "fold",
  "line-numbers",
  "tab-indent",
  "tab-hint",
  "autocomplete",
  "mark-unknown-variables",
  "single-line",
  "auto-resize",
  "spaced",
  "loop",
  "autoplay",
  "show-dots",
  "show-arrows",
  "drag-free",
  "snap",
  "rich-colors",
  "close-button",
  "bulk",
  "secret",
  "error",
  "autofocus",
  "copy",
  "filter",
  "checkboxes"
]);

// Os atributos observados pela classe registrada mais os que `arg-docs-data.ts` documenta para a tag sem que o
// elemento os observe (os que um campo só espelha no controle nativo, como `maxlength`, ou lê uma vez ao conectar).
function attributes(tag: string): string[] {
  const ctor = typeof customElements === "undefined" ? undefined : customElements.get(tag);
  const observed = (ctor as { observedAttributes?: string[] } | undefined)?.observedAttributes ?? [];
  const list = [...new Set([...observed, ...Object.keys(ATTRS[tag] ?? {})])];
  return list.filter((a) => !HIDDEN.has(a) && !a.startsWith("data-ark"));
}

function entry(tag: string, attr: string, category?: string): ArgType {
  const doc = docOf(tag, attr);
  const table: NonNullable<ArgType["table"]> = {};
  if (category) table.category = category;
  if (doc?.type) table.type = { summary: doc.type };
  if (doc?.default !== undefined) table.defaultValue = { summary: doc.default };
  return { name: attr, description: doc?.description ?? "", control: false, table };
}

function extras(
  tag: string,
  category: string | undefined,
  kind: "Eventos" | "Propriedades JS",
  known: ReadonlySet<string> = new Set()
): Record<string, ArgType> {
  const source = kind === "Eventos" ? EVENTS[tag] : PROPS[tag];
  const out: Record<string, ArgType> = {};
  for (const [name, text] of Object.entries(source ?? {})) {
    if (known.has(name)) continue;
    const doc: ArgDoc = typeof text === "string" ? { description: text } : text;
    const table: NonNullable<ArgType["table"]> = { category: category ? `${category}: ${kind}` : kind };
    if (doc.type) table.type = { summary: doc.type };
    if (doc.default !== undefined) table.defaultValue = { summary: doc.default };
    out[`${category ? `${category}/` : ""}${kind === "Eventos" ? "evento:" : "js:"}${name}`] = {
      name,
      description: doc.description,
      control: false,
      table
    };
  }
  return out;
}

/**
 * Os argTypes da story (controles) completados com a documentação de todo atributo observado ou documentado, os
 * eventos e as propriedades JS do elemento e, com `children`, dos elementos que vivem na mesma página.
 */
export function withDocs(
  tag: string,
  argTypes: Record<string, ArgType> = {},
  options: { children?: string[] } = {}
): Record<string, ArgType> {
  const out: Record<string, ArgType> = {};
  const declared = new Map<string, string>();
  for (const key of Object.keys(argTypes)) declared.set(kebab(key), key);

  for (const attr of attributes(tag)) {
    const key = declared.get(attr);
    if (key) {
      const doc = docOf(tag, attr);
      const existing = argTypes[key];
      const table = { ...(existing.table ?? {}) };
      if (doc?.type && !table.type) table.type = { summary: doc.type };
      if (doc?.default !== undefined && !table.defaultValue) table.defaultValue = { summary: doc.default };
      out[key] = { ...existing, description: existing.description ?? doc?.description ?? "", table };
      declared.delete(attr);
    } else {
      out[attr] = entry(tag, attr);
    }
  }
  // argTypes da story que não são atributos (um `label` de texto do exemplo, um `html`): ficam como estão.
  for (const key of declared.values()) out[key] = argTypes[key];
  // O evento ou a propriedade que a story já descreve não sai de novo. O controle de um atributo não conta: a
  // propriedade de mesmo nome tem o texto dela.
  const known = new Set([
    ...declared.values(),
    ...Object.keys(argTypes).filter((key) => argTypes[key].control === false)
  ]);
  Object.assign(out, extras(tag, undefined, "Eventos", known), extras(tag, undefined, "Propriedades JS", known));

  for (const child of options.children ?? []) {
    for (const attr of attributes(child)) out[`${child}/${attr}`] = entry(child, attr, child);
    Object.assign(out, extras(child, child, "Eventos"), extras(child, child, "Propriedades JS"));
  }
  return out;
}

/** Nome camelCase de um atributo, para casar um argType declarado com o atributo que documenta. */
export const argKey = camel;
