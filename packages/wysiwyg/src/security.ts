// Regras de segurança do conteúdo: o JSON do Tiptap vem de fora (banco, API, outro usuário). O que ele pode trazer está
// numa tabela fixa, por tipo de nó, de marca e de atributo. O resto cai, em vez de derrubar o documento inteiro.

import type { JSONContent } from "@tiptap/core";
import type { Schema } from "@tiptap/pm/model";

const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

// Caracteres de controle e espaços no meio da URL são o truque clássico para passar `java\tscript:`.
// biome-ignore lint/suspicious/noControlCharactersInRegex: a faixa de controle é justamente o que se remove
const STRIP = /[\x00-\x1F\x7F-\x9F\s]/g;

/**
 * URL aceita em `href`/`src`/`poster`: absoluta em http(s), mailto ou tel, ou relativa (`/caminho`, `#ancora`,
 * `?busca`, `./` e `../`). Fora: `javascript:`, `data:`, `blob:`, `vbscript:` e qualquer outro esquema.
 */
export function isSafeUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const url = value.replace(STRIP, "");
  if (!url) return false;
  if (/^(\/|#|\?|\.\.?\/)/.test(url)) return true;
  try {
    return SAFE_PROTOCOLS.has(new URL(url).protocol);
  } catch {
    return false;
  }
}

/** Nome de host sem esquema ("exemplo.com/pagina"), a que o formulário de link acrescenta `https://`. */
export function looksLikeHostname(value: string): boolean {
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#].*)?$/i.test(value.trim());
}

/** Valor de cor aceito em `color`: hex, nome CSS ou função rgb/hsl sem `;` (evita injetar outras declarações). */
export function isSafeColor(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^(#[0-9a-f]{3,8}|[a-z]{3,24}|(rgb|rgba|hsl|hsla)\([0-9.,%\s/]{1,40}\))$/i.test(value.trim())
  );
}

/** Linguagem aceita num bloco de código: vira a classe `language-*` dele, então não pode ter espaço. */
export function isSafeLanguage(value: unknown): value is string {
  return typeof value === "string" && /^[\w+#.-]{1,40}$/.test(value);
}

// --- O que cada tipo aceita ---

/** Devolve o valor a guardar, às vezes normalizado, ou `undefined` para descartar o atributo. */
type AttributeRule = (value: unknown) => unknown;

type TypeRule = {
  /** Atributos aceitos. O que o schema declara e não está aqui cai. */
  attrs?: Record<string, AttributeRule>;
  /** Atributo sem o qual o nó ou a marca inteira cai. */
  required?: string;
};

/** Aceita o texto que casa com a expressão; vira classe ou atributo do HTML, então não pode ser livre. */
const matching =
  (pattern: RegExp): AttributeRule =>
  (value) =>
    typeof value === "string" && pattern.test(value) ? value : undefined;

const safeUrl: AttributeRule = (value) => (isSafeUrl(value) ? value.replace(STRIP, "") : undefined);
const safeColor: AttributeRule = (value) => (isSafeColor(value) ? value : undefined);
const safeLanguage: AttributeRule = (value) => (isSafeLanguage(value) ? value : undefined);
const plainText: AttributeRule = (value) => (typeof value === "string" ? value : undefined);
const alignment = matching(/^(left|center|right|justify)$/);
const mediaSize: AttributeRule = (value) => (/^\d{1,5}(\.\d+)?(px|%)?$/.test(String(value)) ? value : undefined);
const integer: AttributeRule = (value) => (Number.isSafeInteger(Number(value)) ? Number(value) : undefined);
const headingLevel: AttributeRule = (value) => {
  const level = Number(value);
  return Number.isInteger(level) ? Math.min(4, Math.max(1, level)) : 1;
};

const NODES = new Map<string, TypeRule>([
  ["doc", {}],
  ["text", {}],
  ["paragraph", { attrs: { textAlign: alignment } }],
  ["heading", { attrs: { level: headingLevel, textAlign: alignment } }],
  ["blockquote", {}],
  ["bulletList", {}],
  ["orderedList", { attrs: { start: integer, type: matching(/^[1aAiI]$/) } }],
  ["listItem", {}],
  ["codeBlock", { attrs: { language: safeLanguage } }],
  ["hardBreak", {}],
  ["horizontalRule", {}],
  [
    "image",
    {
      attrs: { src: safeUrl, alt: plainText, title: plainText, width: mediaSize, height: mediaSize },
      required: "src"
    }
  ],
  ["video", { attrs: { src: safeUrl, poster: safeUrl, title: plainText }, required: "src" }]
]);

const MARKS = new Map<string, TypeRule>([
  ["bold", {}],
  ["italic", {}],
  ["underline", {}],
  ["strike", {}],
  ["code", {}],
  // `target`, `rel` e `class` são sempre os do pacote: com uma classe da própria folha de estilo, um link do documento
  // cobriria a página inteira.
  ["link", { attrs: { href: safeUrl, title: plainText }, required: "href" }],
  ["textStyle", { attrs: { color: safeColor, backgroundColor: safeColor } }],
  ["highlight", { attrs: { color: safeColor } }]
]);

/**
 * Níveis de bloco aceitos, com o documento no nível 0: 24 listas ou 49 citações, uma dentro da outra. Sem limite, um
 * documento com milhares de níveis trava a página de quem o abre.
 */
const MAX_DEPTH = 50;

// --- Limpeza ---

type JSONMark = NonNullable<JSONContent["marks"]>[number];
type Attributes = Record<string, unknown>;

type Context = {
  schema: Schema;
  /** Tipos de nó que não entram, embora a tabela os conheça. */
  refused?: readonly string[];
  /** Derruba também o tipo que o schema declara e a tabela não conhece (uma versão nova do Tiptap). */
  onlyKnown: boolean;
};

const isObject = (value: unknown): value is Attributes => typeof value === "object" && value !== null;

/** Os atributos aceitos, ou `null` quando falta o que o tipo exige (um link sem endereço não é um link). */
function sanitizeAttrs(attrs: unknown, rule: TypeRule | undefined): Attributes | null {
  const source = isObject(attrs) ? attrs : {};
  if (!rule) return source;
  const accepted: Attributes = {};
  for (const [name, accept] of Object.entries(rule.attrs ?? {})) {
    // `null` é o valor que o próprio editor grava num atributo sem uso.
    const value = source[name] == null ? source[name] : accept(source[name]);
    if (value !== undefined) accepted[name] = value;
  }
  return rule.required && accepted[rule.required] == null ? null : accepted;
}

function sanitizeMark(mark: unknown, { schema, onlyKnown }: Context): JSONMark | null {
  if (!isObject(mark) || typeof mark.type !== "string" || !schema.marks[mark.type]) return null;
  const rule = MARKS.get(mark.type);
  const attrs = !rule && onlyKnown ? null : sanitizeAttrs(mark.attrs, rule);
  if (!attrs) return null;
  return Object.keys(attrs).length > 0 ? { type: mark.type, attrs } : { type: mark.type };
}

function sanitizeNode(node: unknown, context: Context, depth: number): JSONContent | null {
  if (!isObject(node) || typeof node.type !== "string") return null;
  const type = context.schema.nodes[node.type];
  const rule = NODES.get(node.type);
  if (!type || (!rule && context.onlyKnown) || context.refused?.includes(node.type)) return null;
  if (type.isText && (typeof node.text !== "string" || !node.text)) return null;

  const attrs = sanitizeAttrs(node.attrs, rule);
  if (!attrs) return null;

  // Só os campos conhecidos, na ordem em que o ProseMirror os escreve.
  const next: JSONContent = { type: node.type };
  if (Object.keys(attrs).length > 0) next.attrs = attrs;
  if (Array.isArray(node.content)) {
    // No último nível fica o texto de um parágrafo e cai o bloco dentro de bloco.
    const children: unknown[] = depth < MAX_DEPTH || type.inlineContent ? node.content : [];
    next.content = children
      .map((child) => sanitizeNode(child, context, depth + 1))
      .filter((child): child is JSONContent => child !== null);
  }
  // Uma lista sem itens ou uma citação sem parágrafo deixaria o documento fora do schema.
  if (!next.content?.length && !type.contentMatch.validEnd) return null;
  if (Array.isArray(node.marks)) {
    next.marks = node.marks
      .map((mark) => sanitizeMark(mark, context))
      .filter((mark): mark is JSONMark => mark !== null);
  }
  if (type.isText) next.text = node.text as string;
  return next;
}

/**
 * Nós vindos de fora para o editor e o viewer do pacote, que só aceitam os tipos da tabela, menos os de `refused`.
 * `depth` é o nível deles.
 */
export function sanitizeNodes(
  nodes: readonly unknown[],
  schema: Schema,
  depth: number,
  refused?: readonly string[]
): JSONContent[] {
  const context: Context = { schema, refused, onlyKnown: true };
  return nodes.map((node) => sanitizeNode(node, context, depth)).filter((node): node is JSONContent => node !== null);
}

/**
 * Sanitiza um documento do Tiptap contra o schema do editor. Nós e marcas desconhecidos são removidos (com os filhos), e
 * dos conhecidos só passam os atributos previstos: links, imagens e vídeos com URL fora da lista de permissão caem, um
 * link guarda só o endereço e o título, e cores, alinhamento e linguagem do código têm de estar no formato certo. Blocos
 * com mais de 50 níveis de aninhamento caem. Um tipo de uma extensão do app, que o schema declara, passa como veio.
 * `null` continua `null`, e um documento em que nada sobra vira `null`.
 */
export function sanitizeWysiwygContent(content: JSONContent | null | undefined, schema: Schema): JSONContent | null {
  if (!content) return null;
  return sanitizeNode(content, { schema, onlyKnown: false }, 0);
}
