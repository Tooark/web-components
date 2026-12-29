// Nome acessível de um painel (diálogo, gaveta, paleta): sem ele o leitor de tela diz só "diálogo".

/** O que nomeia um elemento sem texto próprio: o logotipo que é o título, um ícone com rótulo. */
const NAMED = "[aria-label]:not([aria-label='']), [alt]:not([alt='']), [title]:not([title=''])";

/** O painel tem um nome com texto: em `label`, em `aria-label` ou num elemento que o `aria-labelledby` aponta. */
function hasName(panel: HTMLElement): boolean {
  if (panel.getAttribute("label")?.trim() || panel.getAttribute("aria-label")?.trim()) return true;
  const root = panel.getRootNode() as Document | ShadowRoot;
  const ids = (panel.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean);
  return ids.some((id) => {
    const el = root.getElementById(id);
    return el !== null && (Boolean(el.textContent?.trim()) || el.matches(NAMED) || el.querySelector(NAMED) !== null);
  });
}

/** Avisa no console que o painel abriu sem nome acessível, e devolve se avisou. */
export function warnUnnamedPanel(panel: HTMLElement, what: string): boolean {
  if (hasName(panel)) return false;
  console.warn(
    `[${panel.localName}] label, aria-label or aria-labelledby is missing or empty: the ${what} has no accessible name.`,
    panel
  );
  return true;
}
