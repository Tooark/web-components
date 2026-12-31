import type { ArkKvRow, ArkKvValueField } from "@tooark/core";
import { expect, userEvent, waitFor, within } from "storybook/test";

// O que os campos fazem pensando no celular: a letra que o Safari do iPhone não amplia, o teclado que aparece e a
// câmera. Cada um é ligado por uma variável de CSS ou por um atributo; sem eles, o campo é o de sempre.
const meta = {
  title: "Integration/Phone Fields",
  // Só testes (não há o que ver): rodam na suíte, mas ficam fora da barra lateral e da página de docs.
  tags: ["!dev", "!autodocs"]
};

export default meta;

type Ctx = { canvasElement: HTMLElement };

type Field = { tag: string; control: string; attrs?: Record<string, string> };

const OPTIONS = JSON.stringify([
  { value: "a", label: "Alfa" },
  { value: "b", label: "Beta" }
]);

const FIELDS: Field[] = [
  { tag: "ark-input", control: "input" },
  { tag: "ark-textarea", control: "textarea" },
  { tag: "ark-select", control: "select", attrs: { options: OPTIONS } },
  { tag: "ark-combobox", control: '[role="combobox"]', attrs: { options: OPTIONS } },
  { tag: "ark-datepicker", control: "input", attrs: { input: "", mode: "date" } }
];

function el(tag: string, attrs: Record<string, string> = {}, ...children: Array<Node | string>): HTMLElement {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

const grid = (...children: HTMLElement[]): HTMLElement =>
  el("div", { class: "grid justify-items-start gap-4" }, ...children);

/** Define a letra mínima na raiz, como o CSS do app, e a tira no fim. */
async function withSmallestLetter(value: string, check: () => Promise<void>): Promise<void> {
  const { style } = document.documentElement;
  style.setProperty("--ark-field-font-min", value);
  try {
    await check();
  } finally {
    style.removeProperty("--ark-field-font-min");
  }
}

const pixels = (value: string): number => Math.round(Number.parseFloat(value) * 100) / 100;

// --- Letra mínima ---

/** Letra e linha de cada `size`, em px: as do token `text-*` de cada um. */
const TEXT = { xs: [12, 16], sm: [12, 16], md: [14, 20], lg: [16, 24], xl: [18, 28] } as const;

// O Safari do iPhone amplia a página ao focar um campo com letra menor que 16 px, e ela fica ampliada. Com
// `--ark-field-font-min: 16px` a letra passa a 16 px onde era menor. A linha cresce o mesmo tanto, e o campo de uma
// linha continua na altura do controle a partir de `md`.
export const SmallestLetter = {
  render: () =>
    grid(
      ...Object.keys(TEXT).flatMap((size) => FIELDS.map(({ tag, attrs }) => el(tag, { ...attrs, label: tag, size })))
    ),
  play: async ({ canvasElement }: Ctx) => {
    const hosts = Array.from((canvasElement.firstElementChild as HTMLElement).children) as HTMLElement[];
    const measure = () =>
      hosts.map((host, index) => {
        const field = host.querySelector(FIELDS[index % FIELDS.length].control) as HTMLElement;
        const { fontSize, lineHeight } = getComputedStyle(field);
        return {
          name: `${host.localName} ${host.getAttribute("size")}`,
          size: host.getAttribute("size") as keyof typeof TEXT,
          letter: pixels(fontSize),
          line: pixels(lineHeight),
          height: pixels(String(field.getBoundingClientRect().height))
        };
      });
    const before = measure();
    await expect(before).toHaveLength(25);
    for (const { name, size, letter, line } of before)
      await expect([name, letter, line]).toEqual([name, ...TEXT[size]]);

    for (const value of ["16px", "1rem"]) {
      await withSmallestLetter(value, async () => {
        for (const [index, now] of measure().entries()) {
          const { name, size, letter, line, height } = before[index];
          const grown = Math.max(16 - letter, 0);
          await expect([name, now.letter, now.line]).toEqual([name, letter + grown, line + grown]);
          const oneLine = !name.startsWith("ark-textarea");
          if (oneLine && size !== "xs" && size !== "sm") await expect([name, now.height]).toEqual([name, height]);
        }
      });
    }
    await expect(measure()).toEqual(before);

    // Uma letra maior que o mínimo fica como está, e com outra letra no CSS do app a linha acompanha a dele.
    await withSmallestLetter("10px", async () => expect(measure()).toEqual(before));
    const field = canvasElement.querySelector('ark-input[size="md"] input') as HTMLElement;
    field.style.fontSize = "28px";
    await expect(pixels(getComputedStyle(field).lineHeight)).toBe(40);
  }
};

// O texto do editor de código e o do wysiwyg também são campos, e os do painel de busca e do link também.
export const SmallestLetterInTheEditors = {
  render: () =>
    grid(
      el("ark-code-editor", { "aria-label": "Consulta", language: "json" }),
      el("ark-wysiwyg-editor", { "aria-label": "Texto", lang: "pt", toolbar: "heading,link" })
    ),
  play: async ({ canvasElement }: Ctx) => {
    const code = await waitFor(() => {
      const content = canvasElement.querySelector<HTMLElement>("ark-code-editor .cm-content");
      expect(content).not.toBeNull();
      return content as HTMLElement;
    });
    await userEvent.click(code);
    await userEvent.keyboard("{Control>}f{/Control}");
    await waitFor(() => expect(canvasElement.querySelector(".cm-search input")).not.toBeNull());
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Link" }));
    await waitFor(() => expect(canvasElement.querySelector(".ark-wysiwyg__input")).not.toBeNull());

    const parts = [".cm-content", ".cm-search input", ".ProseMirror", ".ark-wysiwyg__select", ".ark-wysiwyg__input"];
    const letters = (): number[] =>
      parts.map((part) => pixels(getComputedStyle(canvasElement.querySelector(part) as HTMLElement).fontSize));
    const page = pixels(getComputedStyle(canvasElement).fontSize);
    await expect(letters()).toEqual([14, 12, page, 13, 13]);
    await withSmallestLetter("18px", async () => expect(letters()).toEqual([18, 18, 18, 18, 18]));
    // A letra do texto do wysiwyg continua sendo a que o app der, por qualquer regra.
    const style = document.createElement("style");
    style.textContent = "@layer components { .ProseMirror { font-size: 15px } }";
    canvasElement.append(style);
    await withSmallestLetter("18px", async () => expect(letters()[2]).toBe(15));
  }
};

// --- Teclado ---

const KEYBOARD: Array<[name: string, value: string, other: string]> = [
  ["inputmode", "numeric", "email"],
  ["enterkeyhint", "next", "search"],
  ["autocapitalize", "none", "words"],
  ["autocorrect", "off", "on"]
];

// O teclado do celular lê o campo que tem o foco, e o app escreve no host. Quem já escrevia direto no campo continua
// valendo: sem o atributo no host fica o que está lá, e isso volta quando o do host sai.
export const KeyboardAttributes = {
  render: () => grid(...FIELDS.map(({ tag, attrs }) => el(tag, { ...attrs, label: tag }))),
  play: async ({ canvasElement }: Ctx) => {
    for (const { tag, control } of FIELDS.filter(({ tag }) => tag !== "ark-select")) {
      const host = canvasElement.querySelector(tag) as HTMLElement;
      const field = host.querySelector(control) as HTMLElement;
      const read = (): Array<string | null> => [tag, ...KEYBOARD.map(([name]) => field.getAttribute(name))];
      const written = (column: 1 | 2): string[] => [tag, ...KEYBOARD.map((row) => row[column])];
      await expect(read()).toEqual([tag, null, null, null, null]);

      for (const [name, value] of KEYBOARD) host.setAttribute(name, value);
      await expect(read()).toEqual(written(1));
      for (const [name, , other] of KEYBOARD) host.setAttribute(name, other);
      await expect(read()).toEqual(written(2));
      for (const [name] of KEYBOARD) host.removeAttribute(name);
      await expect(read()).toEqual([tag, null, null, null, null]);

      field.setAttribute("autocapitalize", "characters");
      host.setAttribute("size", "lg");
      await expect(field).toHaveAttribute("autocapitalize", "characters");
      host.setAttribute("autocapitalize", "none");
      await expect(field).toHaveAttribute("autocapitalize", "none");
      host.removeAttribute("autocapitalize");
      await expect(field).toHaveAttribute("autocapitalize", "characters");
    }
  }
};

// Com a senha à vista a correção e a maiúscula automáticas ficam desligadas, para ela não virar uma palavra do teclado;
// escondida de novo, volta o que o app pediu, também o que mudou enquanto ela estava à vista.
export const RevealedPasswordHasNoCorrection = {
  render: () => el("ark-input", { type: "password", reveal: "", label: "Senha", autocapitalize: "words" }),
  play: async ({ canvasElement }: Ctx) => {
    const host = canvasElement.querySelector("ark-input") as HTMLElement;
    const field = host.querySelector("input") as HTMLInputElement;
    const read = (): Array<string | null> =>
      ["type", "autocapitalize", "autocorrect"].map((n) => field.getAttribute(n));
    const toggle = within(canvasElement).getByRole("button");
    await expect(read()).toEqual(["password", "words", null]);
    await userEvent.click(toggle);
    await expect(read()).toEqual(["text", "off", "off"]);
    host.setAttribute("autocapitalize", "characters");
    host.setAttribute("autocorrect", "on");
    await expect(read()).toEqual(["text", "off", "off"]);
    await userEvent.click(toggle);
    await expect(read()).toEqual(["password", "characters", "on"]);
    host.removeAttribute("autocapitalize");
    host.removeAttribute("autocorrect");
    await expect(read()).toEqual(["password", null, null]);
  }
};

// Uma chave de cabeçalho ou de variável com a primeira letra trocada pelo teclado é outra chave. A descrição é texto
// corrido e fica com o padrão do celular, e a célula do app decide a dela.
export const KeyValueRowsHaveNoCorrection = {
  render: () => {
    const editor = el("ark-kv-editor", { lang: "pt", description: "", autocapitalize: "none", autocorrect: "off" });
    (editor as HTMLElement & { rows: ArkKvRow[] }).rows = [
      { id: "a", key: "apiKey", value: "abc", enabled: true, description: "Do ambiente" }
    ];
    return editor;
  },
  play: async ({ canvasElement }: Ctx) => {
    const editor = canvasElement.querySelector("ark-kv-editor") as HTMLElement & {
      add: () => void;
      valueField: ArkKvValueField | null;
    };
    const read = (part: string): Array<string | null> => {
      const field = editor.querySelector(`[data-ark="kv-editor-${part}"] :is(input, textarea)`) as HTMLElement;
      return ["autocapitalize", "autocorrect"].map((name) => field.getAttribute(name));
    };
    for (const part of ["key", "value", "bulk"]) await expect([part, ...read(part)]).toEqual([part, "none", "off"]);
    await expect(read("description")).toEqual([null, null]);

    // A linha nova nasce com os mesmos, e tirar os do host tira os de todas.
    editor.add();
    const keys = Array.from(editor.querySelectorAll('[data-ark="kv-editor-key"] input'));
    await expect(keys.map((key) => key.getAttribute("autocapitalize"))).toEqual(["none", "none"]);
    editor.valueField = () => document.createElement("ark-textarea");
    await expect(read("value")).toEqual([null, null]);
    editor.removeAttribute("autocapitalize");
    editor.removeAttribute("autocorrect");
    for (const part of ["key", "bulk"]) await expect([part, ...read(part)]).toEqual([part, null, null]);
  }
};

// `capture` só vale no input de arquivo, que é interno: é ele que faz o celular abrir a câmera.
export const CameraInTheFileField = {
  render: () => el("ark-file-input", { label: "Foto do documento", accept: "image/*", capture: "environment" }),
  play: async ({ canvasElement }: Ctx) => {
    const host = canvasElement.querySelector("ark-file-input") as HTMLElement;
    const field = host.querySelector('input[type="file"]') as HTMLInputElement;
    await expect(field).toHaveAttribute("capture", "environment");
    host.setAttribute("capture", "user");
    await expect(field).toHaveAttribute("capture", "user");
    host.removeAttribute("capture");
    await expect(field).not.toHaveAttribute("capture");
  }
};
