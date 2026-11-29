import { HTMLElementBase } from "./html-element-base";
import { syncTabPanels, tabsOfPanel } from "./tab-panels";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";

/**
 * Painel de uma faixa de abas, opt-in: fica fora do `ark-tabs` (depois dele, no mesmo contêiner, ou ligado pelo `for`
 * com o id da faixa) e mostra o conteúdo da aba com o mesmo `value`. A faixa liga o resto: `role="tabpanel"`,
 * `aria-labelledby` para a aba, `aria-controls` na aba, `hidden` nos painéis inativos e `tabindex="0"` no painel ativo
 * que não tem nada focável dentro. Sem painéis, as abas se comportam como antes e o app cuida do conteúdo.
 */
export class ArkTabPanel extends HTMLElementBase {
  static readonly tagName = "ark-tab-panel";

  /** Faixa a que o painel estava ligado, para ela se acertar quando o painel sai ou troca de faixa. */
  private tabs: HTMLElement | null = null;

  static get observedAttributes(): string[] {
    return ["value", "for", "testid"];
  }

  connectedCallback(): void {
    upgradeProperties(this);
    this.sync();
  }

  disconnectedCallback(): void {
    const tabs = this.tabs;
    this.tabs = null;
    if (tabs) syncTabPanels(tabs);
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) return;
    this.sync();
  }

  /** Valor da aba deste painel. */
  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(next: string | null | undefined) {
    if (next === null || next === undefined) {
      this.removeAttribute("value");
    } else {
      this.setAttribute("value", String(next));
    }
  }

  private sync(): void {
    const previous = this.tabs;
    this.tabs = tabsOfPanel(this);
    if (previous && previous !== this.tabs) syncTabPanels(previous);
    if (this.tabs) syncTabPanels(this.tabs);
    applyTestHooks(this, "tab-panel", this);
  }
}

export default ArkTabPanel;
