// O alvo de um `for`: o gatilho do ark-menu e do ark-popover, a origem do ark-copy-button, a faixa de um ark-tab-panel.

/** Nome de um wrapper do Angular, o elemento próprio que fica em volta do `ark-*` (`ark-button-wrapper`). */
const WRAPPER = /^(ark-.+)-wrapper$/;

/**
 * Elemento de id `id` na raiz do host (documento ou shadow root). O `id` escrito na tag de um wrapper do Angular fica no
 * wrapper, que não recebe foco nem tem `value`: o alvo é o `ark-*` de dentro. Com o wrapper ainda vazio, é o wrapper
 * (ver `isWrapper`).
 */
export function forTarget(host: Element, id: string): HTMLElement | null {
  const root = host.getRootNode() as Document | ShadowRoot;
  const found = typeof root.getElementById === "function" ? root.getElementById(id) : null;
  const inner = WRAPPER.exec(found?.localName ?? "")?.[1];
  return (inner ? found?.querySelector<HTMLElement>(`:scope > ${inner}`) : null) ?? found;
}

/** Um wrapper do Angular: como alvo de um `for`, é o que entrou na página antes do `ark-*` dele. */
export function isWrapper(el: Element): boolean {
  return WRAPPER.test(el.localName);
}

/**
 * Nomeia o painel pelo gatilho (`aria-labelledby`) quando ele não tem outro nome. Um `aria-label` tira o que já tinha
 * sido escrito, que venceria o nome dado: no Angular o `aria-label` do app chega depois do `for`.
 */
export function nameByTrigger(panel: HTMLElement, trigger: HTMLElement | null): void {
  if (!trigger?.id) return;
  if (panel.getAttribute("aria-label")) {
    if (panel.getAttribute("aria-labelledby") === trigger.id) panel.removeAttribute("aria-labelledby");
  } else if (!panel.hasAttribute("aria-labelledby")) {
    panel.setAttribute("aria-labelledby", trigger.id);
  }
}
