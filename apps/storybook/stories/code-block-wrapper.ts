import type { ArkCodeHighlighter } from "@tooark/core";
import { expect, waitFor } from "storybook/test";

// Conferência comum às cenas dos wrappers React, Vue e Angular do ark-code-block (não é uma story: o nome do arquivo
// fica fora do glob). A cena, igual nos três: `code` = CODE_BLOCK_SOURCE, `language="json"`, `filename="a.json"`,
// `lineNumbers`, `highlightLines="2"`, `addedLines="3"`, `removedLines="1"`, `copy` e `highlight` = codeBlockHighlight.

export const CODE_BLOCK_SOURCE = '{\n  "a": 1\n}';

/** Realçador das cenas: marca o `"a"` como propriedade. */
export const codeBlockHighlight: ArkCodeHighlighter = (code) => {
  const from = code.indexOf('"a"');
  return from < 0 ? [] : [{ from, to: from + 3, type: "property" }];
};

/** Atributos e a função chegam ao elemento: uma linha removida, uma destacada e uma acrescentada, o `"a"` realçado. */
export async function expectCodeBlockWrapper(scope: HTMLElement): Promise<void> {
  const block = scope.querySelector("ark-code-block") as HTMLElement & { highlight: unknown; code: string };
  await waitFor(() => expect(block.querySelectorAll("[data-ark-line]")).toHaveLength(3));
  await expect(block.code).toBe(CODE_BLOCK_SOURCE);
  await expect(block.highlight === codeBlockHighlight).toBe(true);
  await expect(block).toHaveAttribute("line-numbers", "");
  await expect(block.querySelector("mark")?.dataset.arkLine).toBe("2");
  await expect(block.querySelector("ins")?.dataset.arkLine).toBe("3");
  await expect(block.querySelector("del")?.dataset.arkLine).toBe("1");
  await expect(block.querySelector('[data-ark="code-block-filename"]')?.textContent).toBe("a.json");
  await expect(block.querySelector("ark-copy-button")).toHaveAttribute("value", '  "a": 1\n}');
  const token = block.querySelector("mark > span:not([aria-hidden])") as HTMLElement;
  await expect(token.textContent).toBe('"a"');
  await expect(token).toHaveClass("ark:text-(--ark-syntax-property)");
}
