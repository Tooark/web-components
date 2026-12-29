// Texto próprio do editor de código. O pacote não depende de @tooark/core, então carrega o seu; os do CodeMirror (busca,
// dobra, lista de sugestões) o app troca com `EditorState.phrases`, em `extensions`.

import { getArkLocale } from "@tooark/tokens";

// As duas teclas entram na frase: com texto selecionado, o primeiro Esc só desfaz a seleção, e o Tab ainda recua.
const TAB_HINT: Record<string, string> = {
  en: "Tab indents. To leave, press Esc or {key}, then Tab.",
  pt: "Tab recua. Para sair, aperte Esc ou {key} e depois Tab.",
  es: "Tab aplica sangría. Para salir, pulsa Esc o {key} y luego Tab."
};

/** O atalho do CodeMirror que solta o Tab até ser apertado de novo; nos aparelhos da Apple ele é outro. */
function releaseKey(): string {
  return /Mac|iP(hone|ad|od)/.test(navigator.platform) ? "Shift+Alt+M" : "Ctrl+M";
}

/**
 * Como sair do editor enquanto o Tab recua, no idioma de `setArkLocale()`. A chave `tabHint` do JSON dele troca a frase,
 * e `{key}` nela é o atalho.
 */
export function tabHintText(): string {
  const { lang, localeJson } = getArkLocale();
  // Idioma base da tag (`pt-BR` e `pt_br` viram `pt`), buscado como chave própria do mapa.
  const base = lang.trim().toLowerCase().split(/[-_]/)[0];
  const own = localeJson?.tabHint;
  const text: string =
    typeof own === "string" && own ? own : (Object.getOwnPropertyDescriptor(TAB_HINT, base)?.value ?? TAB_HINT.en);
  return text.replace("{key}", releaseKey);
}
