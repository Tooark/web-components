import { foldCode, StreamLanguage, type StreamParser } from "@codemirror/language";
import { EditorState, Prec } from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  GutterMarker,
  gutter,
  MatchDecorator,
  ViewPlugin,
  type ViewUpdate
} from "@codemirror/view";
import type {
  ArkCodeCompletion,
  ArkCodeCompletionSource,
  ArkCodeEditor,
  ArkCodeExtension,
  ArkCodeFormatter,
  ArkCodeIndentStyle,
  ArkCodeLanguage,
  ArkCodeLineEnding,
  ArkCodeTheme,
  ArkCodeVariable
} from "@tooark/code";
import { createCodeEditor } from "@tooark/code";
import { type ArkSize, setArkLocale } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";

type StoryArgs = {
  value?: string;
  language: ArkCodeLanguage;
  theme: ArkCodeTheme;
  readonly: boolean;
  placeholder: string;
  ariaLabel?: string;
  minHeight: string;
  maxHeight?: string;
  lineNumbers: boolean;
  fold: boolean;
  wrap: boolean;
  size: ArkSize;
  indentStyle: ArkCodeIndentStyle;
  indentSize: number;
  lineEnding: ArkCodeLineEnding;
  tabIndent: boolean;
  tabHint: boolean;
  autocomplete: boolean;
  variableKeys: string[];
  completions: ArkCodeCompletion[];
  completionSource: boolean;
  variables: ArkCodeVariable[];
  markUnknownVariables: boolean;
  singleLine: boolean;
  formatter: boolean;
  extensions: boolean;
  lang?: string;
  testid?: string;
};

const SAMPLES: Record<ArkCodeLanguage, string> = {
  json: `{
  "name": "tooark",
  "version": "1.0.0",
  "private": false,
  "tags": ["web-components", "design-system"],
  "owner": {
    "id": 42,
    "email": "{{user.email}}"
  }
}`,
  javascript: `// Script pre-request: assina a chamada com o token do ambiente.
const token = pm.environment.get("token");
if (!token) {
  throw new Error("token ausente");
}
pm.request.headers.add({ key: "Authorization", value: \`Bearer \${token}\` });
`,
  yaml: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  labels:
    app: api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: api
          image: ghcr.io/tooark/api:1.4.0
          ports:
            - containerPort: 8080
`,
  text: "Texto puro, sem realce.\nSegunda linha.\n"
};

// Exemplos das propriedades que recebem função. O texto de cada um vai igual para o "Show code".
const FORMATTER_CODE = `(value) => value.split("\\n").map((line) => line.trimEnd()).join("\\n").trimEnd() + "\\n"`;
const exampleFormatter: ArkCodeFormatter = (value) =>
  `${value
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trimEnd()}\n`;

const COMPLETION_SOURCE_CODE = `(context) => {
  const match = context.matchBefore(/Content-Type"?\\s*:\\s*"?[\\w/+.-]*$/i);
  if (!match) return null;
  const typed = match.text.match(/[\\w/+.-]*$/)?.[0] ?? "";
  const types = ["application/json", "application/xml", "text/plain", "multipart/form-data"];
  return { from: match.to - typed.length, options: types.map((label) => ({ label, type: "constant" })) };
}`;
const exampleCompletionSource: ArkCodeCompletionSource = (context) => {
  const match = context.matchBefore(/Content-Type"?\s*:\s*"?[\w/+.-]*$/i);
  if (!match) return null;
  const typed = match.text.match(/[\w/+.-]*$/)?.[0] ?? "";
  const types = ["application/json", "application/xml", "text/plain", "multipart/form-data"];
  return { from: match.to - typed.length, options: types.map((label) => ({ label, type: "constant" })) };
};

// Exemplo de `extensions`: um arquivo de uma linguagem que a lib não traz, com blame e os resultados de uma busca.
const GO_SAMPLE = `package search

import (
\t"context"
\t"strings"
)

// Handler responde à busca com os trechos encontrados.
type Handler struct {
\tindex *Index
\tlimit int
}

func (h *Handler) Search(ctx context.Context, query string) ([]Match, error) {
\tif strings.TrimSpace(query) == "" {
\t\treturn nil, nil
\t}
\treturn h.index.Find(ctx, query, h.limit)
}`;

// Gramática no formato das do @codemirror/legacy-modes (as que o @codemirror/language-data carrega pelo nome do
// arquivo): um Go resumido, linha a linha, o bastante para mostrar a gramática do app com as cores do tema da lib.
const GO_KEYWORDS = new Set(["package", "import", "type", "struct", "func", "if", "else", "for", "range", "return"]);
const GO_ATOMS = new Set(["nil", "true", "false"]);
const goParser: StreamParser<unknown> = {
  name: "go",
  token(stream) {
    if (stream.eatSpace()) return null;
    if (stream.match("//")) {
      stream.skipToEnd();
      return "comment";
    }
    const quote = stream.peek();
    if (quote === '"' || quote === "`") {
      stream.next();
      while (!stream.eol()) {
        const ch = stream.next();
        if (ch === "\\" && quote === '"') stream.next();
        else if (ch === quote) break;
      }
      return "string";
    }
    if (stream.match(/^\d[\d_.]*/)) return "number";
    if (stream.match(/^[A-Za-z_]\w*/)) {
      const word = stream.current();
      if (GO_KEYWORDS.has(word)) return "keyword";
      return GO_ATOMS.has(word) ? "atom" : "variableName";
    }
    stream.next();
    return /[{}()[\],;.]/.test(stream.current()) ? "punctuation" : "operator";
  }
};

// Blame de exemplo: autor e data na primeira linha de cada bloco, como nas telas de blame.
const BLAME = new Map([
  [1, "ana · 2025-11-03"],
  [8, "bruno · 2026-02-17"],
  [14, "carla · 2026-09-30"]
]);

class BlameMarker extends GutterMarker {
  readonly text: string;

  constructor(text: string) {
    super();
    this.text = text;
  }

  eq(other: BlameMarker): boolean {
    return other.text === this.text;
  }

  toDOM(): Node {
    return document.createTextNode(this.text);
  }
}

const blameGutter = gutter({
  class: "cm-blame",
  lineMarker: (view, line) => {
    const text = BLAME.get(view.state.doc.lineAt(line.from).number);
    return text ? new BlameMarker(text) : null;
  }
});

// Os resultados da busca ("query"), destacados no texto como num visualizador de busca de código.
const HITS = new MatchDecorator({ regexp: /query/g, decoration: Decoration.mark({ class: "cm-search-hit" }) });
const searchHits = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;

    constructor(view: EditorView) {
      this.decorations = HITS.createDeco(view);
    }

    update(update: ViewUpdate): void {
      this.decorations = HITS.updateDeco(update, this.decorations);
    }
  },
  { decorations: (plugin) => plugin.decorations }
);

const exampleTheme = EditorView.theme({
  ".cm-blame .cm-gutterElement": { padding: "0 0.75rem 0 0.5rem", color: "var(--ark-color-fg-muted, #64748b)" },
  ".cm-search-hit": { backgroundColor: "var(--ark-color-warning-soft, #fef3c7)", borderRadius: "2px" }
});

// Uma referência só: atribuir a mesma lista de novo não reconfigura o editor. Prec.high põe o blame antes da numeração.
const EXAMPLE_EXTENSIONS: ArkCodeExtension = [
  StreamLanguage.define(goParser),
  Prec.high(blameGutter),
  searchHits,
  exampleTheme
];

// O mesmo exemplo para o "Show code", como um app faria: a gramática vem do @codemirror/language-data.
const EXTENSIONS_IMPORTS = [
  'import { LanguageDescription } from "@codemirror/language";',
  'import { languages } from "@codemirror/language-data";',
  'import { Prec } from "@codemirror/state";',
  'import { Decoration, EditorView, GutterMarker, gutter, MatchDecorator, ViewPlugin } from "@codemirror/view";'
];
const EXTENSIONS_CODE = `// A gramática pelo nome do arquivo: o language-data baixa só a do Go.
const go = await LanguageDescription.matchFilename(languages, "handler.go").load();

class BlameMarker extends GutterMarker {
  constructor(text) {
    super();
    this.text = text;
  }
  eq(other) {
    return other.text === this.text;
  }
  toDOM() {
    return document.createTextNode(this.text);
  }
}
const blame = new Map([[1, "ana · 2025-11-03"], [8, "bruno · 2026-02-17"], [14, "carla · 2026-09-30"]]);
const blameGutter = gutter({
  class: "cm-blame",
  lineMarker: (view, line) => {
    const text = blame.get(view.state.doc.lineAt(line.from).number);
    return text ? new BlameMarker(text) : null;
  }
});

const hits = new MatchDecorator({ regexp: /query/g, decoration: Decoration.mark({ class: "cm-search-hit" }) });
const searchHits = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = hits.createDeco(view);
    }
    update(update) {
      this.decorations = hits.updateDeco(update, this.decorations);
    }
  },
  { decorations: (plugin) => plugin.decorations }
);

const theme = EditorView.theme({
  ".cm-blame .cm-gutterElement": { padding: "0 0.75rem 0 0.5rem", color: "var(--ark-color-fg-muted)" },
  ".cm-search-hit": { backgroundColor: "var(--ark-color-warning-soft)", borderRadius: "2px" }
});

// Uma referência estável (fora do render, ou num useMemo); Prec.high põe o blame antes da numeração.
editor.extensions = [go, Prec.high(blameGutter), searchHits, theme];`;

// Atributos que os args ligam, fora dos padrões do elemento: a mesma lista monta o elemento e o "Show code".
function attributesOf(args: Partial<StoryArgs>): Array<[string, string]> {
  const attributes: Array<[string, string]> = [];
  if (args.language && args.language !== "text") attributes.push(["language", args.language]);
  if (args.theme && args.theme !== "auto") attributes.push(["theme", args.theme]);
  if (args.readonly) attributes.push(["readonly", ""]);
  if (args.placeholder) attributes.push(["placeholder", args.placeholder]);
  if (args.ariaLabel) attributes.push(["aria-label", args.ariaLabel]);
  if (args.minHeight && args.minHeight !== "8rem") attributes.push(["min-height", args.minHeight]);
  if (args.maxHeight) attributes.push(["max-height", args.maxHeight]);
  if (args.lineNumbers === false) attributes.push(["line-numbers", "false"]);
  if (args.fold === false) attributes.push(["fold", "false"]);
  if (args.wrap) attributes.push(["wrap", ""]);
  if (args.size && args.size !== "md") attributes.push(["size", args.size]);
  if (args.indentStyle && args.indentStyle !== "space") attributes.push(["indent-style", args.indentStyle]);
  if (args.indentSize && args.indentSize !== 2) attributes.push(["indent-size", String(args.indentSize)]);
  if (args.lineEnding && args.lineEnding !== "auto") attributes.push(["line-ending", args.lineEnding]);
  if (args.tabIndent === false) attributes.push(["tab-indent", "false"]);
  if (args.tabHint) attributes.push(["tab-hint", ""]);
  if (args.autocomplete === false) attributes.push(["autocomplete", "false"]);
  if (args.markUnknownVariables) attributes.push(["mark-unknown-variables", ""]);
  if (args.singleLine) attributes.push(["single-line", ""]);
  if (args.lang) attributes.push(["lang", args.lang]);
  if (args.testid) attributes.push(["testid", args.testid]);
  return attributes;
}

// Sem `value` nos args, o texto é o exemplo da linguagem.
function textOf(args: Partial<StoryArgs>): string {
  // Com o exemplo de `extensions` e sem linguagem da lib, o texto é o arquivo Go que a gramática do exemplo realça.
  if (args.value === undefined && args.extensions && (args.language ?? "text") === "text") return GO_SAMPLE;
  return args.value ?? SAMPLES[args.language ?? "text"];
}

function createEditor(args: Partial<StoryArgs>): ArkCodeEditor {
  const el = document.createElement("ark-code-editor");
  for (const [name, value] of attributesOf(args)) el.setAttribute(name, value);
  if (args.variableKeys?.length) el.variableKeys = args.variableKeys;
  if (args.variables?.length) el.variables = args.variables;
  if (args.completions?.length) el.completions = args.completions;
  if (args.completionSource) el.completionSource = exampleCompletionSource;
  if (args.formatter) el.formatter = exampleFormatter;
  if (args.extensions) el.extensions = EXAMPLE_EXTENSIONS;
  el.style.maxWidth = "720px";
  el.value = textOf(args);
  return el;
}

// Literal JS enxuto para o "Show code": chaves sem aspas, lista de objetos com um item por linha.
function literal(data: unknown): string {
  if (Array.isArray(data)) {
    const items = data.map((item) => literal(item));
    return data.some((item) => item !== null && typeof item === "object")
      ? `[\n${items.map((item) => `  ${item}`).join(",\n")}\n]`
      : `[${items.join(", ")}]`;
  }
  if (data !== null && typeof data === "object") {
    const entries = Object.entries(data).map(
      ([key, value]) => `${/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)}: ${literal(value)}`
    );
    return `{ ${entries.join(", ")} }`;
  }
  return JSON.stringify(data);
}

// "Show code": o HTML e o JS que reproduzem os args da story, no lugar do DOM que o CodeMirror monta.
function snippet(args: Partial<StoryArgs>): string {
  const escapeAttribute = (text: string): string =>
    text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const attributes = attributesOf(args).map(([name, value]) => (value ? `${name}="${escapeAttribute(value)}"` : name));
  const tag =
    attributes.length > 3
      ? `<ark-code-editor\n${attributes.map((attribute) => `  ${attribute}`).join("\n")}\n></ark-code-editor>`
      : `<ark-code-editor${attributes.map((attribute) => ` ${attribute}`).join("")}></ark-code-editor>`;
  const script = [
    ...(args.extensions ? EXTENSIONS_IMPORTS : []),
    'import { registerTooarkCode } from "@tooark/code";',
    "",
    "registerTooarkCode();",
    'const editor = document.querySelector("ark-code-editor");',
    `editor.value = ${JSON.stringify(textOf(args))};`
  ];
  if (args.variableKeys?.length) script.push(`editor.variableKeys = ${literal(args.variableKeys)};`);
  if (args.variables?.length) script.push(`editor.variables = ${literal(args.variables)};`);
  if (args.completions?.length) script.push(`editor.completions = ${literal(args.completions)};`);
  if (args.completionSource) script.push(`editor.completionSource = ${COMPLETION_SOURCE_CODE};`);
  if (args.formatter) script.push(`editor.formatter = ${FORMATTER_CODE};`);
  if (args.extensions) script.push("", EXTENSIONS_CODE, "");
  script.push('editor.addEventListener("change", (event) => console.log("change", event.detail.value));');
  if (args.singleLine) {
    script.push('editor.addEventListener("ark-submit", (event) => console.log("ark-submit", event.detail.value));');
  }
  const body = script.join("\n").replace(/^(?=.)/gm, "  ");
  return `${tag}\n\n<script type="module">\n${body}\n</script>`;
}

// Tipo, padrão e grupo de cada linha da tabela de parâmetros.
function row(category: string, type: string, defaultValue?: string): Record<string, unknown> {
  return {
    category,
    type: { summary: type },
    ...(defaultValue === undefined ? {} : { defaultValue: { summary: defaultValue } })
  };
}

const CONTENT = "Conteúdo e aparência";
const INDENT = "Recuo e fim de linha";
const COMPLETION = "Completions";
const VARIABLES = "Variáveis (opcional)";
const SINGLE_LINE = "Campo de uma linha (opcional)";
const FORMAT = "Formatação";
const EXTENSIONS = "Extensões do app (opcional)";
const EVENTS = "Eventos";
const READ = "Leitura e métodos";

const meta = {
  title: "Code/ArkCodeEditor",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: [
          "Editor de código CodeMirror 6 como Custom Element `<ark-code-editor>` (pacote lateral `@tooark/code`, CodeMirror como peer dependency).",
          "",
          "- **Conteúdo**: `value` (propriedade; o atributo só dá o texto inicial) volta em `change` com `detail: { value }` a cada edição do usuário.",
          "- **Linguagens**: `json`, `javascript`, `yaml` e `text`, com realce, dobra, busca (Ctrl+F), pares e linha ativa.",
          "- **Completions**: as da linguagem, `variableKeys` depois de `{{`, `completions` em qualquer linguagem e `completionSource` com contexto.",
          "- **Formatação**: `format()` e Shift+Alt+F; JSON de fábrica, outras linguagens pelo `formatter` do app.",
          "- **Opcionais**, desligados até o app pedir: `variables` pinta cada `{{chave}}` pelo intent da variável (escopo livre, com tooltip), `mark-unknown-variables` marca a chave desconhecida, `tab-hint` mostra como sair do editor pelo teclado, `single-line` vira um campo de uma linha na altura dos controles (`size`), com Enter emitindo `ark-submit`, e `extensions` soma extensões do CodeMirror do app (gramáticas que a lib não traz, calhas, decorações).",
          "- **Idioma**: `lang` e `locale-json` para a busca, a dobra, as sugestões e o que o leitor de tela ouve; sem `lang`, o do `setArkLocale()`.",
          "- **Tema**: `auto` segue o color-scheme da página e acompanha a troca em tempo de execução; o chrome usa os tokens `--ark-color-*` com fallback.",
          "",
          'O **Playground** tem todos os parâmetros nos controles, agrupados como na tabela (as propriedades JS `variableKeys`, `variables` e `completions` se editam em JSON; `completionSource`, `formatter` e `extensions` ligam um exemplo). Abaixo do editor ficam os botões de `format()` e `focus()` e o registro dos eventos; "Show code" de cada story mostra o HTML e o JS equivalentes.'
        ].join("\n")
      },
      source: {
        transform: (_code: string, context: { args: Partial<StoryArgs> }) => snippet(context.args)
      }
    }
  },
  argTypes: withDocs("ark-code-editor", {
    value: {
      control: "text",
      description:
        "Texto do editor (propriedade JS; o atributo `value` só dá o texto inicial). Atribuir não emite `change`. Sem valor, a story usa o exemplo da linguagem.",
      table: row(CONTENT, "string", '""')
    },
    language: {
      control: "select",
      options: ["json", "javascript", "yaml", "text"],
      description: "Linguagem do realce e da dobra.",
      table: row(CONTENT, '"json" | "javascript" | "yaml" | "text"', '"text"')
    },
    theme: {
      control: "select",
      options: ["auto", "light", "dark"],
      description: "`auto` segue o color-scheme da página e acompanha a troca em tempo de execução.",
      table: row(CONTENT, '"auto" | "light" | "dark"', '"auto"')
    },
    readonly: {
      control: "boolean",
      description:
        "Somente leitura: sem edição nem realce da linha ativa. O texto recebe o foco, para rolar, selecionar, copiar e buscar pelo teclado.",
      table: row(CONTENT, "boolean", "false")
    },
    placeholder: {
      control: "text",
      description: "Texto exibido com o documento vazio.",
      table: row(CONTENT, "string")
    },
    ariaLabel: {
      name: "aria-label",
      control: "text",
      description:
        'Nome acessível do conteúdo editável (o `role="textbox"` do CodeMirror), para um editor sem `<label>` visível.',
      table: row(CONTENT, "string")
    },
    minHeight: {
      name: "min-height",
      control: "text",
      description: "Altura mínima do editor (comprimento CSS); em `single-line` quem manda é `size`.",
      table: row(CONTENT, "string", '"8rem"')
    },
    maxHeight: {
      name: "max-height",
      control: "text",
      description:
        "Altura máxima do editor (comprimento CSS): acima dela o conteúdo rola por dentro. Abaixo de `min-height` a mínima vence; ignorada em `single-line`.",
      table: row(CONTENT, "string", "sem limite")
    },
    lineNumbers: {
      name: "line-numbers",
      control: "boolean",
      description: 'Numeração das linhas; `"false"` desliga.',
      table: row(CONTENT, "boolean", "true")
    },
    fold: {
      control: "boolean",
      description: 'Calha de dobra por bloco da linguagem; `"false"` desliga.',
      table: row(CONTENT, "boolean", "true")
    },
    wrap: {
      control: "boolean",
      description: "Quebra de linha visual em vez de rolagem horizontal.",
      table: row(CONTENT, "boolean", "false")
    },
    lang: {
      control: "select",
      options: ["en", "pt-BR", "es"],
      description:
        "Idioma da busca, da dobra, das sugestões e do que o leitor de tela ouve: `en`, `pt` ou `es`, com ou sem região. Sem ele, o de `setArkLocale()`.",
      table: row(CONTENT, "string", '"en"')
    },
    size: {
      control: "inline-radio",
      options: ["xs", "sm", "md", "lg", "xl"],
      description:
        "Fonte e recuo lateral, na escala do `ark-input`; em `single-line`, também a altura. `md` é o editor de sempre.",
      table: row(CONTENT, '"xs" | "sm" | "md" | "lg" | "xl"', '"md"')
    },
    testid: {
      control: "text",
      description: 'Vai como `data-testid` no nó raiz do CodeMirror (que já leva `data-ark="code-editor"`).',
      table: row(CONTENT, "string")
    },
    indentStyle: {
      name: "indent-style",
      control: "inline-radio",
      options: ["space", "tab"],
      description: "Recuo com espaços ou tabulação.",
      table: row(INDENT, '"space" | "tab"', '"space"')
    },
    indentSize: {
      name: "indent-size",
      control: { type: "number", min: 1, max: 16 },
      description: "Espaços por nível, ou largura visual da tabulação (1 a 16).",
      table: row(INDENT, "number", "2")
    },
    lineEnding: {
      name: "line-ending",
      control: "inline-radio",
      options: ["auto", "lf", "crlf"],
      description:
        "Fim de linha de `value` e `change`; por dentro o documento é sempre LF. `auto` segue o último valor.",
      table: row(INDENT, '"auto" | "lf" | "crlf"', '"auto"')
    },
    tabIndent: {
      name: "tab-indent",
      control: "boolean",
      description: 'Tab recua e Shift+Tab desfaz; Esc e depois Tab sai do editor. `"false"` deixa o Tab só navegar.',
      table: row(INDENT, "boolean", "true")
    },
    tabHint: {
      name: "tab-hint",
      control: "boolean",
      description:
        "Mostra embaixo do editor como sair dele enquanto o Tab recua. O leitor de tela lê a frase com ou sem ela na tela, no idioma de `setArkLocale()` (chave `tabHint` do JSON dele).",
      table: row(INDENT, "boolean", "false")
    },
    autocomplete: {
      control: "boolean",
      description: 'Completions ao digitar e por Ctrl+Espaço; `"false"` desliga todas.',
      table: row(COMPLETION, "boolean", "true")
    },
    variableKeys: {
      control: "object",
      description:
        "Propriedade JS: chaves oferecidas depois de `{{`; a escolha insere `{{chave}}`. Só completam, não pintam.",
      table: row(COMPLETION, "string[]", "[]")
    },
    completions: {
      control: "object",
      description:
        "Propriedade JS: palavras oferecidas em qualquer linguagem, no formato do CodeMirror (`label`, `type`, `detail`...).",
      table: row(COMPLETION, "ArkCodeCompletion[]", "[]")
    },
    completionSource: {
      control: "boolean",
      description:
        "Propriedade JS com uma fonte própria (`(context) => CompletionResult | null`). O controle liga o exemplo: depois de `Content-Type:` sugere tipos de mídia.",
      table: row(COMPLETION, "ArkCodeCompletionSource", "undefined")
    },
    variables: {
      control: "object",
      description:
        "Propriedade JS: `{ key, scope?, intent?, value? }` por chave. Pinta cada `{{chave}}` pelo intent (padrão `primary`), com tooltip do escopo e do valor, e completa como `variableKeys`. Escopo livre; a precedência entre escopos é do app.",
      table: row(VARIABLES, "ArkCodeVariable[]", "[]")
    },
    markUnknownVariables: {
      name: "mark-unknown-variables",
      control: "boolean",
      description: "Pinta em `danger`, sublinhado, o `{{chave}}` que não está em `variables` nem em `variableKeys`.",
      table: row(VARIABLES, "boolean", "false")
    },
    singleLine: {
      name: "single-line",
      control: "boolean",
      description:
        "Campo de uma linha na altura dos controles do mesmo `size`: sem calhas, Enter emite `ark-submit`, quebras coladas somem, Tab sai e Ctrl+F fica com o navegador.",
      table: row(SINGLE_LINE, "boolean", "false")
    },
    formatter: {
      control: "boolean",
      description:
        "Propriedade JS `(value, language) => string | Promise<string>` usada por `format()`; com ela o JSON também passa por ela. O controle liga o exemplo: tira os espaços do fim das linhas.",
      table: row(FORMAT, "ArkCodeFormatter", "undefined")
    },
    "format()": {
      control: false,
      description:
        "Formata o documento (também Shift+Alt+F): `false` sem formatador ou quando falha, com `ark-format-error`.",
      table: row(FORMAT, "() => Promise<boolean>")
    },
    canFormat: {
      control: false,
      description: "Leitura: se a linguagem atual tem como ser formatada (JSON ou `formatter`).",
      table: row(FORMAT, "boolean")
    },
    extensions: {
      control: "boolean",
      description:
        "Propriedade JS com extensões do CodeMirror do app, depois das da lib e sem recriar o editor: gramáticas que a lib não traz (só valem com `language` em `text`), calhas, decorações. O controle liga o exemplo: um arquivo Go com blame e os resultados de uma busca destacados.",
      table: row(EXTENSIONS, "ArkCodeExtension", "[]")
    },
    change: {
      control: false,
      description: "A cada edição do usuário (não em atribuições a `value`), com o fim de linha configurado.",
      table: row(EVENTS, "CustomEvent<{ value: string }>")
    },
    "ark-submit": {
      control: false,
      description: "Enter em `single-line` (fora da lista de completions aberta).",
      table: row(EVENTS, "CustomEvent<{ value: string }>")
    },
    "ark-format-error": {
      control: false,
      description: "`format()` falhou: JSON inválido ou formatador que lançou.",
      table: row(EVENTS, "CustomEvent<{ error: unknown }>")
    },
    "focus()": {
      control: false,
      description: "Foca o CodeMirror.",
      table: row(READ, "() => void")
    },
    resolvedTheme: {
      control: false,
      description: "Leitura: o tema aplicado depois de resolver `auto`; `null` antes de montar.",
      table: row(READ, '"light" | "dark" | null')
    },
    resolvedLineEnding: {
      control: false,
      description: "Leitura: o fim de linha em vigor depois de resolver `auto`.",
      table: row(READ, '"lf" | "crlf"')
    },
    view: {
      control: false,
      description: "Leitura: o `EditorView` do CodeMirror (uso avançado); `null` antes de montar.",
      table: row(READ, "EditorView | null")
    }
  }),
  // A ordem dos args é a ordem das linhas na tabela; `value` sem valor usa o exemplo da linguagem.
  args: {
    value: undefined,
    language: "json",
    theme: "auto",
    readonly: false,
    placeholder: "Cole o corpo da requisição...",
    ariaLabel: "Código",
    minHeight: "12rem",
    lineNumbers: true,
    fold: true,
    wrap: false,
    size: "md",
    testid: "",
    indentStyle: "space",
    indentSize: 2,
    lineEnding: "auto",
    tabIndent: true,
    tabHint: false,
    autocomplete: true,
    variableKeys: [],
    completions: [],
    completionSource: false,
    variables: [],
    markUnknownVariables: false,
    singleLine: false,
    formatter: false,
    extensions: false
  }
};

export default meta;

// Bancada do Playground: botões dos métodos e o registro dos eventos, para testar pela página de docs.
function withBench(editor: ArkCodeEditor): HTMLElement {
  const wrap = document.createElement("div");
  wrap.className = "flex flex-col gap-2";
  const bar = document.createElement("div");
  bar.className = "flex flex-wrap items-center gap-2";
  const log = document.createElement("pre");
  log.className = "m-0 max-h-40 overflow-auto rounded border border-slate-300 p-2 text-xs";
  log.setAttribute("aria-label", "Eventos do editor");
  log.textContent = "Os eventos aparecem aqui (o mais recente no topo).";
  const entries: string[] = [];
  // Texto numa linha só, com as quebras visíveis e cortado no fim, com o tamanho total.
  const record = (name: string, detail: unknown): void => {
    const text = typeof detail === "string" ? detail.replace(/\r?\n/g, "↵") : String(detail);
    entries.unshift(`${name}: ${text.length > 90 ? `${text.slice(0, 90)}... (${text.length} caracteres)` : text}`);
    log.textContent = entries.slice(0, 8).join("\n");
  };

  const button = (label: string, onClick: () => void): HTMLButtonElement => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "rounded border border-slate-300 px-3 py-1 text-sm";
    el.textContent = label;
    el.addEventListener("click", onClick);
    return el;
  };
  bar.append(
    button("format()", () => void editor.format().then((ok) => record("format()", ok))),
    button("focus()", () => editor.focus()),
    button("value", () => record("value", editor.value))
  );

  editor.addEventListener("change", (event) =>
    record("change", (event as CustomEvent<{ value: string }>).detail.value)
  );
  editor.addEventListener("ark-submit", (event) =>
    record("ark-submit", (event as CustomEvent<{ value: string }>).detail.value)
  );
  editor.addEventListener("ark-format-error", (event) =>
    record("ark-format-error", String((event as CustomEvent<{ error: unknown }>).detail.error))
  );
  wrap.append(editor, bar, log);
  return wrap;
}

export const Playground = {
  // Variáveis de exemplo para o controle já mostrar o formato; os padrões do elemento estão na tabela.
  args: {
    variableKeys: ["token"],
    variables: [
      { key: "user.email", scope: "collection", intent: "warning", value: "dev@tooark.com" },
      { key: "baseUrl", scope: "global", intent: "info", value: "https://api.tooark.com" }
    ]
  },
  parameters: {
    docs: {
      description: {
        story:
          "Todos os parâmetros nos controles abaixo. `variables` e `variableKeys` vêm com um exemplo (o `{{user.email}}` do texto fica pintado; digite `{{` para as completions); esvazie as listas para ver o editor sem o recurso. `format()` e `focus()` pelos botões, `value` lê a propriedade, e `change`, `ark-submit` e `ark-format-error` entram no registro."
      }
    }
  },
  render: (args: StoryArgs) => withBench(createEditor(args))
};

export const JavaScript = {
  args: { language: "javascript" },
  parameters: {
    docs: {
      description: {
        story:
          '`language="javascript"`: realce, dobra de blocos e as completions da própria linguagem (palavras-chave e variáveis locais).'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args)
};

export const Yaml = {
  args: { language: "yaml" },
  parameters: {
    docs: {
      description: {
        story: '`language="yaml"`: realce e dobra por recuo. Sem `formatter` do app, YAML não formata.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args)
};

export const Readonly = {
  args: { language: "json", readonly: true, minHeight: "0" },
  parameters: {
    docs: {
      description: {
        story:
          "Somente leitura: sem edição nem realce da linha ativa. O texto recebe o foco pelo Tab, e daí o teclado rola, seleciona, copia, busca (Ctrl+F) e dobra."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args)
};

export const ReadonlyByKeyboard = {
  args: { language: "json", readonly: true, minHeight: "0", maxHeight: "12rem", ariaLabel: "Resposta" },
  // Um visualizador de código que o teclado não alcança reprova a suíte.
  parameters: {
    a11y: { test: "error" },
    docs: {
      description: {
        story:
          "Um arquivo maior que o `max-height`: o Tab entra no texto, Page Down rola, Ctrl+F busca e o Tab seguinte sai. Os atalhos que mudariam o texto (Shift+Alt+F, Ctrl+Espaço) não agem; o `format()` chamado pelo app continua valendo."
      }
    }
  },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col items-start gap-3";
    const button = (label: string): HTMLButtonElement => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "rounded border border-slate-300 px-3 py-1 text-sm";
      el.textContent = label;
      return el;
    };
    const editor = createEditor(args);
    editor.style.width = "100%";
    const rows = Array.from({ length: 80 }, (_, index) => `  "linha${index + 1}": ${index + 1}`);
    editor.value = `{\n${rows.join(",\n")}\n}`;
    wrap.append(button("Antes"), editor, button("Depois"));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;
    const scroller = editor.querySelector<HTMLElement>(".cm-scroller")!;
    const [before, after] = Array.from(canvasElement.querySelectorAll<HTMLButtonElement>(":scope button")).filter(
      (el) => !editor.contains(el)
    );
    const text = editor.value;
    let asked = 0;
    editor.completionSource = () => {
      asked++;
      return null;
    };

    // O Tab entra no texto, que se diz somente leitura a um leitor de tela.
    before.focus();
    await userEvent.tab();
    await expect(content).toHaveFocus();
    await expect(content).toHaveAttribute("aria-readonly", "true");
    await expect(content).toHaveAccessibleName("Resposta");

    // Page Down rola; Ctrl+A leva o arquivo inteiro, e não a página.
    await userEvent.keyboard("{PageDown}{PageDown}");
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
    await userEvent.keyboard("{Control>}a{/Control}");
    const selection = editor.view!.state.selection.main;
    await expect([selection.from, selection.to]).toEqual([0, text.length]);

    // Nada do teclado muda o texto, e a lista de sugestões, que não teria onde entrar, nem abre.
    await userEvent.keyboard("x{Enter}{Backspace}{Shift>}{Alt>}f{/Alt}{/Shift}{Control>} {/Control}");
    await expect(editor.value).toBe(text);
    await expect(asked).toBe(0);

    // A busca abre dali e devolve o foco ao texto ao fechar.
    await userEvent.keyboard("{Control>}f{/Control}");
    await waitFor(() => expect(editor.querySelector(".cm-panel.cm-search")).not.toBeNull());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(editor.querySelector(".cm-panel.cm-search")).toBeNull());
    await expect(content).toHaveFocus();

    // O Tab não recua nem prende: segue para o próximo campo.
    await userEvent.tab();
    await expect(after).toHaveFocus();
    await expect(editor.value).toBe(text);

    // Quem formata um texto só de leitura é o app; sem `readonly` o editor volta a ser o de sempre.
    editor.value = '{"a":1}';
    await expect(editor.format()).resolves.toBe(true);
    await expect(editor.value).toBe('{\n  "a": 1\n}');
    editor.readonly = false;
    await expect(content).not.toHaveAttribute("tabindex");
    await userEvent.click(content);
    await userEvent.keyboard("{Control>} {/Control}");
    await waitFor(() => expect(asked).toBeGreaterThan(0));
    editor.readonly = true;
    editor.completionSource = undefined;
    editor.value = text;
  }
};

export const SearchSendsNoChange = {
  args: { language: "json", minHeight: "6rem", value: '{ "porta": 8080 }', ariaLabel: "Configuração" },
  parameters: {
    docs: {
      description: {
        story:
          "Os campos do painel de busca (Ctrl+F) são nativos e têm um `change` próprio, que não chega ao app: o `change` do elemento é só o do texto, sempre com `detail.value`."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const received: unknown[] = [];
    const listen = (event: Event): unknown => received.push((event as CustomEvent<{ value: string } | null>).detail);
    canvasElement.addEventListener("change", listen);

    await userEvent.click(editor.querySelector<HTMLElement>(".cm-content")!);
    await userEvent.keyboard("{Control>}f{/Control}");
    const field = await waitFor(() => {
      const input = editor.querySelector<HTMLInputElement>('.cm-search input[name="search"]');
      expect(input).not.toBeNull();
      return input!;
    });
    // Digitar e sair do campo, e ligar uma das caixas: três `change` nativos.
    await userEvent.clear(field);
    await userEvent.type(field, "8080");
    await userEvent.tab();
    await userEvent.click(editor.querySelector<HTMLInputElement>('.cm-search input[name="case"]')!);
    await expect(received).toEqual([]);

    // Trocar pelo painel muda o texto: um `change`, com o texto novo.
    const replace = editor.querySelector<HTMLInputElement>('.cm-search input[name="replace"]')!;
    await userEvent.type(replace, "9090");
    await userEvent.click(editor.querySelector<HTMLButtonElement>('.cm-search button[name="replaceAll"]')!);
    await expect(received).toEqual([{ value: '{ "porta": 9090 }' }]);
    canvasElement.removeEventListener("change", listen);
    await userEvent.click(editor.querySelector<HTMLButtonElement>('.cm-search button[name="close"]')!);
  }
};

// Numa coluna de celular os controles da busca quebram em várias linhas.
export const SearchPanelInALowEditor = {
  tags: ["!autodocs"],
  args: { language: "json", minHeight: "8rem", maxHeight: "200px", ariaLabel: "Corpo" },
  parameters: {
    // Alarme falso: o texto editável dentro do scroller recebe o foco e rola com as setas, mas o axe não o conta.
    a11y: { config: { rules: [{ id: "scrollable-region-focusable", enabled: false }] } }
  },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.style.width = "328px";
    const after = document.createElement("p");
    after.textContent = "O campo seguinte do formulário";
    const editor = createEditor(args);
    editor.value = Array.from({ length: 30 }, (_, index) => `"linha${index + 1}": ${index + 1},`).join("\n");
    wrap.append(editor, after);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const root = editor.view!.dom;
    const scroller = editor.view!.scrollDOM;
    const box = (el: Element): DOMRect => el.getBoundingClientRect();
    const openSearch = async (): Promise<HTMLElement> => {
      await userEvent.click(editor.view!.contentDOM);
      await userEvent.keyboard("{Control>}f{/Control}");
      return waitFor(() => {
        const panel = editor.querySelector<HTMLElement>(".cm-panel.cm-search");
        expect(panel).not.toBeNull();
        return panel!;
      });
    };

    // O painel fica dentro do editor, com código à vista.
    const panel = await openSearch();
    await expect(box(panel).height).toBeGreaterThan(48);
    await expect(Math.round(box(root).height)).toBe(200);
    await expect(box(panel).bottom).toBeLessThanOrEqual(box(root).bottom);
    await expect(scroller.clientHeight).toBeGreaterThan(30);

    // Fechar tem o tamanho de um alvo de toque e uma coluna só dele.
    const close = panel.querySelector<HTMLButtonElement>('button[name="close"]')!;
    await expect(Math.min(box(close).width, box(close).height)).toBeGreaterThanOrEqual(24);
    const beside = Array.from(panel.querySelectorAll("input, button, label")).filter(
      (el) => el !== close && box(el).right > box(close).left
    );
    await expect(beside.map((el) => el.textContent)).toEqual([]);
    await userEvent.click(close);
    await expect(editor.querySelector(".cm-panel.cm-search")).toBeNull();
    await expect(scroller.clientHeight).toBe(root.clientHeight);

    // Num texto curto, e com espaço de sobra, o painel vai para o fim do editor.
    editor.minHeight = "20rem";
    editor.maxHeight = null;
    editor.value = "{}";
    const bottom = await openSearch();
    await waitFor(() => expect(box(root).bottom - box(bottom).bottom).toBeLessThan(3));
    await expect(scroller.clientHeight).toBeGreaterThan(100);
    await userEvent.keyboard("{Escape}");
  }
};

export const Empty = {
  args: { language: "json", value: "" },
  parameters: {
    docs: {
      description: {
        story: "Documento vazio: o `placeholder` aparece até a primeira edição."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args)
};

export const WrapWithoutGutters = {
  args: {
    language: "text",
    wrap: true,
    lineNumbers: false,
    fold: false,
    minHeight: "6rem",
    value:
      "Uma linha longa o bastante para passar da largura do editor e mostrar a quebra visual em vez da rolagem horizontal, como num campo de notas ou num corpo de resposta em texto puro.\n"
  },
  parameters: {
    docs: {
      description: {
        story:
          '`wrap` quebra as linhas longas na largura do editor; `line-numbers="false"` e `fold="false"` tiram as calhas.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args)
};

export const MaxHeight = {
  args: { language: "javascript", minHeight: "8rem", maxHeight: "12rem" },
  parameters: {
    // Alarme falso: o texto editável dentro do scroller recebe o foco e rola com as setas, mas o axe não o conta.
    a11y: { config: { rules: [{ id: "scrollable-region-focusable", enabled: false }] } },
    docs: {
      description: {
        story:
          "`max-height` limita a altura (comprimento CSS) e o conteúdo rola por dentro, com as calhas, como numa visão de arquivo; sem o atributo o editor cresce com o texto. Abaixo de `min-height` a mínima vence, como no CSS, e em `single-line` o atributo é ignorado."
      }
    }
  },
  render: (args: StoryArgs) => {
    const editor = createEditor(args);
    editor.value = Array.from({ length: 60 }, (_, index) => `const linha${index + 1} = ${index + 1};`).join("\n");
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const root = editor.querySelector(".cm-editor") as HTMLElement;
    const scroller = editor.querySelector(".cm-scroller") as HTMLElement;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const height = (): number => Math.round(root.getBoundingClientRect().height);

    // 60 linhas num teto de 12rem: a caixa para no teto e o scroller rola por dentro.
    await waitFor(() => expect(height()).toBe(Math.round(12 * rem)));
    expect(root.style.getPropertyValue("--ark-code-max-height")).toBe("12rem");
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    scroller.scrollTop = 200;
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0));
    // A numeração rola junto com o texto (fica dentro do scroller).
    expect(scroller.contains(editor.querySelector(".cm-gutters"))).toBe(true);

    // Sem o atributo a variável sai e o editor volta a crescer com o conteúdo.
    editor.maxHeight = null;
    expect(editor.hasAttribute("max-height")).toBe(false);
    expect(editor.maxHeight).toBe("");
    expect(root.style.getPropertyValue("--ark-code-max-height")).toBe("");
    expect(getComputedStyle(root).maxHeight).toBe("none");
    await waitFor(() => expect(height()).toBeGreaterThan(Math.round(30 * rem)));

    // Pela propriedade, e com um teto abaixo da mínima a mínima vence.
    editor.maxHeight = "10rem";
    await expect(editor).toHaveAttribute("max-height", "10rem");
    await waitFor(() => expect(height()).toBe(Math.round(10 * rem)));
    editor.setAttribute("max-height", "4rem");
    await waitFor(() => expect(height()).toBe(Math.round(8 * rem)));

    // Em single-line o teto não se aplica: o campo segue a altura do controle.
    const text = editor.value;
    editor.setAttribute("single-line", "");
    await waitFor(() => expect(getComputedStyle(root).maxHeight).toBe("none"));
    editor.removeAttribute("single-line");
    await waitFor(() => expect(height()).toBe(Math.round(8 * rem)));

    // Ligar single-line juntou as linhas: a story volta ao texto e ao teto do início para a página de docs.
    editor.value = text;
    editor.setAttribute("max-height", "12rem");
    await waitFor(() => expect(height()).toBe(Math.round(12 * rem)));
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
  }
};

export const SyntaxTokens = {
  parameters: {
    docs: {
      description: {
        story:
          "As cores de sintaxe são os tokens `--ark-syntax-*` (keyword, string, number, property, comment, atom, punctuation, invalid), um par `light-dark()` cada, com os valores de sempre embutidos como fallback. Sobrescreva um token num ancestral para temar o editor, e use os mesmos no seu próprio `<pre>`, como o trecho abaixo dos editores."
      }
    }
  },
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-3";
    const code = 'const total = 42; // "fim"';
    for (const theme of ["light", "dark"] as const) {
      const editor = createEditor({
        language: "javascript",
        theme,
        minHeight: "0",
        lineNumbers: false,
        fold: false,
        ariaLabel: theme
      });
      editor.value = code;
      editor.dataset.side = theme;
      wrap.appendChild(editor);
    }
    const themed = document.createElement("div");
    themed.dataset.role = "themed";
    themed.style.setProperty("--ark-syntax-keyword", "#be123c");
    const editor = createEditor({
      language: "javascript",
      theme: "light",
      minHeight: "0",
      lineNumbers: false,
      fold: false,
      ariaLabel: "Cor do app"
    });
    editor.value = code;
    themed.appendChild(editor);
    // O app colore um trecho próprio com os mesmos tokens, sem o editor.
    const pre = document.createElement("pre");
    pre.className = "text-sm";
    pre.style.fontFamily = "ui-monospace, monospace";
    pre.style.colorScheme = "light";
    for (const [text, role] of [
      ["const", "keyword"],
      [" total = ", "punctuation"],
      ["42", "number"],
      ["; ", "punctuation"],
      ['// "fim"', "comment"]
    ]) {
      const span = document.createElement("span");
      span.textContent = text;
      span.style.color = `var(--ark-syntax-${role})`;
      span.dataset.role = role;
      pre.appendChild(span);
    }
    wrap.append(themed, pre);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const keyword = (host: Element): HTMLElement =>
      Array.from(host.querySelectorAll<HTMLElement>(".cm-line span")).find((span) => span.textContent === "const")!;
    const color = (el: Element): string => getComputedStyle(el).color;
    const light = canvasElement.querySelector('ark-code-editor[data-side="light"]')!;
    const dark = canvasElement.querySelector('ark-code-editor[data-side="dark"]')!;
    const themed = canvasElement.querySelector('[data-role="themed"] ark-code-editor')!;

    // Com os tokens na página as cores são as de antes, e o lado segue o tema do editor, não o da página.
    await waitFor(() => expect(keyword(light)).toBeDefined());
    await expect(color(keyword(light))).toBe("rgb(109, 40, 217)");
    await waitFor(() => expect(color(keyword(dark))).toBe("rgb(196, 181, 253)"));
    // O token sobrescrito num ancestral vence.
    await waitFor(() => expect(color(keyword(themed))).toBe("rgb(190, 18, 60)"));
    // O mesmo token pinta o trecho do app.
    await expect(color(canvasElement.querySelector('pre [data-role="keyword"]')!)).toBe(color(keyword(light)));
  }
};

export const DarkTheme = {
  args: { language: "javascript", theme: "dark" },
  parameters: {
    docs: {
      description: {
        story:
          '`theme="dark"` fixa o lado escuro independentemente da página; o chrome continua nos tokens `--ark-color-*`.'
      }
    }
  },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.className = "rounded-xl p-4";
    wrap.style.background = "oklch(20.8% 0.042 265.755)";
    wrap.appendChild(createEditor(args));
    return wrap;
  }
};

export const VariableCompletion = {
  args: { language: "json", minHeight: "8rem", value: "", variableKeys: ["baseUrl", "token", "user.email", "user.id"] },
  parameters: {
    docs: {
      description: {
        story:
          "`variableKeys` (propriedade JS) lista as chaves oferecidas depois de `{{`: a escolha insere `{{chave}}` e, se o `}}` já foi fechado pelo par automático, só a chave entra e o cursor pula o fechamento."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;

    await userEvent.click(content);
    // No user-event "{{" é um "{" literal; closeBrackets fecha cada par conforme digita.
    await userEvent.keyboard("{{{{us");
    // closeBrackets fecha os pares: o texto é "{{us}}" com o cursor antes do fechamento.
    await expect(editor.value).toBe("{{us}}");
    const list = await waitFor(() => {
      const ul = document.querySelector<HTMLElement>(".cm-tooltip-autocomplete ul");
      expect(ul).not.toBeNull();
      return ul!;
    });
    const labels = Array.from(list.querySelectorAll("li")).map((li) => li.textContent?.trim());
    expect(labels).toEqual(["user.email", "user.id"]);

    // O CodeMirror ignora Enter nos primeiros 75 ms da lista aberta (interactionDelay).
    await new Promise((resolve) => setTimeout(resolve, 120));
    await userEvent.keyboard("{Enter}");
    await expect(editor.value).toBe("{{user.email}}");
    // O cursor pulou o "}}" fechado: continuar digitando fica depois da variável.
    await userEvent.keyboard(" ok");
    await expect(editor.value).toBe("{{user.email}} ok");
    // Só `variableKeys`: completa, mas nada e pintado (a pintura e opt-in por `variables`).
    expect(editor.querySelector(".cm-ark-variable")).toBeNull();
  }
};

// Escopos de um cliente HTTP; a lib não conhece nenhum, só recebe o nome, o intent e o valor de cada chave.
const SCOPED_VARIABLES: ArkCodeVariable[] = [
  { key: "baseUrl", scope: "global", intent: "info", value: "https://api.tooark.com" },
  { key: "token", scope: "environment", intent: "success" },
  { key: "user.email", scope: "collection", intent: "warning", value: "dev@tooark.com" },
  { key: "requestId", scope: "local", intent: "primary", value: "42" }
];

const SCOPED_BODY = `{
  "url": "{{baseUrl}}/users",
  "auth": "Bearer {{token}}",
  "email": "{{user.email}}",
  "id": "{{ requestId }}",
  "legacy": "{{legacy}}",
  "typo": "{{tokn}}"
}`;

function variableMark(editor: HTMLElement, key: string): HTMLElement | null {
  return editor.querySelector<HTMLElement>(`[data-ark="code-editor-variable"][data-key="${key}"]`);
}

export const ScopedVariables = {
  args: {
    language: "json",
    minHeight: "10rem",
    value: SCOPED_BODY,
    variableKeys: ["legacy"],
    variables: SCOPED_VARIABLES,
    markUnknownVariables: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "`variables` (propriedade JS) recebe `{ key, scope?, intent?, value? }` por chave: cada `{{chave}}` é pintado com o fundo e o texto suaves do intent (padrão `primary`), inclusive dentro de uma string JSON, e o span leva `data-key`, `data-scope` e `data-intent` para o app sobrescrever a cor por CSS. O escopo é livre (a lib não conhece nenhum) e a precedência entre escopos é do app: ele manda uma entrada por chave. `mark-unknown-variables` pinta em `danger`, com sublinhado ondulado, a chave que não está em `variables` nem em `variableKeys` (estas completam mas não pintam). Sem `variables` e sem o atributo, nada muda."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;

    const base = await waitFor(() => {
      const mark = variableMark(editor, "baseUrl");
      expect(mark).not.toBeNull();
      return mark!;
    });
    expect(base).toHaveAttribute("data-scope", "global");
    expect(base).toHaveAttribute("data-intent", "info");
    expect(base.classList.contains("cm-ark-variable-info")).toBe(true);
    expect(base.textContent).toBe("{{baseUrl}}");
    // Espaços dentro das chaves não mudam a chave.
    expect(variableMark(editor, "requestId")).toHaveAttribute("data-scope", "local");
    expect(variableMark(editor, "token")).toHaveAttribute("data-intent", "success");

    // Dentro da string JSON a cor é a da variável: o span dela fica por fora e o realce da string, dentro, herda.
    const inner = base.firstElementChild as HTMLElement;
    expect(inner).not.toBeNull();
    expect(getComputedStyle(inner).color).toBe(getComputedStyle(base).color);
    const stringColor = getComputedStyle(base.nextElementSibling!).color;
    expect(getComputedStyle(base).color).not.toBe(stringColor);
    expect(getComputedStyle(base).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");

    // Desconhecida marcada; a de `variableKeys` é conhecida e fica sem pintura.
    const typo = variableMark(editor, "tokn");
    expect(typo).toHaveAttribute("data-unknown", "");
    expect(typo).toHaveAttribute("data-intent", "danger");
    expect(getComputedStyle(typo!).textDecorationLine).toBe("underline");
    expect(variableMark(editor, "legacy")).toBeNull();

    // Sem o atributo, a desconhecida volta a ser texto comum; as conhecidas continuam pintadas.
    editor.removeAttribute("mark-unknown-variables");
    await waitFor(() => expect(variableMark(editor, "tokn")).toBeNull());
    expect(variableMark(editor, "baseUrl")).not.toBeNull();

    // Digitar uma variável conhecida pinta na hora.
    editor.value = "";
    await userEvent.click(editor.querySelector<HTMLElement>(".cm-content")!);
    await userEvent.keyboard("{{{{token");
    await waitFor(() => expect(variableMark(editor, "token")).not.toBeNull());

    // Sem intent válido vale primary; sem escopo, não há data-scope.
    editor.value = SCOPED_BODY;
    editor.variables = [{ key: "baseUrl", intent: "rosa" as never }];
    await waitFor(() => expect(variableMark(editor, "baseUrl")).toHaveAttribute("data-intent", "primary"));
    expect(variableMark(editor, "baseUrl")?.hasAttribute("data-scope")).toBe(false);

    // Lista vazia: nenhuma extensão, nenhuma pintura.
    editor.variables = [];
    await waitFor(() => expect(editor.querySelector(".cm-ark-variable")).toBeNull());
  }
};

export const VariableHints = {
  args: { language: "json", minHeight: "8rem", value: '{ "url": "{{baseUrl}}/users" }\n', variables: SCOPED_VARIABLES },
  parameters: {
    docs: {
      description: {
        story:
          "Passar o mouse sobre uma variável com `scope` ou `value` mostra um tooltip com o escopo (na cor do intent) e o valor; a completion depois de `{{` traz o escopo como detalhe e o valor como info. Todo o texto é do app: quem não deve expor um valor (um token, uma senha) só não manda `value`. O tooltip complementa a cor, que sozinha não informa o escopo a quem não distingue cores. Ele depende do mouse: numa tela de toque, o valor aparece na lista de completions."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const base = await waitFor(() => {
      const mark = variableMark(editor, "baseUrl");
      expect(mark).not.toBeNull();
      return mark!;
    });

    // O hover do CodeMirror lê as coordenadas do mousemove; o user-event não as preenche, então o evento vai à mão.
    const rect = base.getBoundingClientRect();
    base.dispatchEvent(
      new MouseEvent("mousemove", {
        bubbles: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2
      })
    );
    const tooltip = await waitFor(() => {
      const node = editor.querySelector<HTMLElement>('[data-ark="code-editor-variable-tooltip"]');
      expect(node).not.toBeNull();
      return node!;
    });
    expect(tooltip.querySelector(".cm-ark-variable-tooltip-scope")).toHaveTextContent("global");
    expect(tooltip.querySelector(".cm-ark-variable-tooltip-scope")?.classList.contains("cm-ark-variable-info")).toBe(
      true
    );
    expect(tooltip.querySelector(".cm-ark-variable-tooltip-value")).toHaveTextContent("https://api.tooark.com");

    // Completion: o escopo aparece como detalhe ao lado da chave.
    await userEvent.click(editor.querySelector<HTMLElement>(".cm-content")!);
    await userEvent.keyboard("{Control>}{End}{/Control}{{{{to");
    const option = await waitFor(() => {
      const li = document.querySelector<HTMLElement>(".cm-tooltip-autocomplete li");
      expect(li).not.toBeNull();
      return li!;
    });
    expect(option.querySelector(".cm-completionLabel")).toHaveTextContent("token");
    expect(option.querySelector(".cm-completionDetail")).toHaveTextContent("environment");
    await userEvent.keyboard("{Escape}");
  }
};

// No celular não cabe nada ao lado da lista: o valor da variável marcada vai para fora dela, e não por cima das outras
// opções, que o dedo não alcançaria.
export const CompletionDetailOnAPhone = {
  tags: ["!autodocs"],
  args: {
    language: "json",
    minHeight: "3rem",
    value: "",
    ariaLabel: "Corpo",
    variables: [
      {
        key: "apiUrl",
        value: "https://api.homologacao.exemplo.com.br/v2/clientes/1234567890/enderecos/principal?formato=completo"
      },
      { key: "baseUrl", value: "https://exemplo.com.br" },
      { key: "clienteId", value: "42" },
      { key: "token", scope: "ambiente" }
    ]
  },
  globals: { viewport: { value: "story" } },
  parameters: {
    layout: "fullscreen",
    viewport: { options: { story: { name: "360 × 640", styles: { width: "360px", height: "640px" } } } }
  },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.style.padding = "16px";
    wrap.append(createEditor(args));
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const wrap = editor.parentElement!;
    const options = (): HTMLElement[] =>
      Array.from(editor.querySelectorAll<HTMLElement>(".cm-tooltip-autocomplete li"));
    /** O que um toque no meio da opção acerta. */
    const hit = (option: HTMLElement): Element | null => {
      const box = option.getBoundingClientRect();
      return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    };
    const covered = (): string[] =>
      options()
        .filter((option) => !option.contains(hit(option)))
        .map((option) => option.textContent ?? "");
    /** Abre a lista e devolve o detalhe da primeira opção, já posicionado. */
    const openList = async (): Promise<HTMLElement> => {
      editor.value = "";
      await userEvent.click(editor.view!.contentDOM);
      await userEvent.keyboard("{{{{");
      return waitFor(() => {
        const detail = editor.querySelector<HTMLElement>(".cm-completionInfo[class*='narrow']");
        expect(detail).toHaveTextContent("api.homologacao");
        return detail!;
      });
    };
    const list = (): DOMRect => editor.querySelector(".cm-tooltip-autocomplete > ul")!.getBoundingClientRect();

    await expect(window.innerWidth).toBe(360);
    const below = await openList();
    await expect(options()).toHaveLength(4);
    await waitFor(() => expect(covered()).toEqual([]));
    await expect(below.getBoundingClientRect().top).toBeGreaterThan(list().bottom - 1);

    // O endereço inteiro cabe na tela.
    await expect(below.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
    await expect(below.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    await expect(below.scrollWidth).toBeLessThanOrEqual(below.clientWidth);

    // Tocar na segunda opção insere a segunda.
    await userEvent.click(hit(options()[1])!);
    await expect(editor.value).toBe("{{baseUrl}}");

    // Perto do fim da tela a lista abre acima do cursor, e o detalhe vai para cima dela.
    wrap.style.paddingTop = "560px";
    const above = await openList();
    await waitFor(() => expect(covered()).toEqual([]));
    await expect(above.getBoundingClientRect().bottom).toBeLessThan(list().top + 1);
    await expect(above.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    await userEvent.keyboard("{Escape}");
    wrap.style.paddingTop = "16px";
  }
};

const URL_VARIABLES: ArkCodeVariable[] = [
  { key: "baseUrl", scope: "global", intent: "info", value: "https://api.tooark.com" },
  { key: "userId", scope: "local", intent: "primary", value: "42" }
];

export const SingleLine = {
  args: {
    language: "text",
    minHeight: "8rem",
    singleLine: true,
    placeholder: "{{baseUrl}}/caminho",
    value: "{{baseUrl}}/users/{{userId}}?q={{query}}",
    variables: URL_VARIABLES,
    markUnknownVariables: true
  },
  parameters: {
    docs: {
      description: {
        story:
          "`single-line` faz do editor um campo de endereço: uma linha na altura dos controles do mesmo `size` (alinha com `ark-button` e `ark-input`), sem calhas nem linha ativa. Enter emite `ark-submit` com `detail: { value }` (com a lista de completions aberta, o Enter é dela), quebras coladas são removidas como num `<input>`, Tab sai do campo e Ctrl+F fica com o navegador. Variáveis, completions e `mark-unknown-variables` valem igual."
      }
    }
  },
  render: (args: StoryArgs) => {
    const row = document.createElement("div");
    row.className = "flex items-center gap-2";
    const editor = createEditor(args);
    editor.style.flex = "1";
    const send = document.createElement("ark-button");
    send.textContent = "Enviar";
    row.append(editor, send);
    return row;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const send = canvasElement.querySelector<HTMLElement>("ark-button")!;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;
    const root = editor.view!.dom;
    const submits: string[] = [];
    const changes: string[] = [];
    editor.addEventListener("ark-submit", (event) =>
      submits.push((event as CustomEvent<{ value: string }>).detail.value)
    );
    editor.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail.value));

    // Sem calhas, uma linha, na altura do botão do mesmo size.
    expect(root.classList.contains("cm-ark-single-line")).toBe(true);
    expect(editor.querySelector(".cm-gutters")).toBeNull();
    expect(content).toHaveAttribute("aria-multiline", "false");
    expect(Math.round(root.getBoundingClientRect().height)).toBe(36);
    expect(Math.round(root.getBoundingClientRect().height)).toBe(Math.round(send.getBoundingClientRect().height));
    expect(variableMark(editor, "query")).toHaveAttribute("data-unknown", "");

    // Enter envia e não quebra a linha.
    await userEvent.click(content);
    await userEvent.keyboard("{End}{Enter}");
    expect(submits).toEqual(["{{baseUrl}}/users/{{userId}}?q={{query}}"]);
    await expect(editor.value).toBe("{{baseUrl}}/users/{{userId}}?q={{query}}");

    // Com a lista aberta, o Enter aceita a completion; o seguinte envia.
    editor.value = "";
    await userEvent.click(content);
    await userEvent.keyboard("{{{{base");
    await waitFor(() => expect(document.querySelector(".cm-tooltip-autocomplete li")).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 120));
    await userEvent.keyboard("{Enter}");
    await expect(editor.value).toBe("{{baseUrl}}");
    expect(submits.length).toBe(1);
    // Com o cursor encostado no "}}" o par de colchetes fica realçado, e a variável continua num span só.
    await waitFor(() => expect(editor.querySelector(".cm-matchingBracket")).not.toBeNull());
    expect(editor.querySelectorAll('[data-ark="code-editor-variable"][data-key="baseUrl"]').length).toBe(1);
    await userEvent.keyboard("{Enter}");
    expect(submits[submits.length - 1]).toBe("{{baseUrl}}");

    // Colar texto com quebras junta tudo numa linha, e o change sai já sem elas.
    editor.view!.dispatch({
      changes: { from: editor.view!.state.doc.length, insert: "/a\n/b\r\n/c" },
      userEvent: "input.paste"
    });
    await expect(editor.value).toBe("{{baseUrl}}/a/b/c");
    expect(changes[changes.length - 1]).toBe("{{baseUrl}}/a/b/c");

    // Tab e Ctrl+F (Cmd+F no macOS) não são do campo: o keydown não é consumido.
    const press = (init: KeyboardEventInit): boolean =>
      content.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
    const mod = /Mac/.test(navigator.platform) ? { metaKey: true } : { ctrlKey: true };
    expect(press({ key: "Tab", keyCode: 9 })).toBe(true);
    expect(press({ key: "f", keyCode: 70, ...mod })).toBe(true);
    expect(editor.querySelector(".cm-search")).toBeNull();

    // Desligar devolve o editor de sempre; ligar sobre um texto de várias linhas junta sem emitir change.
    editor.removeAttribute("single-line");
    expect(editor.querySelector(".cm-lineNumbers")).not.toBeNull();
    expect(content).toHaveAttribute("aria-multiline", "true");
    editor.value = "a\nb";
    const before = changes.length;
    editor.setAttribute("single-line", "");
    await expect(editor.value).toBe("ab");
    expect(changes.length).toBe(before);
    expect(editor.querySelector(".cm-lineNumbers")).toBeNull();
  }
};

export const SingleLineSizes = {
  args: {
    language: "text",
    minHeight: "8rem",
    placeholder: "{{baseUrl}}/caminho",
    singleLine: true,
    value: "{{baseUrl}}/users/{{userId}}",
    variables: URL_VARIABLES
  },
  parameters: {
    docs: {
      description: {
        story:
          "`size` no campo de uma linha: a altura vem de `--ark-size-*` (24/28/36/44/52 px de xs a xl) e a fonte e o recuo seguem o `ark-input`, então editor, input e botão do mesmo `size` alinham lado a lado."
      }
    }
  },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    for (const size of ["xs", "sm", "md", "lg", "xl"] as ArkSize[]) {
      const row = document.createElement("div");
      row.className = "flex items-center gap-2";
      row.dataset.size = size;
      const editor = createEditor({ ...args, size });
      editor.style.flex = "1";
      const input = document.createElement("ark-input");
      input.setAttribute("size", size);
      input.setAttribute("placeholder", `ark-input ${size}`);
      input.style.width = "10rem";
      const button = document.createElement("ark-button");
      button.setAttribute("size", size);
      button.textContent = "Enviar";
      row.append(editor, input, button);
      wrap.appendChild(row);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const heights: Record<ArkSize, number> = { xs: 24, sm: 28, md: 36, lg: 44, xl: 52 };
    for (const [size, height] of Object.entries(heights) as [ArkSize, number][]) {
      const row = canvasElement.querySelector<HTMLElement>(`[data-size="${size}"]`)!;
      const editor = row.querySelector("ark-code-editor") as ArkCodeEditor;
      const measure = (el: Element | null | undefined): number => Math.round(el!.getBoundingClientRect().height);
      expect(measure(editor.view?.dom)).toBe(height);
      expect(measure(row.querySelector("ark-input input"))).toBe(height);
      expect(measure(row.querySelector("ark-button"))).toBe(height);
    }
  }
};

export const IndentationAndLineEndings = {
  args: { language: "json", minHeight: "6rem", value: "{}" },
  parameters: {
    docs: {
      description: {
        story:
          "Tab recua e Shift+Tab desfaz (Esc e depois Tab sai do editor; Ctrl+M alterna o modo de vez). `indent-style` escolhe espaços ou tabulação e `indent-size` o tamanho; `line-ending` (auto, lf, crlf) vale só na fronteira do valor: por dentro o documento é sempre LF, `value`/`change` saem com o fim de linha configurado, e `auto` segue o último valor atribuído."
      }
    }
  },
  render: (args: StoryArgs) => {
    const wrap = document.createElement("div");
    wrap.className = "flex flex-col gap-3";
    const after = document.createElement("button");
    after.type = "button";
    after.className = "self-start rounded border border-slate-300 px-3 py-1 text-sm";
    after.textContent = "Próximo campo";
    wrap.append(createEditor(args), after);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;
    const after = canvasElement.querySelector<HTMLButtonElement>("button")!;

    // Tab recua com o tamanho configurado (2 espaços por padrão).
    editor.value = "a";
    await userEvent.click(content);
    await userEvent.keyboard("{Home}{Tab}");
    await expect(editor.value).toBe("  a");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    await expect(editor.value).toBe("a");

    editor.setAttribute("indent-size", "4");
    await userEvent.keyboard("{Tab}");
    await expect(editor.value).toBe("    a");

    editor.setAttribute("indent-style", "tab");
    editor.value = "b";
    await userEvent.click(content);
    await userEvent.keyboard("{Home}{Tab}");
    await expect(editor.value).toBe("\tb");

    // Esc e depois Tab deixam o editor em vez de recuar. O user-event não envia keyCode, que o tab-focus mode do
    // CodeMirror lê: os eventos vão à mão, e a prova de que o Tab escapou é o keydown não ter sido consumido (no
    // navegador o foco segue então para o próximo campo, o botão abaixo).
    const press = (key: string, keyCode: number): boolean =>
      content.dispatchEvent(new KeyboardEvent("keydown", { key, keyCode, bubbles: true, cancelable: true }));
    expect(press("Tab", 9)).toBe(false);
    await expect(editor.value).toBe("\t\tb");
    press("Escape", 27);
    expect(press("Tab", 9)).toBe(true);
    await expect(editor.value).toBe("\t\tb");
    expect(after).toBeInTheDocument();

    // tab-indent="false": Tab é navegação pura.
    editor.setAttribute("tab-indent", "false");
    expect(press("Tab", 9)).toBe(true);
    await expect(editor.value).toBe("\t\tb");
    editor.removeAttribute("tab-indent");

    // Fim de linha: auto detecta CRLF do valor; lf/crlf forçam; por dentro o documento fica em LF.
    editor.value = "x\r\ny";
    expect(editor.resolvedLineEnding).toBe("crlf");
    await expect(editor.value).toBe("x\r\ny");
    expect(editor.view?.state.doc.toString()).toBe("x\ny");
    editor.setAttribute("line-ending", "lf");
    await expect(editor.value).toBe("x\ny");
    editor.setAttribute("line-ending", "crlf");
    editor.value = "p\nq";
    await expect(editor.value).toBe("p\r\nq");
    const changes: string[] = [];
    editor.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail.value));
    await userEvent.click(content);
    await userEvent.keyboard("{Control>}{End}{/Control}{Enter}r");
    await expect(changes.at(-1)).toBe("p\r\nq\r\nr");
  }
};

export const TabHint = {
  args: { language: "json", minHeight: "6rem", tabHint: true, ariaLabel: "Corpo" },
  parameters: {
    docs: {
      description: {
        story:
          'Um campo que prende o Tab tem de dizer como se sai dele (WCAG 2.1.2). O leitor de tela lê a frase como descrição do campo, no idioma de `setArkLocale()`; `tab-hint` a mostra também embaixo do editor. Onde o Tab segue adiante (`tab-indent="false"`, `readonly` e `single-line`) não há aviso.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const parent = editor.parentElement!;
    const content = (): HTMLElement => editor.view!.contentDOM;
    const hint = (): HTMLElement | null =>
      canvasElement.querySelector<HTMLElement>('[data-ark="code-editor-tab-hint"]');
    const mac = /Mac/.test(navigator.platform);
    const key = mac ? "Shift+Alt+M" : "Ctrl+M";
    const text = editor.value;
    const english = `Tab indents. To leave, press Esc or ${key}, then Tab.`;

    // Na tela, embaixo do editor, e na descrição do campo.
    await expect(content()).toHaveAccessibleDescription(english);
    await expect(hint()).toHaveTextContent(english);
    await expect(hint()).toBeVisible();
    await expect(hint()!.getBoundingClientRect().top).toBeGreaterThan(editor.view!.dom.getBoundingClientRect().bottom);

    // Sem `tab-hint` ela sai da tela, e só dela.
    editor.tabHint = false;
    await expect(hint()).not.toBeVisible();
    await expect(content()).toHaveAccessibleDescription(english);

    // No idioma do app, também com o editor já na página.
    try {
      setArkLocale("pt-BR");
      await expect(content()).toHaveAccessibleDescription(`Tab recua. Para sair, aperte Esc ou ${key} e depois Tab.`);
      setArkLocale("es");
      await expect(content()).toHaveAccessibleDescription(
        `Tab aplica sangría. Para salir, pulsa Esc o ${key} y luego Tab.`
      );
      setArkLocale("fr", { tabHint: "Tab indente. Pour sortir, Échap ou {key}, puis Tab." });
      await expect(content()).toHaveAccessibleDescription(`Tab indente. Pour sortir, Échap ou ${key}, puis Tab.`);
    } finally {
      setArkLocale(null);
    }

    // Com texto selecionado, o primeiro Esc só desfaz a seleção; a outra tecla da frase solta o Tab na primeira vez.
    const press = (init: KeyboardEventInit & { keyCode: number }): boolean =>
      content().dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }));
    const tab = (): boolean => press({ key: "Tab", keyCode: 9 });
    const release = { key: "m", keyCode: 77, ...(mac ? { shiftKey: true, altKey: true } : { ctrlKey: true }) };
    content().focus();
    editor.view!.dispatch({ selection: { anchor: 0, head: 5 } });
    press({ key: "Escape", keyCode: 27 });
    await expect(tab()).toBe(false);
    editor.view!.dispatch({ selection: { anchor: 0, head: 5 } });
    press(release);
    await expect(tab()).toBe(true);
    press(release);

    // Onde o Tab segue adiante não há do que avisar.
    for (const [name, value] of [
      ["tab-indent", "false"],
      ["readonly", ""],
      ["single-line", ""]
    ]) {
      editor.setAttribute(name, value);
      await expect(content()).not.toHaveAttribute("aria-describedby");
      await expect(hint()).toBeNull();
      editor.removeAttribute(name);
      await expect(content()).toHaveAccessibleDescription(english);
    }

    // Uma descrição do app, por `extensions`, continua valendo.
    const help = document.createElement("p");
    help.id = "ajuda-do-app";
    help.textContent = "Um objeto JSON";
    parent.append(help);
    editor.extensions = EditorView.contentAttributes.of({ "aria-describedby": help.id });
    await expect(content()).toHaveAccessibleDescription("Um objeto JSON");
    editor.extensions = null;
    help.remove();
    await expect(content()).toHaveAccessibleDescription(english);

    // Fora da página nada sobra, e de volta a frase é uma só.
    editor.value = text;
    editor.remove();
    await expect(editor.childElementCount).toBe(0);
    editor.tabHint = true;
    parent.append(editor);
    await expect(canvasElement.querySelectorAll('[data-ark="code-editor-tab-hint"]')).toHaveLength(1);
    await expect(hint()).toBeVisible();
  }
};

export const Formatting = {
  args: { language: "json", minHeight: "8rem", value: '{"a":1,"b":[1,2,{"c":true}]}' },
  parameters: {
    docs: {
      description: {
        story:
          "`format()` (também Shift+Alt+F) formata o documento: JSON de fábrica, com o recuo configurado; outras linguagens só com a propriedade `formatter(value, language)` do app (Prettier, js-yaml...). JSON inválido ou formatador que lança disparam `ark-format-error` e devolvem `false`; a formatação entra no histórico e emite `change`."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const errors: unknown[] = [];
    const changes: string[] = [];
    editor.addEventListener("ark-format-error", (event) => errors.push((event as CustomEvent).detail.error));
    editor.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail.value));

    expect(editor.canFormat).toBe(true);
    await expect(editor.format()).resolves.toBe(true);
    await expect(editor.value).toBe('{\n  "a": 1,\n  "b": [\n    1,\n    2,\n    {\n      "c": true\n    }\n  ]\n}');
    expect(changes.length).toBe(1);

    // Recuo por tabulação vale para o JSON formatado; o atalho faz o mesmo que format().
    editor.setAttribute("indent-style", "tab");
    editor.value = '{"k":[1]}';
    await userEvent.click(editor.querySelector<HTMLElement>(".cm-content")!);
    await userEvent.keyboard("{Shift>}{Alt>}f{/Alt}{/Shift}");
    await waitFor(() => expect(editor.value).toBe('{\n\t"k": [\n\t\t1\n\t]\n}'));

    // JSON inválido: erro reportado, documento intacto.
    editor.value = "{oops";
    await expect(editor.format()).resolves.toBe(false);
    expect(errors.length).toBe(1);
    await expect(editor.value).toBe("{oops");

    // Sem formatador, YAML não formata; com o formatador do app, formata o que ele devolver.
    editor.setAttribute("language", "yaml");
    expect(editor.canFormat).toBe(false);
    await expect(editor.format()).resolves.toBe(false);
    editor.formatter = (value, language) => `# ${language}\n${value.trim()}\n`;
    expect(editor.canFormat).toBe(true);
    editor.value = "  a: 1  ";
    await expect(editor.format()).resolves.toBe(true);
    await expect(editor.value).toBe("# yaml\na: 1\n");
  }
};

// O que o JSON.parse/JSON.stringify trocava calado: inteiro de 64 bits, casas decimais, número além do alcance de um
// double, zero negativo, chave repetida, ordem de chaves numéricas e escapes.
const DATA_JSON = `{"id":9007199254740993,"preco":10.50,"maximo":1E400,"zero":-0,"a":1,"a":2,"10":[],"2":{},"texto":"caf\\u00e9 {\\"x\\": [1,2]} \\\\"}`;
const DATA_FORMATTED = `{
  "id": 9007199254740993,
  "preco": 10.50,
  "maximo": 1E400,
  "zero": -0,
  "a": 1,
  "a": 2,
  "10": [],
  "2": {},
  "texto": "caf\\u00e9 {\\"x\\": [1,2]} \\\\"
}`;

export const FormattingKeepsData = {
  args: { language: "json", minHeight: "8rem", value: DATA_JSON },
  parameters: {
    docs: {
      description: {
        story:
          "O formatador nativo de JSON só muda os espaços entre os valores: um inteiro de 64 bits, `10.50`, uma chave repetida e os escapes saem como foram escritos. Um documento já formatado não muda nem emite `change`."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const changes: string[] = [];
    const listen = (event: Event): unknown => changes.push((event as CustomEvent<{ value: string }>).detail.value);
    editor.addEventListener("change", listen);

    await expect(editor.format()).resolves.toBe(true);
    await expect(editor.value).toBe(DATA_FORMATTED);
    await expect(changes).toEqual([DATA_FORMATTED]);

    // Já formatado: nada muda e nada é avisado.
    await expect(editor.format()).resolves.toBe(true);
    await expect(changes.length).toBe(1);

    // Nos documentos comuns o resultado é o mesmo do `JSON.stringify`, com qualquer recuo.
    const sample = { a: 1, b: [1, 2, { c: true, d: [] }], e: {}, f: null, g: ["", [[]]], h: 'á "{,}" \n' };
    for (const [style, size, unit] of [
      ["space", 2, "  "],
      ["space", 4, "    "],
      ["tab", 2, "\t"]
    ] as const) {
      editor.setAttribute("indent-style", style);
      editor.setAttribute("indent-size", String(size));
      editor.value = JSON.stringify(sample);
      await expect(editor.format()).resolves.toBe(true);
      await expect(editor.value).toBe(JSON.stringify(sample, null, unit));
    }
    // Um valor solto também é JSON.
    for (const value of ["12.0", '"x"', "true", "[]", "{ }"]) {
      editor.value = value;
      await expect(editor.format()).resolves.toBe(true);
      await expect(editor.value).toBe(value.replace(" ", ""));
    }

    // Um texto longo não trava a página nem estoura a pilha: 1 MB com uma string de 200 mil escapes.
    const long = `{"t":"${"\\n".repeat(200_000)}","n":[${"12345678,".repeat(60_000)}0]}`;
    editor.value = long;
    await expect(editor.format()).resolves.toBe(true);
    await expect(editor.value.replace(/\s+/g, "").length).toBe(long.length);

    editor.removeEventListener("change", listen);
    editor.removeAttribute("indent-style");
    editor.removeAttribute("indent-size");
    editor.value = DATA_FORMATTED;
  }
};

export const IndentSizeRange = {
  args: { language: "json", minHeight: "6rem", value: '{"a":1}' },
  tags: ["!autodocs"],
  // O Tab e o `format()` recuam igual em toda a faixa, e um tamanho inválido vale o padrão, também no engine direto.
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;
    for (const [attribute, width] of [
      ["1", 1],
      ["8", 8],
      ["12", 12],
      ["16", 16],
      ["40", 2],
      ["0", 2],
      ["-3", 2],
      ["abc", 2]
    ] as const) {
      editor.setAttribute("indent-size", attribute);
      editor.value = "x";
      await userEvent.click(content);
      await userEvent.keyboard("{Home}{Tab}");
      await expect(editor.value).toBe(`${" ".repeat(width)}x`);
      editor.value = '{"a":1}';
      await expect(editor.format()).resolves.toBe(true);
      await expect(editor.value).toBe(`{\n${" ".repeat(width)}"a": 1\n}`);
    }

    const host = document.createElement("div");
    canvasElement.append(host);
    const errors: unknown[] = [];
    for (const [indentSize, width] of [
      [Number.NaN, 2],
      [-1, 2],
      [0, 2],
      [2.9, 2],
      [12, 12],
      [Number.POSITIVE_INFINITY, 16]
    ] as const) {
      const direct = createCodeEditor(host, {
        value: '{"a":1}',
        language: "json",
        indentSize,
        onFormatError: (error) => errors.push(error)
      });
      await expect(direct.format()).resolves.toBe(true);
      await expect(direct.getValue()).toBe(`{\n${" ".repeat(width)}"a": 1\n}`);
      direct.destroy();
    }
    await expect(errors).toEqual([]);
    host.remove();
  }
};

export const ValueOutsideThePage = {
  tags: ["!autodocs"],
  // `value` e `resolvedLineEnding` respondem igual antes de entrar na página, montado, retirado e reinserido.
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    // Numa linha só não há quebra, então só o texto conta.
    const answers = (editor: ArkCodeEditor): string =>
      JSON.stringify(editor.singleLine ? editor.value : [editor.value, editor.resolvedLineEnding]);
    for (const lineEnding of ["auto", "lf", "crlf"] as const) {
      for (const text of ["a\nb\nc", "a\r\nb\r\nc", "a\r\nb\nc", "abc"]) {
        for (const singleLine of [false, true]) {
          const editor = document.createElement("ark-code-editor") as ArkCodeEditor;
          editor.setAttribute("aria-label", "Texto");
          editor.lineEnding = lineEnding;
          editor.singleLine = singleLine;
          editor.value = text;
          const before = answers(editor);
          canvasElement.append(editor);
          const mounted = answers(editor);
          editor.remove();
          const removed = answers(editor);
          canvasElement.append(editor);
          await expect([lineEnding, text, singleLine, before, removed, answers(editor)]).toEqual([
            lineEnding,
            text,
            singleLine,
            mounted,
            mounted,
            mounted
          ]);
          editor.remove();
        }
      }
    }

    // O caso de uso: criar por código, pedir CRLF e ler antes de inserir.
    const editor = document.createElement("ark-code-editor") as ArkCodeEditor;
    editor.value = "a\nb";
    editor.lineEnding = "crlf";
    await expect(editor.value).toBe("a\r\nb");
    await expect(editor.resolvedLineEnding).toBe("crlf");
    editor.lineEnding = "auto";
    await expect(editor.value).toBe("a\nb");
    editor.singleLine = true;
    await expect(editor.value).toBe("ab");
  }
};

export const Completions = {
  args: {
    language: "yaml",
    minHeight: "8rem",
    value: "",
    completions: [
      { label: "apiVersion", type: "keyword", detail: "string" },
      { label: "kind", type: "keyword", detail: "string" },
      { label: "metadata", type: "property" },
      { label: "spec", type: "property" }
    ]
  },
  parameters: {
    docs: {
      description: {
        story:
          'Além das completions da própria linguagem (JavaScript traz palavras-chave e variáveis locais), `completions` oferece palavras do app em qualquer linguagem (chaves de um schema, por exemplo) e `completionSource` uma fonte com contexto; `autocomplete="false"` desliga tudo. Ctrl+Espaço abre a lista a qualquer momento.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;

    await userEvent.click(content);
    await userEvent.keyboard("ap");
    const list = await waitFor(() => {
      const ul = document.querySelector<HTMLElement>(".cm-tooltip-autocomplete ul");
      expect(ul).not.toBeNull();
      return ul!;
    });
    expect(Array.from(list.querySelectorAll("li")).map((li) => li.textContent?.trim())).toEqual(["apiVersionstring"]);
    await new Promise((resolve) => setTimeout(resolve, 120));
    await userEvent.keyboard("{Enter}");
    await expect(editor.value).toBe("apiVersion");

    // Fonte própria com contexto: depois de "kind: " sugere os tipos.
    editor.completionSource = (context) => {
      const match = context.matchBefore(/kind:\s*\w*/);
      if (!match) return null;
      const typed = match.text.match(/\w*$/)?.[0] ?? "";
      return { from: match.to - typed.length, options: [{ label: "Deployment" }, { label: "Service" }] };
    };
    editor.value = "kind: ";
    await userEvent.click(content);
    await userEvent.keyboard("{End}D");
    await waitFor(() => expect(document.querySelector(".cm-tooltip-autocomplete li")?.textContent).toBe("Deployment"));
    await userEvent.keyboard("{Escape}");

    // autocomplete="false" desliga tudo, inclusive Ctrl+Espaço.
    editor.setAttribute("autocomplete", "false");
    editor.value = "";
    await userEvent.click(content);
    await userEvent.keyboard("ap");
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(document.querySelector(".cm-tooltip-autocomplete")).toBeNull();
  }
};

export const FollowsPageTheme = {
  args: { language: "json", theme: "auto", minHeight: "6rem", value: '{ "theme": "auto" }' },
  parameters: {
    docs: {
      description: {
        story:
          'Em `theme="auto"` o editor resolve o color-scheme da página e acompanha a troca em tempo de execução (`observeColorScheme` de @tooark/tokens); `resolvedTheme` expõe o lado aplicado e o CodeMirror recebe `color-scheme` para os tokens `light-dark()` seguirem.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const root = document.documentElement;
    const before = root.style.colorScheme;
    try {
      root.style.colorScheme = "light";
      await waitFor(() => expect(editor.resolvedTheme).toBe("light"));
      root.style.colorScheme = "dark";
      await waitFor(() => expect(editor.resolvedTheme).toBe("dark"));
      expect(editor.view?.dom.classList.contains("cm-editor")).toBe(true);
      expect(getComputedStyle(editor.view!.dom).colorScheme).toBe("dark");
      editor.setAttribute("theme", "light");
      await waitFor(() => expect(editor.resolvedTheme).toBe("light"));
    } finally {
      root.style.colorScheme = before;
    }
  }
};

export const Editing = {
  args: { language: "json", minHeight: "6rem", value: '{ "a": 1 }' },
  parameters: {
    docs: {
      description: {
        story:
          "Atribuir `value` não emite `change`; digitar emite com `detail.value`. `readonly` bloqueia a edição e os atributos trocam extensões sem recriar o editor."
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  // value por propriedade não emite change; digitar emite change com detail.value; readonly bloqueia.
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const changes: string[] = [];
    editor.addEventListener("change", (event) => changes.push((event as CustomEvent<{ value: string }>).detail.value));

    editor.value = "[]";
    await expect(editor.value).toBe("[]");
    expect(changes).toEqual([]);

    const content = editor.querySelector<HTMLElement>(".cm-content")!;
    await userEvent.click(content);
    await userEvent.keyboard("{End}");
    await userEvent.keyboard(" ");
    await expect(editor.value).toBe("[] ");
    expect(changes).toEqual(["[] "]);

    editor.setAttribute("readonly", "");
    await userEvent.keyboard("x");
    await expect(editor.value).toBe("[] ");
    expect(content.getAttribute("contenteditable")).toBe("false");

    editor.removeAttribute("readonly");
    expect(content.getAttribute("contenteditable")).toBe("true");

    // Atributos trocam extensões sem recriar o editor.
    editor.setAttribute("line-numbers", "false");
    expect(editor.querySelector(".cm-lineNumbers")).toBeNull();
    editor.setAttribute("line-numbers", "true");
    expect(editor.querySelector(".cm-lineNumbers")).not.toBeNull();
    editor.setAttribute("wrap", "");
    expect(content.classList.contains("cm-lineWrapping")).toBe(true);
    editor.setAttribute("placeholder", "Vazio");
    editor.value = "";
    await expect(editor.querySelector(".cm-placeholder")).toHaveTextContent("Vazio");
  }
};

export const TestHooks = {
  args: { language: "json", minHeight: "4rem", testid: "body", value: "{}" },
  parameters: {
    docs: {
      description: {
        story:
          'Hooks de E2E: a raiz do CodeMirror leva `data-ark="code-editor"` e o `testid` como `data-testid`; cada variável pintada leva `data-ark="code-editor-variable"` com `data-key`, e o tooltip dela `data-ark="code-editor-variable-tooltip"`.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const root = canvas.getByTestId("body");
    expect(root).toBe(editor.view?.dom);
    await expect(root).toHaveAttribute("data-ark", "code-editor");
    expect(root.classList.contains("cm-editor")).toBe(true);

    editor.setAttribute("testid", "resposta");
    await expect(root).toHaveAttribute("data-testid", "resposta");
    editor.removeAttribute("testid");
    expect(root.hasAttribute("data-testid")).toBe(false);

    // Cada variável pintada leva o hook e a chave.
    editor.variables = [{ key: "id", scope: "local" }];
    editor.value = '{ "a": "{{id}}" }';
    await waitFor(() =>
      expect(root.querySelector('[data-ark="code-editor-variable"]')).toHaveAttribute("data-key", "id")
    );
  }
};

export const Properties = {
  args: { language: "json", minHeight: "6rem", value: "{}" },
  parameters: {
    docs: {
      description: {
        story:
          'Cada propriedade JS reflete no atributo correspondente e lê de volta com validação (valor fora da faixa cai no padrão); booleanos seguem a regra dos wrappers ("" e true ligam, false e "false" desligam; null e undefined voltam ao padrão, que é ligado em `lineNumbers`, `fold`, `tabIndent` e `autocomplete`). `variableKeys`, `completions`, `completionSource` e `formatter` também valem depois de montado, e `focus()` foca o CodeMirror.'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.querySelector<HTMLElement>(".cm-content")!;
    const root = editor.view!.dom;

    // Padrões (os argumentos da story deixam placeholder e theme nos valores do meta).
    expect(editor.indentStyle).toBe("space");
    expect(editor.indentSize).toBe(2);
    expect(editor.lineEnding).toBe("auto");
    expect(editor.tabIndent).toBe(true);
    expect(editor.tabHint).toBe(false);
    expect(editor.autocomplete).toBe(true);
    expect(editor.language).toBe("json");
    expect(editor.readonly).toBe(false);
    expect(editor.wrap).toBe(false);
    expect(editor.lineNumbers).toBe(true);
    expect(editor.fold).toBe(true);
    expect(editor.minHeight).toBe("6rem");
    expect(editor.theme).toBe("auto");
    expect(editor.markUnknownVariables).toBe(false);
    expect(editor.singleLine).toBe(false);
    expect(editor.size).toBe("md");
    expect(editor.variables).toEqual([]);
    expect(editor.extensions).toEqual([]);
    expect(root.classList.contains("cm-ark-single-line")).toBe(false);

    // Recuo e fim de linha: setter reflete, getter valida.
    editor.indentStyle = "tab";
    await expect(editor).toHaveAttribute("indent-style", "tab");
    editor.indentSize = 4;
    await expect(editor).toHaveAttribute("indent-size", "4");
    expect(editor.indentSize).toBe(4);
    editor.indentSize = 99;
    expect(editor.indentSize).toBe(2);
    editor.lineEnding = "crlf";
    await expect(editor).toHaveAttribute("line-ending", "crlf");
    expect(editor.lineEnding).toBe("crlf");
    editor.setAttribute("line-ending", "cr");
    expect(editor.lineEnding).toBe("auto");

    // Booleanos com a regra dos wrappers.
    editor.tabIndent = false;
    await expect(editor).toHaveAttribute("tab-indent", "false");
    expect(editor.tabIndent).toBe(false);
    editor.tabIndent = "";
    expect(editor.tabIndent).toBe(true);
    editor.tabHint = "";
    await expect(editor).toHaveAttribute("tab-hint", "");
    editor.tabHint = "false";
    expect(editor.tabHint).toBe(false);
    editor.autocomplete = "false";
    expect(editor.autocomplete).toBe(false);
    editor.autocomplete = true;
    await expect(editor).toHaveAttribute("autocomplete", "true");
    editor.readonly = true;
    await expect(editor).toHaveAttribute("readonly", "");
    expect(content.getAttribute("contenteditable")).toBe("false");
    editor.readonly = null;
    expect(editor.readonly).toBe(false);
    expect(content.getAttribute("contenteditable")).toBe("true");
    editor.wrap = "";
    expect(editor.wrap).toBe(true);
    expect(content.classList.contains("cm-lineWrapping")).toBe(true);
    editor.wrap = "false";
    expect(editor.wrap).toBe(false);
    editor.lineNumbers = false;
    expect(editor.querySelector(".cm-lineNumbers")).toBeNull();
    editor.lineNumbers = "false";
    expect(editor.lineNumbers).toBe(false);
    editor.lineNumbers = true;
    expect(editor.querySelector(".cm-lineNumbers")).not.toBeNull();
    // null e undefined são a prop que saiu: o atributo sai junto e o recurso volta ao padrão, ligado.
    for (const [name, attribute] of [
      ["lineNumbers", "line-numbers"],
      ["fold", "fold"],
      ["tabIndent", "tab-indent"],
      ["autocomplete", "autocomplete"]
    ] as const) {
      for (const absent of [undefined, null]) {
        editor[name] = false;
        await expect(editor).toHaveAttribute(attribute, "false");
        editor[name] = absent;
        await expect(editor).not.toHaveAttribute(attribute);
        expect(editor[name]).toBe(true);
      }
    }
    editor.fold = false;
    await expect(editor).toHaveAttribute("fold", "false");
    expect(editor.querySelector(".cm-foldGutter")).toBeNull();
    editor.fold = "";
    expect(editor.querySelector(".cm-foldGutter")).not.toBeNull();
    editor.markUnknownVariables = "";
    await expect(editor).toHaveAttribute("mark-unknown-variables", "");
    editor.markUnknownVariables = "false";
    expect(editor.markUnknownVariables).toBe(false);
    editor.singleLine = true;
    await expect(editor).toHaveAttribute("single-line", "");
    expect(root.classList.contains("cm-ark-single-line")).toBe(true);
    expect(editor.querySelector(".cm-lineNumbers")).toBeNull();
    editor.singleLine = null;
    expect(editor.singleLine).toBe(false);
    expect(root.classList.contains("cm-ark-single-line")).toBe(false);
    expect(editor.querySelector(".cm-lineNumbers")).not.toBeNull();

    // Tamanho: reflete, valida e escala a fonte ("md" é o editor de sempre).
    expect(getComputedStyle(root).fontSize).toBe("14px");
    editor.size = "lg";
    await expect(editor).toHaveAttribute("size", "lg");
    expect(getComputedStyle(root).fontSize).toBe("16px");
    editor.setAttribute("size", "huge");
    expect(editor.size).toBe("md");
    expect(getComputedStyle(root).fontSize).toBe("14px");
    editor.removeAttribute("size");

    // Linguagem, placeholder, altura mínima e tema.
    editor.language = "yaml";
    await expect(editor).toHaveAttribute("language", "yaml");
    expect(editor.language).toBe("yaml");
    editor.setAttribute("language", "rust");
    expect(editor.language).toBe("text");
    editor.placeholder = "Vazio";
    await expect(editor).toHaveAttribute("placeholder", "Vazio");
    editor.value = "";
    await expect(editor.querySelector(".cm-placeholder")).toHaveTextContent("Vazio");
    editor.placeholder = null;
    expect(editor.hasAttribute("placeholder")).toBe(false);
    expect(editor.placeholder).toBe("");
    expect(editor.querySelector(".cm-placeholder")).toBeNull();
    editor.minHeight = "10rem";
    await expect(editor).toHaveAttribute("min-height", "10rem");
    expect(root.style.getPropertyValue("--ark-code-min-height")).toBe("10rem");
    editor.minHeight = "";
    expect(editor.hasAttribute("min-height")).toBe(false);
    expect(editor.minHeight).toBe("8rem");
    expect(root.style.getPropertyValue("--ark-code-min-height")).toBe("8rem");
    editor.theme = "dark";
    await expect(editor).toHaveAttribute("theme", "dark");
    await waitFor(() => expect(editor.resolvedTheme).toBe("dark"));
    editor.setAttribute("theme", "sepia");
    expect(editor.theme).toBe("auto");

    // Propriedades JS depois de montado: entradas inválidas são filtradas.
    editor.variableKeys = ["baseUrl", "", 3 as never];
    expect(editor.variableKeys).toEqual(["baseUrl"]);
    editor.variableKeys = null;
    expect(editor.variableKeys).toEqual([]);
    editor.variables = [{ key: "baseUrl", scope: "global", intent: "info" }, { key: "" }, null as never, {} as never];
    expect(editor.variables).toEqual([{ key: "baseUrl", scope: "global", intent: "info" }]);
    editor.variables = null;
    expect(editor.variables).toEqual([]);
    editor.completions = [{ label: "tooark" }, { detail: "sem label" } as never];
    expect(editor.completions).toEqual([{ label: "tooark" }]);
    editor.completions = undefined;
    expect(editor.completions).toEqual([]);
    // O instrumentador do Storybook embrulha funções passadas ao expect: a identidade é comparada fora dele.
    const source = (): null => null;
    editor.completionSource = source;
    expect(editor.completionSource === source).toBe(true);
    editor.completionSource = null;
    expect(editor.completionSource).toBeUndefined();
    const formatter = (value: string): string => value.trim();
    editor.formatter = formatter;
    expect(editor.formatter === formatter).toBe(true);
    expect(editor.canFormat).toBe(true);
    editor.formatter = null;
    expect(editor.formatter).toBeUndefined();
    expect(editor.canFormat).toBe(false);

    // focus() entrega o foco ao CodeMirror.
    editor.focus();
    await waitFor(() => expect(editor.view!.hasFocus).toBe(true));
  }
};

// `focus()` rola a página até o editor, como num campo nativo, e a digitação segue do cursor.
export const FocusMethod = {
  tags: ["!autodocs"],
  args: { language: "text", minHeight: "4rem", ariaLabel: "Nota", value: "abc" },
  render: (args: StoryArgs) => {
    const page = document.createElement("div");
    const before = document.createElement("button");
    before.textContent = "Antes";
    before.style.cssText = "display: block; margin-bottom: 2000px";
    page.append(before, createEditor(args));
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const before = within(canvasElement).getByRole("button", { name: "Antes" });
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    editor.view!.dispatch({ selection: { anchor: 2 } });
    before.focus();
    window.scrollTo(0, 0);

    editor.focus({ preventScroll: true });
    await expect(editor.view!.hasFocus).toBe(true);
    await expect(window.scrollY).toBe(0);
    before.focus();
    editor.focus();
    await expect(editor.getBoundingClientRect().top).toBeLessThan(window.innerHeight);
    await userEvent.keyboard("X");
    await waitFor(() => expect(editor.value).toBe("abXc"));
    window.scrollTo(0, 0);
  }
};

// Ao lado de um avatar o editor é o item da linha: uma linha comprida rola dentro dele, e a página não rola de lado.
export const ShrinksInARow = {
  args: { language: "text", readonly: true, minHeight: "4rem", ariaLabel: "Trecho" },
  render: (args: StoryArgs) => {
    const row = document.createElement("div");
    row.style.cssText = "display: flex; gap: 12px; width: 280px";
    const avatar = document.createElement("span");
    avatar.style.cssText = "flex: none; width: 40px; height: 40px; border-radius: 50%; background: #cbd5e1";
    const layer = document.createElement("style");
    layer.textContent = "@layer utilities { .coluna-minima { min-width: 200px; } }";
    const editor = createEditor({ ...args, value: "const caminho = buscarNoServidor(parametros).then(responder);" });
    editor.style.flex = "1";
    row.append(layer, avatar, editor);
    return row;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const row = editor.parentElement!;
    await expect(row.scrollWidth).toBe(row.clientWidth);
    // Uma classe do app continua mandando na largura mínima.
    editor.classList.add("coluna-minima");
    await expect(getComputedStyle(editor).minWidth).toBe("200px");
    editor.classList.remove("coluna-minima");
  }
};

/** Desliga as regras da página que escondem `el`, como num app sem reset de CSS, e devolve quem as religa. */
function withoutReset(el: HTMLElement): () => void {
  const off: CSSStyleRule[] = [];
  const visit = (rules: CSSRuleList | undefined): void => {
    for (const rule of Array.from(rules ?? [])) {
      if (rule instanceof CSSStyleRule && rule.style.display === "none" && el.matches(rule.selectorText))
        off.push(rule);
      visit((rule as CSSGroupingRule).cssRules);
    }
  };
  for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules);
  for (const rule of off) rule.style.removeProperty("display");
  return () => {
    for (const rule of off) rule.style.setProperty("display", "none", "important");
  };
}

// `hidden` esconde o editor também numa página sem reset, onde o `display` do próprio elemento venceria o do navegador.
// Quando ele volta, o texto que recebeu escondido está desenhado, com cada número ao lado da sua linha.
export const Hidden = {
  tags: ["!autodocs"],
  args: { language: "text", readonly: true, minHeight: "0", maxHeight: "12rem", ariaLabel: "Registro", value: "vazio" },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const scroller = editor.querySelector(".cm-scroller") as HTMLElement;
    const height = (): number => Math.round(editor.getBoundingClientRect().height);
    const boxes = (selector: string): DOMRect[] =>
      Array.from(editor.querySelectorAll(selector), (el) => el.getBoundingClientRect());
    const fill = (count: number): void => {
      editor.value = Array.from({ length: count }, (_, index) => `evento ${index + 1}`).join("\n");
    };
    /** As linhas desenhadas, quando cada uma está ao lado do seu número e a última chega ao fim do editor. */
    const drawn = async (): Promise<DOMRect[]> => {
      await waitFor(() => {
        // O primeiro número é só o molde da largura da calha.
        const numbers = boxes(".cm-lineNumbers .cm-gutterElement").slice(1);
        const lines = boxes(".cm-line");
        expect(numbers.map((box) => Math.round(box.top))).toEqual(lines.map((box) => Math.round(box.top)));
        expect(lines[lines.length - 1].bottom).toBeGreaterThan(scroller.getBoundingClientRect().bottom - 10);
      });
      return boxes(".cm-line");
    };

    editor.hidden = true;
    const restore = withoutReset(editor);
    try {
      await expect(getComputedStyle(editor).display).toBe("none");
      await expect(height()).toBe(0);
      fill(200);
      editor.hidden = false;
      await drawn();
      await expect(height()).toBe(192);

      editor.setAttribute("hidden", "");
      await expect(getComputedStyle(editor).display).toBe("none");
      fill(3);
      editor.removeAttribute("hidden");
      // O editor encolhe até as três linhas, sem sobra do texto anterior.
      await expect(await drawn()).toHaveLength(3);
      await expect(scroller.scrollHeight).toBe(scroller.clientHeight);

      // `until-found` é do navegador, que mostra o elemento quando a busca da página acha o texto dele.
      editor.setAttribute("hidden", "until-found");
      await expect(getComputedStyle(editor).display).toBe("block");
    } finally {
      restore();
      editor.removeAttribute("hidden");
    }
  }
};

// `aria-label` no host vira o nome do conteúdo editável, que é o `role="textbox"`; sem ele nada muda.
export const AccessibleName = {
  args: { language: "json", minHeight: "4rem", ariaLabel: "Corpo da requisição", value: "{}" },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const content = editor.view?.contentDOM as HTMLElement;
    await expect(canvas.getByRole("textbox", { name: "Corpo da requisição" })).toBe(content);

    editor.setAttribute("aria-label", "Resposta");
    await expect(content).toHaveAttribute("aria-label", "Resposta");
    editor.removeAttribute("aria-label");
    await expect(content.hasAttribute("aria-label")).toBe(false);
    editor.setAttribute("aria-label", "Resposta");
    await expect(content).toHaveAttribute("aria-label", "Resposta");
  }
};

// Ordem das calhas na tela, pela classe de cada uma.
function gutterOrder(editor: ArkCodeEditor): string[] {
  return Array.from(editor.querySelectorAll(".cm-gutters > .cm-gutter")).map((el) =>
    el.classList.contains("cm-blame") ? "blame" : el.classList.contains("cm-lineNumbers") ? "numbers" : "fold"
  );
}

// Span do realce que contém exatamente `text` (a gramática quebra a linha em um span por token).
function tokenSpan(editor: ArkCodeEditor, text: string): HTMLElement | undefined {
  return Array.from(editor.querySelectorAll<HTMLElement>(".cm-line span")).find((el) => el.textContent === text);
}

// A seta de dobra da primeira linha; antes dela a calha tem uma escondida, que só guarda a largura.
const foldArrow = (editor: ArkCodeEditor): Element | null =>
  editor.querySelector('.cm-foldGutter .cm-gutterElement:not([style*="hidden"]) [title]');

// Os textos do painel de busca, na ordem da tela: campos, botões e opções.
const searchWords = (panel: HTMLElement): Array<string | undefined> =>
  Array.from(panel.querySelectorAll("input:not([type=checkbox]), button, label"), (el) =>
    (el.getAttribute("aria-label") ?? el.textContent)?.trim()
  );

export const Language = {
  args: {
    language: "json",
    lang: "pt-BR",
    minHeight: "8rem",
    ariaLabel: "Corpo",
    value: '{\n  "nome": "Ana",\n  "par": 2\n}'
  },
  parameters: {
    docs: {
      description: {
        story:
          "`lang` (`en`, `pt` e `es`, com ou sem região) traduz o painel de busca (Ctrl+F), as setas que recolhem linhas, a lista de sugestões e o que o leitor de tela ouve. `locale-json` troca os textos chave a chave, e é por ele que entra um idioma que a biblioteca não traz. Sem `lang`, o editor segue o `setArkLocale()`, também depois de montado."
      }
    }
  },
  render: (args: StoryArgs) => {
    const editor = createEditor(args);
    editor.completions = [{ label: "nome" }];
    return editor;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    // O CodeMirror apaga o aviso depois de 200 ms: guarda o que passou pela região.
    const region = await waitFor(() => {
      const el = editor.querySelector<HTMLElement>(".cm-announced");
      expect(el).not.toBeNull();
      return el!;
    });
    const spoken: string[] = [];
    new MutationObserver(() => spoken.push(region.textContent ?? "")).observe(region, { childList: true });
    const announced = (text: RegExp) => waitFor(() => expect(spoken).toContainEqual(expect.stringMatching(text)));
    const open = async (keys: string, selector: string): Promise<HTMLElement> => {
      await userEvent.click(editor.view!.contentDOM);
      await userEvent.keyboard(keys);
      return waitFor(() => {
        const el = editor.querySelector<HTMLElement>(selector);
        expect(el).not.toBeNull();
        return el!;
      });
    };

    // A busca inteira: um texto novo do CodeMirror apareceria aqui em inglês.
    const search = await open("{Control>}f{/Control}", ".cm-search");
    await expect(searchWords(search)).toEqual([
      "Localizar",
      "próxima",
      "anterior",
      "todas",
      "diferenciar maiúsculas",
      "expressão regular",
      "palavra inteira",
      "Substituir por",
      "substituir",
      "substituir todas",
      "fechar"
    ]);
    const field = (name: string) => search.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
    await userEvent.clear(field("search"));
    await userEvent.type(field("search"), "nome");
    await userEvent.click(field("next"));
    await announced(/^ocorrência atual\. .*, na linha 2\.$/);
    // O número no fim da frase concorda com um e com muitos.
    await userEvent.type(field("replace"), "apelido");
    await userEvent.click(field("replaceAll"));
    await announced(/^ocorrências substituídas: 1\.?$/);
    await expect(editor.value).toContain('"apelido": "Ana"');
    await userEvent.click(field("close"));

    // A lista de sugestões, a seleção apagada e as setas que recolhem linhas.
    const list = await open("{Control>}{End}{/Control}{Control>} {/Control}", ".cm-tooltip-autocomplete > ul");
    await expect(list).toHaveAttribute("aria-label", "Sugestões");
    await userEvent.keyboard("{Escape}");
    editor.view!.dispatch({ selection: { anchor: 4, head: 6 } });
    await userEvent.keyboard("{Delete}");
    await announced(/^Seleção apagada$/);
    await expect(editor.querySelector('.cm-foldGutter [title="Recolher linha"]')).not.toBeNull();
    editor.view!.dispatch({ selection: { anchor: 0 } });
    foldCode(editor.view!);
    await announced(/^Linhas recolhidas 1 a 4\.$/);
    await expect(editor.querySelector(".cm-foldPlaceholder")).toHaveAttribute("aria-label", "código recolhido");
  }
};

// O idioma muda com o editor na página: o do elemento, o padrão do app e os textos próprios, sem recriar o editor.
export const LanguageAtRuntime = {
  tags: ["!autodocs"],
  args: { language: "json", minHeight: "8rem", ariaLabel: "Corpo", value: '{\n  "a": 1\n}' },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const view = editor.view!;
    // A dica da seta e a descrição do campo: um texto do CodeMirror e um da biblioteca.
    const shown = () => [
      foldArrow(editor)?.getAttribute("title"),
      canvasElement.querySelector('[data-ark="code-editor-tab-hint"]')?.textContent?.split(".")[0]
    ];
    const english = ["Fold line", "Tab indents"];
    await waitFor(() => expect(shown()).toEqual(english));
    await userEvent.click(view.contentDOM);
    await userEvent.keyboard("{Control>}{End}{/Control} ");
    const { value } = editor;

    try {
      setArkLocale("pt-BR");
      await expect(shown()).toEqual(["Recolher linha", "Tab recua"]);
      // O idioma do elemento vence o padrão, e volta a ele ao sair.
      editor.lang = "es-419";
      await expect(shown()).toEqual(["Contraer línea", "Tab aplica sangría"]);
      setArkLocale("en");
      await expect(shown()).toEqual(["Contraer línea", "Tab aplica sangría"]);
      editor.removeAttribute("lang");
      await expect(shown()).toEqual(english);

      // Um idioma sem tabela: os textos do padrão, com os do elemento por cima, e o que falta em inglês.
      setArkLocale("fr", { foldLine: "Replier", tabHint: "Tab indente. {key}" });
      await expect(shown()).toEqual(["Replier", "Tab indente"]);
      editor.localeJson = { foldLine: "Fermer" };
      await expect(editor).toHaveAttribute("locale-json", '{"foldLine":"Fermer"}');
      await expect(shown()).toEqual(["Fermer", "Tab indente"]);
      await expect(view.state.phrase("Unfold line")).toBe("Unfold line");
      // Um JSON que não é um objeto não troca nada.
      for (const wrong of ["{", "null", "[1]", '{"foldLine":3}']) {
        editor.localeJson = wrong;
        await expect(shown()).toEqual(["Replier", "Tab indente"]);
      }
      editor.localeJson = null;
      await expect(editor).not.toHaveAttribute("locale-json");

      // Uma frase que o app traduz pelo próprio CodeMirror continua valendo, e as outras seguem o idioma.
      editor.lang = "pt";
      editor.extensions = EditorState.phrases.of({ Find: "Achar" });
      await userEvent.click(view.contentDOM);
      await userEvent.keyboard("{Control>}f{/Control}");
      const panel = await waitFor(() => {
        const el = editor.querySelector<HTMLElement>(".cm-search");
        expect(el).not.toBeNull();
        return el!;
      });
      await expect(searchWords(panel).slice(0, 2)).toEqual(["Achar", "próxima"]);
      await userEvent.keyboard("{Escape}");
      editor.extensions = null;
      editor.removeAttribute("lang");

      // O mesmo editor o tempo todo, com o texto e o histórico.
      await expect(editor.view === view).toBe(true);
      await expect(editor.value).toBe(value);
      await userEvent.click(view.contentDOM);
      await userEvent.keyboard("{Control>}z{/Control}");
      await expect(editor.value).toBe('{\n  "a": 1\n}');

      // Fora da página ele não ouve a troca, e volta com o idioma do momento.
      const parent = editor.parentElement!;
      editor.remove();
      setArkLocale("pt");
      parent.append(editor);
      await waitFor(() => expect(shown()).toEqual(["Recolher linha", "Tab recua"]));
    } finally {
      setArkLocale(null);
    }
    await expect(shown()).toEqual(english);

    // Sem o elemento, pelas opções do `createCodeEditor`.
    const box = document.createElement("div");
    canvasElement.append(box);
    const instance = createCodeEditor(box, { lang: "es", localeJson: { go: "vamos" }, label: "Sem elemento" });
    await expect(["Find", "go"].map((text) => instance.view.state.phrase(text))).toEqual(["Buscar", "vamos"]);
    instance.setLocale("pt");
    await expect(["Find", "go"].map((text) => instance.view.state.phrase(text))).toEqual(["Localizar", "ir"]);
    instance.setLocale();
    await expect(instance.view.state.phrase("Find")).toBe("Find");
    instance.destroy();
    box.remove();
  }
};

export const Extensions = {
  args: { language: "text", theme: "light", readonly: true, minHeight: "8rem", extensions: true },
  parameters: {
    docs: {
      description: {
        story:
          '`extensions` (propriedade JS) soma extensões do CodeMirror do app às da lib, sem recriar o editor. Aqui, um visualizador de busca de código: uma gramática que a lib não traz (um Go resumido no formato das do `@codemirror/legacy-modes`, as que o `@codemirror/language-data` carrega pelo nome do arquivo, como no "Show code"), uma calha de blame posta antes da numeração com `Prec.high` e os resultados da busca destacados. A gramática do app sai com as cores do tema da lib e só vale com `language` em `text`: com outra linguagem, a da lib vence. A mesma referência atribuída de novo não reconfigura nada, então um app React passa uma lista estável (fora do render ou num `useMemo`).'
      }
    }
  },
  render: (args: StoryArgs) => createEditor(args),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const editor = canvasElement.querySelector("ark-code-editor") as ArkCodeEditor;
    const view = editor.view!;
    // O instrumentador do Storybook embrulha o que passa pelo expect: a identidade é comparada fora dele.
    expect(editor.extensions === EXAMPLE_EXTENSIONS).toBe(true);

    // A gramática do app com as cores do tema da lib (palavra-chave do tema claro).
    await waitFor(() => expect(tokenSpan(editor, "func")).toBeDefined());
    expect(getComputedStyle(tokenSpan(editor, "func")!).color).toBe("rgb(109, 40, 217)");
    // A calha do app antes da numeração (Prec.high), com o autor na primeira linha de cada bloco.
    expect(gutterOrder(editor)).toEqual(["blame", "numbers", "fold"]);
    const blame = Array.from(editor.querySelectorAll<HTMLElement>(".cm-blame .cm-gutterElement"))
      .map((el) => el.textContent)
      .filter(Boolean);
    expect(blame).toEqual(["ana · 2025-11-03", "bruno · 2026-02-17", "carla · 2026-09-30"]);
    expect(editor.querySelectorAll(".cm-search-hit").length).toBe(3);

    // Com uma linguagem da lib, a dela vence: a palavra-chave do Go deixa de ser pintada como tal.
    editor.setAttribute("language", "yaml");
    await waitFor(() =>
      expect(getComputedStyle(tokenSpan(editor, "func") ?? editor).color).not.toBe("rgb(109, 40, 217)")
    );
    editor.setAttribute("language", "text");
    await waitFor(() => expect(tokenSpan(editor, "func")).toBeDefined());

    // Tirar as extensões reconfigura o mesmo editor: texto intacto, sem calha, sem realce e sem destaques.
    editor.extensions = null;
    expect(editor.extensions).toEqual([]);
    expect(editor.view === view).toBe(true);
    await expect(editor.value).toBe(GO_SAMPLE);
    expect(gutterOrder(editor)).toEqual(["numbers", "fold"]);
    expect(tokenSpan(editor, "func")).toBeUndefined();
    expect(editor.querySelectorAll(".cm-search-hit").length).toBe(0);

    // Sem Prec, a calha do app entra depois das da lib.
    editor.extensions = [blameGutter];
    expect(gutterOrder(editor)).toEqual(["numbers", "fold", "blame"]);

    // De volta, e o recurso sobrevive a mover o elemento no DOM (o editor é recriado ao reconectar).
    editor.extensions = EXAMPLE_EXTENSIONS;
    expect(gutterOrder(editor)).toEqual(["blame", "numbers", "fold"]);
    const parent = editor.parentElement!;
    editor.remove();
    parent.append(editor);
    expect(editor.view === view).toBe(false);
    expect(gutterOrder(editor)).toEqual(["blame", "numbers", "fold"]);
    await waitFor(() => expect(tokenSpan(editor, "func")).toBeDefined());
    expect(editor.querySelectorAll(".cm-search-hit").length).toBe(3);
  }
};
