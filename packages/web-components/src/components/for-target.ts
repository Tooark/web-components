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

/** O alvo guardado ainda é o do `for`: continua na página, com o mesmo `id` nele ou no wrapper que o contém. */
export function isForTarget(target: Element | null, id: string | null): boolean {
  if (!target?.isConnected || isWrapper(target)) return false;
  const parent = target.parentElement;
  return target.id === id || (parent !== null && isWrapper(parent) && parent.id === id);
}

/** O observador de uma raiz e quem ele avisa. */
type RootWatch = { observer: MutationObserver; checks: Set<() => void> };

/** Um observador por raiz, e não por host: numa lista com um menu por linha, cada um receberia as mudanças da página toda. */
const watches = new Map<Node, RootWatch>();

function watchRoot(root: Node): RootWatch {
  const checks = new Set<() => void>();
  const observer = new MutationObserver(() => {
    for (const check of [...checks]) check();
  });
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["id"] });
  watches.set(root, { observer, checks });
  return { observer, checks };
}

/**
 * Chama `check` quando entram ou saem nós, ou muda um `id`, na raiz do host: o alvo de um `for` pode montar depois dele,
 * e o app pode refazê-lo com o mesmo `id`. Devolve a função que para de observar.
 */
export function watchForTarget(host: Element, check: () => void): () => void {
  const root = host.getRootNode();
  const { observer, checks } = watches.get(root) ?? watchRoot(root);
  checks.add(check);
  return () => {
    checks.delete(check);
    if (checks.size > 0) return;
    observer.disconnect();
    watches.delete(root);
  };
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
