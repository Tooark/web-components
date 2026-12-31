// Textos do editor. O pacote não depende de @tooark/core, então carrega o próprio dicionário. Quase todos são frases do
// CodeMirror, que as escreve em inglês e procura a tradução em `EditorState.phrases` pela própria frase: o dicionário vira
// um desses mapas, e um mapa que o app põe em `extensions` vence.

import { getArkLocale } from "@tooark/tokens";
import type { ArkCodeLabels } from "./types";

const en: ArkCodeLabels = {
  find: "Find",
  replaceWith: "Replace",
  findNext: "next",
  findPrevious: "previous",
  findAll: "all",
  matchCase: "match case",
  regexp: "regexp",
  wholeWord: "by word",
  replace: "replace",
  replaceAll: "replace all",
  closeSearch: "close",
  goToLine: "Go to line",
  go: "go",
  currentMatch: "current match",
  onLine: "on line",
  replacedOnLine: "replaced match on line {line}",
  replacedCount: "replaced {count} matches",
  foldLine: "Fold line",
  unfoldLine: "Unfold line",
  foldedLines: "Folded lines",
  unfoldedLines: "Unfolded lines",
  foldedTo: "to",
  foldedCode: "folded code",
  unfold: "unfold",
  completions: "Completions",
  selectionDeleted: "Selection deleted",
  controlCharacter: "Control character",
  // As duas teclas entram na frase: com texto selecionado, o primeiro Esc só desfaz a seleção, e o Tab ainda recua.
  tabHint: "Tab indents. To leave, press Esc or {key}, then Tab."
};

// O número vem no fim da frase: "1 ocorrências substituídas" não concorda.
const pt: ArkCodeLabels = {
  find: "Localizar",
  replaceWith: "Substituir por",
  findNext: "próxima",
  findPrevious: "anterior",
  findAll: "todas",
  matchCase: "diferenciar maiúsculas",
  regexp: "expressão regular",
  wholeWord: "palavra inteira",
  replace: "substituir",
  replaceAll: "substituir todas",
  closeSearch: "fechar",
  goToLine: "Ir para a linha",
  go: "ir",
  currentMatch: "ocorrência atual",
  onLine: "na linha",
  replacedOnLine: "ocorrência substituída na linha {line}",
  replacedCount: "ocorrências substituídas: {count}",
  foldLine: "Recolher linha",
  unfoldLine: "Expandir linha",
  foldedLines: "Linhas recolhidas",
  unfoldedLines: "Linhas expandidas",
  foldedTo: "a",
  foldedCode: "código recolhido",
  unfold: "expandir",
  completions: "Sugestões",
  selectionDeleted: "Seleção apagada",
  controlCharacter: "Caractere de controle",
  tabHint: "Tab recua. Para sair, aperte Esc ou {key} e depois Tab."
};

const es: ArkCodeLabels = {
  find: "Buscar",
  replaceWith: "Reemplazar por",
  findNext: "siguiente",
  findPrevious: "anterior",
  findAll: "todas",
  matchCase: "distinguir mayúsculas",
  regexp: "expresión regular",
  wholeWord: "palabra completa",
  replace: "reemplazar",
  replaceAll: "reemplazar todas",
  closeSearch: "cerrar",
  goToLine: "Ir a la línea",
  go: "ir",
  currentMatch: "coincidencia actual",
  onLine: "en la línea",
  replacedOnLine: "coincidencia reemplazada en la línea {line}",
  replacedCount: "coincidencias reemplazadas: {count}",
  foldLine: "Contraer línea",
  unfoldLine: "Expandir línea",
  foldedLines: "Líneas contraídas",
  unfoldedLines: "Líneas expandidas",
  foldedTo: "a",
  foldedCode: "código contraído",
  unfold: "expandir",
  completions: "Sugerencias",
  selectionDeleted: "Selección eliminada",
  controlCharacter: "Carácter de control",
  tabHint: "Tab aplica sangría. Para salir, pulsa Esc o {key} y luego Tab."
};

const LOCALES: Record<string, ArkCodeLabels> = { en, pt, es };

/** A frase do CodeMirror num texto do dicionário: o número dela é um `$`. */
function phraseOf(text: string): string {
  return text.replace(/\{(?:line|count)\}/, () => "$");
}

/** Lê o `locale-json` (objeto ou JSON); um JSON inválido, ou que não é objeto, não troca nada. */
function parseLabels(localeJson: string | object | null | undefined): Record<string, unknown> {
  if (typeof localeJson !== "string") return (localeJson ?? {}) as Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(localeJson);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/**
 * Traduções para `EditorState.phrases`: `en`, `pt` ou `es`, também com região (`pt-BR` usa o `pt`; um idioma sem tabela
 * parte do inglês), com o `localeJson` trocando chave a chave. Sem `lang`, o idioma e os textos de `setArkLocale()` ficam
 * por baixo. Só entra o que difere do inglês do CodeMirror.
 */
export function codePhrases(
  lang?: string | null,
  localeJson?: string | Partial<ArkCodeLabels> | null
): Record<string, string> {
  const inherited = lang ? null : getArkLocale();
  // Idioma base da tag (`pt-BR` e `pt_br` viram `pt`), buscado como chave própria do mapa.
  const key = (lang || inherited?.lang || "en").trim().toLowerCase().split(/[-_]/)[0];
  const base: ArkCodeLabels = Object.getOwnPropertyDescriptor(LOCALES, key)?.value ?? en;
  const own = parseLabels(localeJson);
  const phrases: Record<string, string> = {};
  for (const name of Object.keys(en) as Array<keyof ArkCodeLabels>) {
    const text = [own[name], inherited?.localeJson?.[name]].find((value) => typeof value === "string" && value);
    const phrase = phraseOf(en[name]);
    const translated = phraseOf((text as string | undefined) ?? base[name]);
    if (translated !== phrase) phrases[phrase] = translated;
  }
  return phrases;
}

/** O atalho do CodeMirror que solta o Tab até ser apertado de novo; nos aparelhos da Apple ele é outro. */
function releaseKey(): string {
  return /Mac|iP(hone|ad|od)/.test(navigator.platform) ? "Shift+Alt+M" : "Ctrl+M";
}

/** Como sair do editor enquanto o Tab recua; `phrase` é a busca de traduções do estado do CodeMirror. */
export function tabHintText(phrase: (text: string) => string): string {
  return phrase(en.tabHint).replace("{key}", releaseKey);
}
