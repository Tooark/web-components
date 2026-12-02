// Tags do lezer por papel de sintaxe (`--ark-syntax-*`). O editor pinta com elas e a entrada `@tooark/code/highlight`
// realça com elas, então um bloco e o editor dão a mesma cor ao mesmo trecho. Só `@lezer/highlight` aqui: a entrada de
// realce não pode levar o CodeMirror.

import { type Tag, tags } from "@lezer/highlight";
import type { ArkSyntaxType } from "@tooark/tokens";

/** As tags de cada papel, na ordem do editor. */
export const SYNTAX_TAGS: ReadonlyArray<{ tag: Tag | readonly Tag[]; type: ArkSyntaxType }> = [
  { tag: [tags.keyword, tags.modifier, tags.operatorKeyword, tags.controlKeyword], type: "keyword" },
  { tag: [tags.string, tags.special(tags.string)], type: "string" },
  { tag: [tags.number, tags.integer, tags.float], type: "number" },
  { tag: [tags.propertyName, tags.definition(tags.propertyName), tags.attributeName], type: "property" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], type: "comment" },
  { tag: [tags.bool, tags.null, tags.atom, tags.self], type: "atom" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], type: "property" },
  { tag: [tags.typeName, tags.className, tags.namespace], type: "keyword" },
  { tag: [tags.punctuation, tags.separator, tags.bracket, tags.operator], type: "punctuation" },
  { tag: tags.invalid, type: "invalid" }
];
