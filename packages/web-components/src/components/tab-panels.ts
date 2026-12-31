import { forTarget } from "./for-target";
import { stampGroupAttr } from "./group-attrs";

// Painéis (`ark-tab-panel`) de uma faixa de abas (`ark-tabs`). Os painéis ficam fora do `ark-tabs`, que é o
// `role="tablist"` e não pode conter outra coisa, e são achados por atributo, nunca por propriedade (um painel pode
// estar sem upgrade quando a faixa sincroniza). A ligação fica num módulo à parte para o `ark-tabs` não levar a classe
// do painel ao bundle de quem não usa painéis.

let nextId = 0;

/** Painéis que receberam `tabindex="0"` do componente, para tirar só esse quando o painel ganha um foco próprio. */
const ownTabindex = new WeakSet<Element>();

// Algo dentro do painel que já recebe o foco pelo Tab; sem isso, o próprio painel entra no Tab (padrão da WAI-ARIA).
const FOCUSABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable]:not([contenteditable="false"])'
].join(", ");

/** O id da aba, para um atributo aria-* apontar para ela; gerado quando o app não deu um. */
export function tabId(tab: HTMLElement): string {
  if (!tab.id) tab.id = `ark-tab-${++nextId}`;
  return tab.id;
}

/**
 * O `ark-tabs` de um painel: o do `for` (id da faixa), senão o último `ark-tabs` antes do painel no contêiner mais
 * próximo que tem um, no mesmo nível de painéis (as abas de dentro de outro painel não contam).
 */
export function tabsOfPanel(panel: Element): HTMLElement | null {
  const id = panel.getAttribute("for");
  if (id) {
    const target = forTarget(panel, id);
    return target && target.tagName.toLowerCase() === "ark-tabs" ? target : null;
  }
  const level = panel.parentElement?.closest("ark-tab-panel") ?? null;
  for (let scope = panel.parentElement; scope; scope = scope.parentElement) {
    let found: HTMLElement | null = null;
    for (const tabs of Array.from(scope.querySelectorAll<HTMLElement>("ark-tabs"))) {
      if (tabs.contains(panel) || (tabs.closest("ark-tab-panel") ?? null) !== level) continue;
      if (tabs.compareDocumentPosition(panel) & Node.DOCUMENT_POSITION_FOLLOWING) found = tabs;
    }
    if (found) return found;
  }
  return null;
}

/**
 * Liga os painéis de uma faixa às abas: o painel da aba ativa aparece e os outros ganham `hidden`; cada painel é um
 * `role="tabpanel"` nomeado pela aba (`aria-labelledby`), e a aba aponta para ele pelo `controls` (gravado como num
 * grupo: o que a aba tinha volta quando o painel sai).
 */
export function syncTabPanels(tabs: HTMLElement): void {
  const root = tabs.getRootNode() as Document | ShadowRoot;
  if (typeof root.querySelectorAll !== "function") return;
  const panels = Array.from(root.querySelectorAll<HTMLElement>("ark-tab-panel")).filter(
    (panel) => tabsOfPanel(panel) === tabs
  );
  const tabEls = Array.from(tabs.querySelectorAll<HTMLElement>("ark-tab")).filter(
    (tab) => tab.closest("ark-tabs") === tabs
  );
  const value = tabs.getAttribute("value") || "";
  const linked = new Set<HTMLElement>();

  for (const panel of panels) {
    const panelValue = panel.getAttribute("value") || "";
    const tab = tabEls.find((el) => (el.getAttribute("value") || "") === panelValue) ?? null;
    if (!panel.id) panel.id = `ark-tab-panel-${++nextId}`;
    if (panel.getAttribute("role") !== "tabpanel") panel.setAttribute("role", "tabpanel");
    if (tab && !linked.has(tab)) {
      const id = tabId(tab);
      if (panel.getAttribute("aria-labelledby") !== id) panel.setAttribute("aria-labelledby", id);
      stampGroupAttr(tab, "controls", panel.id);
      linked.add(tab);
    }

    const active = tab !== null && value !== "" && panelValue === value;
    if (panel.hasAttribute("hidden") === active) panel.toggleAttribute("hidden", !active);

    const needsTabindex = active && !panel.querySelector(FOCUSABLE);
    if (needsTabindex && !panel.hasAttribute("tabindex")) {
      panel.setAttribute("tabindex", "0");
      ownTabindex.add(panel);
    } else if (!needsTabindex && ownTabindex.has(panel)) {
      panel.removeAttribute("tabindex");
      ownTabindex.delete(panel);
    }
  }

  for (const tab of tabEls) {
    if (!linked.has(tab)) stampGroupAttr(tab, "controls", null);
  }
}
