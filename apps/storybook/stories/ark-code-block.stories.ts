import { parser as javascript } from "@lezer/javascript";
import { parser as json } from "@lezer/json";
import { createCodeHighlighter, highlightCode } from "@tooark/code/highlight";
import type { ArkCodeHighlighter, ArkCodeHighlightRange } from "@tooark/core";
import type { ArkCodeBlock } from "@tooark/web-components";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { withDocs } from "./arg-docs";
import { textContrast } from "./contrast";

// Os parsers vêm do app (@lezer/json, @lezer/javascript); o realçador só liga as tags deles aos papéis --ark-syntax-*.
const highlight = createCodeHighlighter({
  json,
  javascript,
  typescript: javascript.configure({ dialect: "ts" })
});

const PACKAGE_JSON = `{
  "name": "@tooark/exemplo",
  "version": "1.12.0",
  "private": true,
  "workspaces": ["packages/*"],
  "scripts": { "build": null }
}`;

const TYPESCRIPT = `// Soma os itens do carrinho.
export function total(items: Array<{ price: number; qty: number }>): number {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}`;

const meta = {
  title: "Core/ArkCodeBlock",
  parameters: {
    docs: {
      description: {
        component:
          "Bloco de código só de leitura, sem editor: o texto vem de `code` (sempre texto, nunca HTML), em linhas próprias dentro de um `<pre>`. O realce é opcional e vem de fora: a propriedade JS `highlight` recebe `(code, language)` e devolve trechos `{ from, to, type }` com os papéis dos tokens `--ark-syntax-*`. `createCodeHighlighter` de `@tooark/code/highlight` monta um com os parsers do lezer que o app instala (`@lezer/json`, `@lezer/javascript`...), sem o CodeMirror. Opt-in: `line-numbers`, `highlight-lines` (em `<mark>`), `wrap`, `max-height`, `filename` e `copy`."
      }
    }
  },
  argTypes: withDocs("ark-code-block", {
    language: { control: "select", options: ["json", "typescript", "javascript", "text"] },
    filename: { control: "text" },
    lineNumbers: { control: "boolean" },
    highlightLines: { control: "text" },
    wrap: { control: "boolean" },
    maxHeight: { control: "text" },
    copy: { control: "boolean" },
    theme: { control: "select", options: ["auto", "light", "dark"] }
  }),
  args: {
    language: "json",
    filename: "package.json",
    lineNumbers: true,
    highlightLines: "3",
    wrap: false,
    maxHeight: "",
    copy: true,
    theme: "auto"
  }
};

export default meta;

type StoryArgs = {
  language: string;
  filename: string;
  lineNumbers: boolean;
  highlightLines: string;
  wrap: boolean;
  maxHeight: string;
  copy: boolean;
  theme: "auto" | "light" | "dark";
};

function createBlock(attrs: Record<string, string>, code: string, highlighter: ArkCodeHighlighter | null = highlight) {
  const el = document.createElement("ark-code-block") as ArkCodeBlock;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.code = code;
  el.highlight = highlighter;
  el.style.width = "36rem";
  el.style.maxWidth = "100%";
  return el;
}

const lines = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>("[data-ark-line]"));
const lineText = (line: HTMLElement) =>
  Array.from(line.childNodes)
    .filter((node) => !(node instanceof HTMLElement && node.getAttribute("aria-hidden") === "true"))
    .map((node) => node.textContent)
    .join("");

export const Playground = {
  render: (args: StoryArgs) => {
    const attrs: Record<string, string> = { language: args.language, theme: args.theme };
    if (args.filename) attrs.filename = args.filename;
    if (args.lineNumbers) attrs["line-numbers"] = "";
    if (args.highlightLines) attrs["highlight-lines"] = args.highlightLines;
    if (args.wrap) attrs.wrap = "";
    if (args.maxHeight) attrs["max-height"] = args.maxHeight;
    if (args.copy) attrs.copy = "";
    return createBlock(attrs, args.language === "json" ? PACKAGE_JSON : TYPESCRIPT);
  }
};

// Realce de TypeScript pelo parser do @lezer/javascript com `dialect: "ts"`, com o mesmo papel de cada trecho que o
// ark-code-editor pinta.
export const TypeScript = {
  render: () => createBlock({ language: "typescript", filename: "total.ts", "line-numbers": "", copy: "" }, TYPESCRIPT),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    const tokenOf = (text: string) =>
      Array.from(el.querySelectorAll<HTMLElement>("[data-ark-line] span:not([aria-hidden])")).find(
        (span) => span.textContent === text
      );
    await waitFor(() => expect(tokenOf("export")).toBeTruthy());
    await expect(tokenOf("export")).toHaveClass("ark:text-(--ark-syntax-keyword)");
    await expect(tokenOf("// Soma os itens do carrinho.")).toHaveClass("ark:text-(--ark-syntax-comment)");
    await expect(tokenOf("0")).toHaveClass("ark:text-(--ark-syntax-number)");
    await expect(tokenOf("number")).toHaveClass("ark:text-(--ark-syntax-keyword)");
    // A cor do token chega ao trecho e é outra que a da linha.
    const probe = document.createElement("span");
    probe.style.color = "var(--ark-syntax-keyword)";
    el.append(probe);
    const keyword = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(tokenOf("export") as HTMLElement).color).toBe(keyword);
    await expect(getComputedStyle(el.querySelector("[data-ark-line]") as HTMLElement).color).not.toBe(keyword);
  }
};

// Linhas: uma por linha do texto, números de linha fora da árvore de acessibilidade e da seleção, e as destacadas
// em <mark>. O texto de cada linha é exatamente o do código.
export const LinesAndHighlight = {
  tags: ["!autodocs"],
  render: () => createBlock({ language: "json", "line-numbers": "", "highlight-lines": "2-3, 6, x, 9" }, PACKAGE_JSON),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    const all = await waitFor(() => {
      const found = lines(el);
      expect(found).toHaveLength(7);
      return found;
    });
    await expect(all.map(lineText)).toEqual(PACKAGE_JSON.split("\n"));
    await expect(all.filter((line) => line.tagName === "MARK").map((line) => line.dataset.arkLine)).toEqual([
      "2",
      "3",
      "6"
    ]);
    const gutter = all[0].firstElementChild as HTMLElement;
    await expect(gutter).toHaveAttribute("aria-hidden", "true");
    await expect(gutter.textContent).toBe("1");
    await expect(getComputedStyle(gutter).userSelect).toBe("none");

    // Sem `line-numbers` a calha some; trocar o código redesenha.
    el.lineNumbers = false;
    await expect(el.querySelector('[data-ark-line] [aria-hidden="true"]')).toBeNull();
    el.code = "a\r\nb\n\nc";
    await expect(lines(el).map(lineText)).toEqual(["a", "b", "", "c"]);
    // Uma linha vazia ainda tem a altura de uma linha.
    await expect(lines(el)[2].getBoundingClientRect().height).toBeGreaterThan(8);
  }
};

// Rolagem: com `max-height` ou uma linha longa sem `wrap`, o <pre> entra na ordem de Tab para o teclado rolar; com
// `wrap` e sem altura máxima, não há rolagem e ele sai.
export const ScrollAndWrap = {
  tags: ["!autodocs"],
  render: () => {
    const long = `${"const valor = 1; ".repeat(20)}\n${Array.from({ length: 30 }, (_, i) => `linha ${i + 1}`).join("\n")}`;
    return createBlock({ language: "javascript", "max-height": "10rem" }, long);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    const pre = el.querySelector("pre") as HTMLElement;
    await waitFor(() => expect(pre).toHaveAttribute("tabindex", "0"));
    await expect(pre.getBoundingClientRect().height).toBeLessThanOrEqual(161);
    await userEvent.tab();
    await expect(document.activeElement).toBe(pre);

    el.maxHeight = null;
    el.wrap = true;
    await waitFor(() => expect(pre.hasAttribute("tabindex")).toBe(false));
    await expect(pre.scrollWidth).toBeLessThanOrEqual(pre.clientWidth + 1);
  }
};

// Texto do app nunca vira HTML, e trechos de um realçador inválidos (fora do texto, invertidos, sobrepostos, papel
// desconhecido) são descartados sem quebrar o desenho.
export const UntrustedInput = {
  tags: ["!autodocs"],
  render: () => {
    const code = `<img src=x onerror="alert(1)">\n<script>alert(2)</script>`;
    const ranges: ArkCodeHighlightRange[] = [
      { from: 0, to: 4, type: "keyword" },
      { from: 2, to: 6, type: "string" },
      { from: 10, to: 5, type: "number" },
      { from: 40, to: 9999, type: "comment" },
      { from: 5, to: 8, type: "bogus" },
      { from: Number.NaN, to: 3, type: "atom" }
    ];
    return createBlock({ language: "html" }, code, () => ranges);
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    await waitFor(() => expect(lines(el)).toHaveLength(2));
    await expect(el.querySelector("img, script")).toBeNull();
    await expect(lines(el).map(lineText)).toEqual([`<img src=x onerror="alert(1)">`, "<script>alert(2)</script>"]);
    const colored = Array.from(el.querySelectorAll<HTMLElement>("[data-ark-line] span"));
    await expect(colored.map((span) => [span.textContent, span.className])).toEqual([
      ["<img", "ark:text-(--ark-syntax-keyword)"]
    ]);
  }
};

// Cabeçalho: `filename` e `copy`; o botão copia o código inteiro, sem os números de linha.
export const HeaderAndCopy = {
  tags: ["!autodocs"],
  render: () => createBlock({ language: "json", filename: "package.json", copy: "", "line-numbers": "" }, PACKAGE_JSON),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    const header = await waitFor(() => el.querySelector('[data-ark="code-block-header"]') as HTMLElement);
    await expect(within(header).getByText("package.json")).toBeTruthy();
    const copy = el.querySelector("ark-copy-button") as HTMLElement;
    await expect(copy).toHaveAttribute("value", PACKAGE_JSON);
    el.code = "{}";
    await expect(copy).toHaveAttribute("value", "{}");
    // Sem nome de arquivo o botão fica sozinho no cabeçalho; sem os dois, o cabeçalho sai.
    el.filename = null;
    await expect(el.querySelector('[data-ark="code-block-filename"]')).toBeNull();
    await expect(el.querySelector("ark-copy-button")).toBe(copy);
    el.copy = false;
    await expect(el.querySelector('[data-ark="code-block-header"]')).toBeNull();
  }
};

// Os papéis de sintaxe sobre o fundo do bloco e sobre o de uma linha destacada, nos dois temas: acima de 4,5:1. O tema
// escuro fica sobre a própria `surface`, porque o `-soft` dele é translúcido.
export const SyntaxContrast = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    const types = ["keyword", "string", "number", "property", "comment", "atom", "punctuation", "invalid"];
    const code = types.join(" ");
    let at = 0;
    const ranges = types.map((type) => {
      const range = { from: at, to: at + type.length, type };
      at += type.length + 1;
      return range;
    });
    for (const theme of ["light", "dark"]) {
      const page = document.createElement("div");
      page.className = "grid gap-2 p-4";
      page.style.colorScheme = theme;
      page.style.background = "var(--ark-color-surface)";
      page.append(
        createBlock({ theme, "highlight-lines": "2" }, `${code}\n${code}`, () => [
          ...ranges,
          ...ranges.map((range) => ({ ...range, from: range.from + code.length + 1, to: range.to + code.length + 1 }))
        ])
      );
      wrap.append(page);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const problems: string[] = [];
    await waitFor(() => expect(canvasElement.querySelectorAll("[data-ark-line] span")).toHaveLength(32));
    for (const span of Array.from(canvasElement.querySelectorAll<HTMLElement>("[data-ark-line] span"))) {
      const ratio = textContrast(span);
      const where = `${span.closest("ark-code-block")?.getAttribute("theme")} ${span.closest("mark") ? "destacada" : "normal"}`;
      if (ratio < 4.5) problems.push(`${where} ${span.textContent}: ${ratio.toFixed(2)}`);
    }
    await expect(problems).toEqual([]);
  }
};

// O realçador de @tooark/code/highlight: trechos em ordem, sem sobreposição, com os papéis do editor; linguagem sem
// parser (ou nenhuma) não realça.
export const Highlighter = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async () => {
    const code = '{"a": 1, "b": [true, null, "x"]}';
    const ranges = highlightCode(code, json);
    const pick = (type: string) => ranges.filter((r) => r.type === type).map((r) => code.slice(r.from, r.to));
    await expect(pick("property")).toEqual(['"a"', '"b"']);
    await expect(pick("number")).toEqual(["1"]);
    await expect(pick("atom")).toEqual(["true", "null"]);
    await expect(pick("string")).toEqual(['"x"']);
    for (let i = 1; i < ranges.length; i += 1) await expect(ranges[i].from >= ranges[i - 1].to).toBe(true);
    await expect(highlight(code, "JSON")).toEqual(ranges);
    await expect(highlight(code, "yaml")).toBeNull();
    await expect(highlight(code, null)).toBeNull();
  }
};

// Hooks de E2E: o host e as partes levam `data-ark="code-block[-parte]"`, e o `testid` vai sufixado.
export const TestHooks = {
  tags: ["!autodocs"],
  render: () =>
    createBlock({ language: "json", filename: "a.json", copy: "", testid: "exemplo" }, '{"a": 1}\n{"b": 2}'),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByTestId("exemplo")).toBe(el));
    await expect(el).toHaveAttribute("data-ark", "code-block");
    for (const part of ["header", "filename", "copy", "pre", "code"]) {
      await expect(canvas.getByTestId(`exemplo-${part}`)).toHaveAttribute("data-ark", `code-block-${part}`);
    }
    await expect(canvas.getAllByTestId("exemplo-line")).toHaveLength(2);
    el.setAttribute("testid", "outro");
    await expect(canvas.getAllByTestId("outro-line")).toHaveLength(2);
  }
};
