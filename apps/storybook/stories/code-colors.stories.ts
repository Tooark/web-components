import { StreamLanguage } from "@codemirror/language";
import type { ArkCodeEditor } from "@tooark/code";
import { diagramCss } from "@tooark/diagram";
import type { ArkSyntaxType } from "@tooark/tokens";
import { expect, waitFor } from "storybook/test";
import { textContrast } from "./contrast";

const meta = {
  title: "Core/CodeColors",
  // Verificação das cores, não um componente: roda na suíte, mas fica fora da barra lateral e das docs.
  tags: ["!dev", "!autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "As cores de sintaxe (`--ark-syntax-*`) têm contraste de pelo menos 4,5:1 (WCAG 1.4.3) sobre a superfície, a linha ativa do editor e o fundo do `ark-code-block`, nos dois temas, e as cores de reserva do `@tooark/code` e do `@tooark/diagram`, usadas numa página sem os tokens, são as dos tokens."
      }
    }
  }
};

export default meta;

type Ctx = { canvasElement: HTMLElement };
type Side = "light" | "dark";
type Rgba = [number, number, number, number];

const SIDES: Side[] = ["light", "dark"];
const ROLES: ArkSyntaxType[] = ["keyword", "string", "number", "property", "comment", "atom", "punctuation", "invalid"];

// Uma linguagem de brinquedo: cada palavra é pintada no papel que ela nomeia, então os oito aparecem numa linha só.
const roles = StreamLanguage.define({
  token: (stream) => {
    if (stream.eatSpace()) return null;
    stream.eatWhile(/\w/);
    const word = stream.current();
    return word === "property" ? "propertyName" : word;
  }
});

function rolesEditor(theme: Side): ArkCodeEditor {
  const editor = document.createElement("ark-code-editor") as ArkCodeEditor;
  editor.setAttribute("aria-label", `Papéis (${theme})`);
  editor.setAttribute("theme", theme);
  editor.setAttribute("min-height", "0");
  editor.extensions = roles;
  editor.value = `${ROLES.join(" ")}\n${ROLES.join(" ")}`;
  return editor;
}

/** Os nós pintados de uma linha, na ordem dos papéis. */
function painted(line: Element): HTMLElement[] {
  return Array.from(line.querySelectorAll<HTMLElement>("span")).filter((span) =>
    ROLES.includes(span.textContent as ArkSyntaxType)
  );
}

export const SyntaxAgainstSurfaces = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    for (const theme of SIDES) {
      const empty = document.createElement("ark-code-editor");
      empty.setAttribute("aria-label", `Vazio (${theme})`);
      empty.setAttribute("theme", theme);
      empty.setAttribute("min-height", "0");
      empty.setAttribute("placeholder", "Cole o corpo da requisição...");
      const block = document.createElement("ark-code-block");
      block.style.colorScheme = theme;
      block.code = ROLES.join(" ");
      block.highlight = (code) =>
        ROLES.map((type) => ({ from: code.indexOf(type), to: code.indexOf(type) + type.length, type }));
      wrap.append(rolesEditor(theme), empty, block);
    }
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const editors = Array.from(canvasElement.querySelectorAll<ArkCodeEditor>('ark-code-editor[aria-label^="Papéis"]'));
    const lines = (editor: ArkCodeEditor): HTMLElement[] =>
      Array.from(editor.querySelectorAll<HTMLElement>(".cm-line"));
    await waitFor(() => {
      for (const editor of editors) expect(painted(lines(editor)[0]).length).toBe(ROLES.length);
    });
    const blocks = Array.from(canvasElement.querySelectorAll("ark-code-block"));
    await expect(blocks.map((block) => painted(block).length)).toEqual([ROLES.length, ROLES.length]);

    const below: string[] = [];
    const check = (where: string, el: HTMLElement): void => {
      const ratio = textContrast(el);
      if (ratio < 4.5) below.push(`${where} ${el.textContent}: ${ratio.toFixed(2)}`);
    };
    for (const [index, side] of SIDES.entries()) {
      const [active, other] = lines(editors[index]);
      await expect(active.classList.contains("cm-activeLine")).toBe(true);
      for (const span of painted(active)) check(`${side} linha ativa`, span);
      for (const span of painted(other)) check(`${side} superfície`, span);
      for (const span of painted(blocks[index])) check(`${side} ark-code-block`, span);
    }
    // O placeholder fica na linha ativa do documento vazio, e o número dela sobre o realce da calha.
    for (const el of canvasElement.querySelectorAll<HTMLElement>(".cm-placeholder")) check("placeholder", el);
    for (const el of canvasElement.querySelectorAll<HTMLElement>(".cm-lineNumbers .cm-activeLineGutter")) {
      check("número da linha ativa", el);
    }
    await expect(below).toEqual([]);
  }
};

// --- Cores de reserva ---

// Reserva própria: sem os tokens, a busca e o item escolhido das sugestões usam outro par, e o contorno do editor, cujo
// token só tem valor com a preferência por mais contraste, é o `border`.
const OWN_FALLBACK = /^--ark-color-(?:warning-soft|warning-border|primary-soft|primary-soft-fg|control-border)$/;

/** Pares [token, reserva] de cada `var(--ark-color-x, reserva)` de um CSS; a reserva pode ter parênteses dentro. */
function fallbackPairs(css: string): Array<[token: string, fallback: string]> {
  const pairs: Array<[string, string]> = [];
  for (const match of css.matchAll(/var\((--ark-color-[\w-]+),\s*/g)) {
    const start = match.index + match[0].length;
    let depth = 1;
    let end = start;
    while (depth > 0 && end < css.length) {
      if (css[end] === "(") depth++;
      if (css[end] === ")") depth--;
      end++;
    }
    pairs.push([match[1], css.slice(start, end - 1).trim()]);
  }
  return pairs;
}

/** A cor como o canvas a pinta (sRGB de 8 bits), lida num nó-sonda de `root` no lado pedido. */
function paint(root: HTMLElement, color: string, side: Side): Rgba {
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;color-scheme:${side}`;
  probe.style.color = color;
  root.append(probe);
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = getComputedStyle(probe).color;
  context.fillRect(0, 0, 1, 1);
  probe.remove();
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a];
}

/** O CSS que o editor injetou para este lado: as regras das classes geradas que estão no nó raiz dele. */
function editorCss(editor: ArkCodeEditor): string {
  const scopes = Array.from(editor.querySelector(".cm-editor")!.classList)
    .filter((name) => !name.startsWith("cm-"))
    .map((name) => new RegExp(`\\.${name}(?![\\w-])`));
  return Array.from(document.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules))
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule)
    .filter((rule) => scopes.some((scope) => scope.test(rule.selectorText)))
    .map((rule) => rule.cssText)
    .join("\n");
}

export const FallbacksRepeatTheTokens = {
  render: () => {
    const wrap = document.createElement("div");
    wrap.className = "grid gap-4";
    const bare = document.createElement("div");
    bare.dataset.role = "bare";
    bare.className = "grid gap-4";
    // `initial` numa variável é como se ela não existisse: o editor pinta com a reserva.
    for (const role of ROLES) bare.style.setProperty(`--ark-syntax-${role}`, "initial");
    for (const theme of SIDES) {
      wrap.append(rolesEditor(theme));
      bare.append(rolesEditor(theme));
    }
    wrap.append(bare);
    return wrap;
  },
  play: async ({ canvasElement }: Ctx) => {
    const editors = Array.from(canvasElement.querySelectorAll<ArkCodeEditor>("ark-code-editor"));
    const firstLine = (editor: ArkCodeEditor): HTMLElement[] => painted(editor.querySelector(".cm-line")!);
    await waitFor(() => {
      for (const editor of editors) expect(firstLine(editor).length).toBe(ROLES.length);
    });

    // Sintaxe: os oito papéis saem na mesma cor com e sem os tokens.
    const colors = (editor: ArkCodeEditor): string[] => firstLine(editor).map((span) => getComputedStyle(span).color);
    for (const [index, side] of SIDES.entries()) {
      await expect([side, ...colors(editors[index + SIDES.length])]).toEqual([side, ...colors(editors[index])]);
    }

    // O resto do editor e o diagrama: cada reserva contra o token que ela substitui. As reservas são a paleta em hex
    // e os tokens em oklch, o que dá até 4 em 255 de diferença por canal.
    const different = new Set<string>();
    const compare = (name: string, css: string, side: Side): number => {
      const pairs = fallbackPairs(css).filter(([token]) => !OWN_FALLBACK.test(token));
      for (const [token, fallback] of pairs) {
        const wanted = paint(canvasElement, `var(${token})`, side);
        const found = paint(canvasElement, fallback, side);
        if (wanted.some((value, channel) => Math.abs(value - found[channel]) > 4)) {
          different.add(`${name} ${side} ${token}: ${fallback} (${found}) em vez de ${wanted}`);
        }
      }
      return pairs.length;
    };
    for (const [index, side] of SIDES.entries()) {
      await expect(compare("ark-code-editor", editorCss(editors[index]), side)).toBeGreaterThan(20);
      await expect(compare("ark-diagram", diagramCss, side)).toBeGreaterThan(20);
    }
    await expect([...different]).toEqual([]);
  }
};
