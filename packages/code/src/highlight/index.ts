// Entry point @tooark/code/highlight: o realce do editor sem o editor, para o `ark-code-block` (ou qualquer
// desenho do app). Recebe os parsers do lezer que o app instala (`@lezer/json`, `@lezer/javascript`...) e devolve
// trechos tipados por papel, nunca HTML. Só `@lezer/highlight` como dependência: nada do CodeMirror.

import { highlightTree, tagHighlighter } from "@lezer/highlight";
import type { ArkCodeHighlighter, ArkCodeHighlightRange, ArkSyntaxType } from "@tooark/tokens";
import { SYNTAX_TAGS } from "./tags";

/**
 * Um parser do lezer com o realce da gramática (os `styleTags` dela), como o `parser` de `@lezer/json` ou um
 * `parser.configure({ dialect: "ts" })` de `@lezer/javascript`.
 */
export type ArkLezerParser = { parse(input: string): Parameters<typeof highlightTree>[0] };

// O papel vira a "classe" do highlighter: o highlightTree devolve os trechos já sem sobreposição e em ordem.
const highlighter = tagHighlighter(SYNTAX_TAGS.map(({ tag, type }) => ({ tag: tag as never, class: type })));

/** Realça `code` com `parser`: os trechos com papel, em ordem e sem sobreposição. */
export function highlightCode(code: string, parser: ArkLezerParser): ArkCodeHighlightRange[] {
  const ranges: ArkCodeHighlightRange[] = [];
  highlightTree(parser.parse(code), highlighter, (from, to, classes) => {
    // Duas regras no mesmo trecho juntam as classes; vale a primeira, como no editor.
    ranges.push({ from, to, type: classes.split(" ")[0] as ArkSyntaxType });
  });
  return ranges;
}

/**
 * Realçador para o `highlight` do `ark-code-block`: o `language` do bloco escolhe o parser em `languages` (sem
 * diferença de caixa); uma linguagem sem parser, ou nenhuma, fica sem realce.
 */
export function createCodeHighlighter(languages: Readonly<Record<string, ArkLezerParser>>): ArkCodeHighlighter {
  const byName = new Map(Object.entries(languages).map(([name, parser]) => [name.toLowerCase(), parser]));
  return (code, language) => {
    const parser = language ? byName.get(language.trim().toLowerCase()) : undefined;
    return parser ? highlightCode(code, parser) : null;
  };
}

export type { ArkCodeHighlighter, ArkCodeHighlightRange, ArkSyntaxType } from "@tooark/tokens";
