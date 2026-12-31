import { parser as javascript } from "@lezer/javascript";
import { parser as json } from "@lezer/json";
import { createCodeHighlighter, highlightCode } from "@tooark/code/highlight";
import { type ArkCodeHighlighter, type ArkCodeHighlightRange, setArkLocale } from "@tooark/core";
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

const CHANGE = `import { registerTooarkComponents } from "@tooark/web-components";
import { setArkLocale } from "@tooark/core";

registerTooarkComponents();
document.querySelector("ark-calendar").lang = "pt-BR";
setArkLocale("pt-BR");`;

export const AddedAndRemovedLines = {
  parameters: {
    docs: {
      description: {
        story:
          '`added-lines` e `removed-lines`, na notação do `highlight-lines`, mostram uma mudança: fundo verde ou vermelho e um sinal de mais ou de menos na margem, fora da seleção. O leitor de tela ouve "Linha acrescentada" ou "Linha removida" antes do código, no idioma do bloco, e o botão de copiar leva o código de depois, sem as linhas removidas.'
      }
    }
  },
  render: () =>
    createBlock(
      {
        language: "typescript",
        filename: "main.ts",
        "line-numbers": "",
        "added-lines": "2,6",
        "removed-lines": "5",
        copy: ""
      },
      CHANGE
    ),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    await waitFor(() => expect(lines(el)).toHaveLength(6));
    const tags = () => lines(el).map((line) => line.tagName);
    const gutters = () => lines(el).map((line) => line.querySelector('[aria-hidden="true"]')?.textContent);
    const copied = () => el.querySelector("ark-copy-button")?.getAttribute("value");
    const source = CHANGE.split("\n");

    // O elemento diz o que a linha é, e o sinal fica ao lado do número, fora da seleção e da árvore de acessibilidade.
    await expect(tags()).toEqual(["SPAN", "INS", "SPAN", "SPAN", "DEL", "INS"]);
    await expect(within(el).getAllByRole("insertion")).toHaveLength(2);
    await expect(within(el).getAllByRole("deletion")).toHaveLength(1);
    await expect(gutters()).toEqual(["1", "2+", "3", "4", "5-", "6+"]);
    // Nem o sublinhado nem o risco do navegador, e o código na mesma coluna em todas as linhas.
    await expect(lines(el).every((line) => getComputedStyle(line).textDecorationLine === "none")).toBe(true);
    const columns = lines(el).map((line) =>
      Math.round(line.querySelector('[aria-hidden="true"]')!.getBoundingClientRect().right)
    );
    await expect(new Set(columns).size).toBe(1);
    await expect(copied()).toBe(source.filter((_, index) => index !== 4).join("\n"));

    // O que o leitor de tela ouve segue o idioma do bloco e, sem ele, o do app.
    await expect(lineText(lines(el)[4])).toBe(`Removed line: ${source[4]}`);
    el.lang = "pt";
    await expect(lineText(lines(el)[4])).toBe(`Linha removida: ${source[4]}`);
    await expect(lineText(lines(el)[1])).toBe(`Linha acrescentada: ${source[1]}`);
    el.removeAttribute("lang");
    try {
      setArkLocale("es");
      await expect(lineText(lines(el)[5])).toBe(`Línea añadida: ${source[5]}`);
    } finally {
      setArkLocale(null);
    }
    const note = lines(el)[4].querySelector<HTMLElement>(":scope > span:not([aria-hidden])")!;
    await expect(note.getBoundingClientRect().width).toBeLessThanOrEqual(1);
    await expect(getComputedStyle(note).userSelect).toBe("none");

    // Sem os números, só os sinais; e uma linha em duas listas tem um sinal só.
    el.lineNumbers = false;
    await expect(gutters()).toEqual(["", "+", "", "", "-", "+"]);
    el.highlightLines = "1-2";
    el.addedLines = "2,5";
    await expect(tags()).toEqual(["MARK", "INS", "SPAN", "SPAN", "INS", "SPAN"]);
    await expect(copied()).toBe(CHANGE);

    // Sem as duas listas, o bloco de sempre.
    el.addedLines = null;
    el.removedLines = null;
    await expect(tags()).toEqual(["MARK", "MARK", "SPAN", "SPAN", "SPAN", "SPAN"]);
    await expect(el.querySelector('[data-ark-line] [aria-hidden="true"]')).toBeNull();

    // O texto escondido rola com a linha dele: um bloco com altura máxima não deixa a página mais alta.
    el.maxHeight = "6rem";
    el.code = Array.from({ length: 200 }, (_, index) => `linha ${index + 1}`).join("\n");
    const height = document.documentElement.scrollHeight;
    el.addedLines = "1-200";
    await expect(lines(el)[199].tagName).toBe("INS");
    await expect(document.documentElement.scrollHeight).toBe(height);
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

const part = (el: HTMLElement, name: string) => el.querySelector(`[data-ark="code-block-${name}"]`) as HTMLElement;

// Com rolagem, a parada do Tab diz o que é: um grupo com o `aria-label` do bloco, o nome do arquivo ou "Código" no
// idioma dele. Sem rolagem, nada disso fica no <pre>. O papel não é `region`: cada bloco de uma documentação viraria um
// ponto de referência da página.
export const ScrollAreaName = {
  tags: ["!autodocs"],
  render: () => createBlock({ copy: "", lang: "pt" }, "const valor = 1; ".repeat(20)),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    const pre = el.querySelector("pre") as HTMLElement;
    await waitFor(() => expect(pre).toHaveAttribute("tabindex", "0"));
    await expect(within(el).getByRole("group", { name: "Código" })).toBe(pre);
    // O botão de copiar do cabeçalho segue o mesmo idioma.
    await expect(within(el).getByRole("button", { name: "Copiar" })).toBeTruthy();
    el.lang = "en";
    await expect(within(el).getByRole("group", { name: "Code" })).toBe(pre);
    await expect(within(el).getByRole("button", { name: "Copy" })).toBeTruthy();
    el.setAttribute("locale-json", '{"codeBlock":"Snippet"}');
    await expect(within(el).getByRole("group", { name: "Snippet" })).toBe(pre);
    el.filename = "valor.js";
    await expect(within(el).getByRole("group", { name: "valor.js" })).toBe(pre);
    el.setAttribute("aria-label", "Exemplo de valor");
    await expect(within(el).getByRole("group", { name: "Exemplo de valor" })).toBe(pre);
    el.wrap = true;
    await waitFor(() => expect(pre.hasAttribute("tabindex")).toBe(false));
    await expect([pre.getAttribute("role"), pre.getAttribute("aria-label")]).toEqual([null, null]);
  }
};

// A fonte de código do app (`--ark-font-mono`) vale no bloco inteiro: o navegador dá ao <code> uma fonte própria, e só
// o nome do arquivo mudava.
export const CodeFont = {
  tags: ["!autodocs"],
  render: () => {
    const el = createBlock({ filename: "total.ts" }, TYPESCRIPT);
    el.style.setProperty("--ark-font-mono", "Georgia, serif");
    return el;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const el = canvasElement.querySelector("ark-code-block") as ArkCodeBlock;
    for (const wrap of [false, true]) {
      el.wrap = wrap;
      const fonts = ["filename", "pre", "code"].map((name) => getComputedStyle(part(el, name)).fontFamily);
      await expect(fonts).toEqual(Array(3).fill("Georgia, serif"));
    }
  }
};

const BLANK_LINES = `// Um grupo.
const a = 1;

function b() {

\treturn a;
}


b();`;

// Quem seleciona o código e copia leva o texto inteiro, com as linhas em branco e sem os números: a linha em branco
// ocupava o lugar dela na tela e sumia do texto colado. O Ctrl+C e o Ctrl+V são os de verdade, pelo Playwright, porque
// o que um script lê da seleção nem sempre é o que o navegador copia. Esse teclado só existe na suíte.
export const CopiedSelection = {
  tags: ["!autodocs"],
  render: () => {
    const page = document.createElement("div");
    page.className = "grid gap-4";
    page.append(
      createBlock({ language: "javascript" }, BLANK_LINES),
      createBlock({ language: "javascript", "line-numbers": "", "highlight-lines": "2-3" }, BLANK_LINES),
      createBlock({ wrap: "" }, BLANK_LINES, null)
    );
    const field = document.createElement("textarea");
    field.setAttribute("aria-label", "Texto colado");
    field.rows = 10;
    page.append(field);
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const { userEvent: keyboard } = await import("vitest/browser");
    const field = canvasElement.querySelector("textarea") as HTMLTextAreaElement;
    // A story corre num iframe, e o teclado de verdade vai para a janela que tem o foco.
    window.focus();
    for (const el of canvasElement.querySelectorAll<ArkCodeBlock>("ark-code-block")) {
      await waitFor(() => expect(lines(el)).toHaveLength(10));
      field.value = "";
      field.blur();
      getSelection()?.selectAllChildren(part(el, "code"));
      await keyboard.copy();
      field.focus();
      await keyboard.paste();
      await waitFor(() => expect(field.value).toBe(BLANK_LINES));
    }
  }
};

/** As caixas de uma letra no texto de uma linha sem realce, uma por ocorrência. */
function letterBoxes(line: HTMLElement, letter: string): DOMRect[] {
  const text = line.lastChild as Text;
  const boxes: DOMRect[] = [];
  for (let at = text.data.indexOf(letter); at >= 0; at = text.data.indexOf(letter, at + 1)) {
    const range = document.createRange();
    range.setStart(text, at);
    range.setEnd(text, at + 1);
    boxes.push(range.getBoundingClientRect());
  }
  return boxes;
}

// Um tab vale 4 colunas, com e sem números de linha, e seja qual for o `tab-size` da página (o padrão do navegador é
// 8). O número ficava dentro do texto da linha, e o tab recuava só o que sobrava: 1 coluna, 3 ou 5, conforme a
// quantidade de linhas. O WebKit arredonda o tab para baixo, daí a folga.
export const TabColumns = {
  tags: ["!autodocs"],
  render: () => {
    const page = document.createElement("div");
    page.className = "grid gap-4";
    page.style.setProperty("tab-size", "8");
    for (const numbers of [false, true]) {
      for (const total of [4, 12, 120]) {
        const code = ["x", "\tx", ...Array.from({ length: total - 2 }, () => "x")].join("\n");
        page.append(createBlock({ "max-height": "6rem", ...(numbers ? { "line-numbers": "" } : {}) }, code, null));
      }
    }
    return page;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const blocks = Array.from(canvasElement.querySelectorAll<ArkCodeBlock>("ark-code-block"));
    for (const el of blocks) {
      const [plain, tabbed] = lines(el)
        .slice(0, 2)
        .map((line) => letterBoxes(line, "x")[0]);
      const columns = (tabbed.left - plain.left) / plain.width;
      await expect(columns).toBeGreaterThan(3);
      await expect(columns).toBeLessThan(4.2);
    }

    // Com `wrap`, a continuação de uma linha longa fica na coluna do código, e não na do número.
    const el = blocks[3];
    el.wrap = true;
    el.code = "palavra ".repeat(80).trim();
    const words = letterBoxes(lines(el)[0], "p");
    const starts = words
      .filter((box, index) => index === 0 || box.top > words[index - 1].top + 1)
      .map((box) => box.left);
    await expect(starts.length).toBeGreaterThan(1);
    await expect(Math.max(...starts) - Math.min(...starts)).toBeLessThan(1);
    const number = lines(el)[0].firstElementChild as HTMLElement;
    await expect(starts[0]).toBeGreaterThan(number.getBoundingClientRect().left + 10);
  }
};

// Um realçador que lança só perde a cor: o texto aparece, e o próximo desenho tenta outra vez. O bloco ficava vazio, ou
// com o código anterior, enquanto o botão de copiar já entregava o novo.
export const HighlighterThatThrows = {
  tags: ["!autodocs"],
  render: () => document.createElement("div"),
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const reported: string[] = [];
    // O bloco relata o erro como um que ninguém tratou; aqui ele é esperado, e não pode reprovar a story.
    const swallow = (event: ErrorEvent): void => {
      reported.push(event.message);
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener("error", swallow, true);
    try {
      let ready = false;
      const el = createBlock({ language: "javascript" }, "const a = 1;", (code) => {
        if (!ready) throw new Error("gramática ainda não carregada");
        return [{ from: 0, to: code.indexOf(" "), type: "keyword" }];
      });
      const drawn = () => [lines(el).map(lineText).join("\n"), el.querySelectorAll("[data-ark-line] span").length];
      canvasElement.append(el);
      await expect(drawn()).toEqual(["const a = 1;", 0]);
      el.code = "let b = 2;";
      await expect(drawn()).toEqual(["let b = 2;", 0]);
      await expect(reported).toHaveLength(2);
      await expect(reported[0]).toContain("gramática ainda não carregada");
      ready = true;
      el.wrap = true;
      await expect(drawn()).toEqual(["let b = 2;", 1]);
      await expect(reported).toHaveLength(2);
    } finally {
      window.removeEventListener("error", swallow, true);
    }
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

// Os papéis de sintaxe, os números e os sinais sobre o fundo do bloco e sobre o de uma linha destacada, acrescentada e
// removida, nos dois temas: acima de 4,5:1. O tema escuro fica sobre a própria `surface`, porque o `-soft` dele é
// translúcido.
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
        createBlock(
          { theme, "line-numbers": "", "highlight-lines": "2", "added-lines": "3", "removed-lines": "4" },
          [code, code, code, code].join("\n"),
          () =>
            [0, 1, 2, 3].flatMap((line) => {
              const start = line * (code.length + 1);
              return ranges.map((range) => ({ ...range, from: range.from + start, to: range.to + start }));
            })
        )
      );
      wrap.append(page);
    }
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const problems: string[] = [];
    // Os 64 trechos, e em cada linha a calha, o lugar do sinal e, nas que mudaram, o texto escondido.
    await waitFor(() => expect(canvasElement.querySelectorAll("[data-ark-line] span")).toHaveLength(84));
    for (const span of Array.from(canvasElement.querySelectorAll<HTMLElement>("[data-ark-line] span"))) {
      const ratio = textContrast(span);
      const theme = span.closest("ark-code-block")?.getAttribute("theme");
      const line = span.closest("[data-ark-line]")?.localName;
      if (ratio < 4.5) problems.push(`${theme} ${line} ${span.textContent}: ${ratio.toFixed(2)}`);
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

// A receita do README para um caminho longo em `filename`: ele quebra em vez de perder o fim, onde está o nome do
// arquivo, e o botão de copiar fica no lugar.
export const LongFileName = {
  tags: ["!autodocs"],
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    wrap.style.width = "18rem";
    const style = document.createElement("style");
    style.textContent = `.caminho-longo [data-ark="code-block-filename"] { white-space: normal; overflow-wrap: anywhere; }`;
    const filename = "configuracoes/producao/regiao-metropolitana/pedidos-consolidados-por-unidade.json";
    const recipe = createBlock({ filename, copy: "" }, "{}");
    recipe.classList.add("caminho-longo");
    wrap.append(style, createBlock({ filename, copy: "" }, "{}"), recipe);
    return wrap;
  },
  play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const [cut, whole] = Array.from(canvasElement.querySelectorAll<ArkCodeBlock>("ark-code-block"));
    const hidden = (el: ArkCodeBlock) => part(el, "filename").scrollWidth - part(el, "filename").clientWidth;
    await expect(hidden(cut)).toBeGreaterThan(40);
    await expect(hidden(whole)).toBe(0);
    await expect(part(whole, "header").offsetHeight).toBeGreaterThan(part(cut, "header").offsetHeight);
    const left = (el: ArkCodeBlock) => Math.round(part(el, "copy").getBoundingClientRect().left);
    await expect(left(whole)).toBe(left(cut));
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
