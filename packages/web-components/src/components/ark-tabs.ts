import { type ArkTabsVariant, coerceBooleanAttr } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkTab } from "./ark-tab";
import { CurrentInView } from "./current-in-view";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { syncTabPanels } from "./tab-panels";
import { applyTestHooks } from "./test-hooks";
import { TrackedChildren } from "./tracked-children";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

/** Atributos do grupo propagados a cada aba. */
const PROPAGATED_ATTRS = ["variant", "size", "intent", "indicator", "rounded", "fill", "theme", "lang", "locale-json"];

/**
 * Faixa de abas. O PRÓPRIO host é o `role="tablist"` (classes, roving
 * tabindex, teclado): as abas `ark-tab` do usuário ficam onde estão, e um
 * filho `slot="actions"` vai para o fim da faixa. Os painéis são do app (o
 * grupo publica `change` com o `value` da aba ativa), ou, opt-in, elementos
 * `ark-tab-panel` depois da faixa, que ela mostra e liga às abas. Três variantes:
 * `underline` (padrão), `chips` e `editor` (abas fecháveis, como um editor).
 *
 * As abas são lidas por atributo, nunca por propriedade: num subárvore
 * inserido de uma vez o grupo pode rodar antes de as abas serem upgraded, e
 * uma propriedade escrita antes do upgrade esconderia o accessor da classe.
 */
export class ArkTabs extends HTMLElementBase {
  static readonly tagName = "ark-tabs";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkTab];

  private observer: MutationObserver | null = null;
  private syncingValue = false;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly tracked = new TrackedChildren(this, PROPAGATED_ATTRS);
  /** O `label` vira o `aria-label` do host, por cima do que o app deu; sem ele volta o do app. */
  private readonly written = new WrittenAttrs(this);
  private readonly currentInView = new CurrentInView(this);
  /** Posição da última aba ativa, para eleger a vizinha quando ela é removida. */
  private lastSelectedIndex = 0;
  /** Último `value` que era de uma aba da faixa: outra só assume o lugar quando essa sai. */
  private ownedValue: string | null = null;
  /** Há uma escolha de aba esperando o fim do código em curso. */
  private settling = false;
  /** Aba que está com o foco, para ele não cair no `body` quando ela sai da página. */
  private focusedTab: HTMLElement | null = null;

  static get observedAttributes(): string[] {
    return [
      "value",
      "variant",
      "size",
      "intent",
      "indicator",
      "rounded",
      "fill",
      "theme",
      "label",
      "aria-label",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("change", this.handleTabChange);
    this.addEventListener("keydown", this.handleKeydown);
    this.addEventListener("focusin", this.handleFocusIn);
    this.addEventListener("focusout", this.handleFocusOut);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    if (!this.observer) {
      this.observer = new MutationObserver(() => {
        this.syncTabs();
        this.keepFocus();
      });
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["disabled"]
      });
    }
    this.updateAppearance();
    this.syncTabs();
  }

  disconnectedCallback(): void {
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    this.focusedTab = null;
    this.currentInView.disconnect();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.written.isOwnChange(name) || !this.isConnected) return;

    this.updateAppearance();
    if (this.syncingValue || name === "aria-label") return;
    // Sem `value` (o app o tirou) a aba é escolhida como na montagem.
    if (name === "value" && this.value) this.applyValue();
    else this.syncTabs();
  }

  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(next: string) {
    if (next) {
      this.setAttribute("value", next);
    } else {
      this.removeAttribute("value");
    }
  }

  /** Marca a aba selecionada também pela forma, com um contorno ou uma linha, e não só pela cor. Padrão: desligado. */
  get indicator(): boolean {
    return this.hasAttribute("indicator");
  }

  set indicator(value: boolean | string | null | undefined) {
    this.toggleAttribute("indicator", coerceBooleanAttr(value));
  }

  private getVariant(): ArkTabsVariant {
    const variant = (this.getAttribute("variant") || "").toLowerCase();
    return variant === "chips" || variant === "editor" ? variant : "underline";
  }

  /** As abas desta faixa, em ordem de documento; as de outra faixa posta dentro dela são da outra. */
  private getTabs(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>("ark-tab")).filter((tab) => tab.closest("ark-tabs") === this);
  }

  private isEnabled(tab: HTMLElement): boolean {
    return !tab.hasAttribute("disabled");
  }

  private getActionsEl(): HTMLElement | null {
    return this.querySelector<HTMLElement>(':scope > [slot="actions"]');
  }

  // O `change` da aba não vaza: o grupo consolida e publica o próprio, com o value ativo. Imediata porque quem
  // escuta no próprio host (wrappers) foi registrado depois deste listener e ainda receberia o da aba.
  private readonly handleTabChange = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    if (!target || target === this || target.tagName.toLowerCase() !== "ark-tab") return;
    event.stopImmediatePropagation();

    if (!this.isEnabled(target)) return;
    this.commitValue(target.getAttribute("value") || "");
  };

  private commitValue(value: string): void {
    this.syncingValue = true;
    this.setAttribute("value", value);
    this.syncingValue = false;
    this.applyValue();

    this.dispatchEvent(new CustomEvent("change", { detail: { value }, bubbles: true, composed: true }));
  }

  // Setas, Home e End movem o foco entre abas habilitadas e já selecionam (ativação automática).
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const current = (event.target as HTMLElement | null)?.closest<HTMLElement>("ark-tab");
    if (current?.closest("ark-tabs") !== this) return;

    const all = this.getTabs();
    const tabs = all.filter((tab) => this.isEnabled(tab));
    if (tabs.length === 0) return;
    // A aba com o foco pode ter sido desabilitada, e a conta parte do lugar dela na faixa: quantas habilitadas vêm antes.
    const before = all.slice(0, all.indexOf(current)).filter((tab) => this.isEnabled(tab)).length;

    let next: HTMLElement | undefined;
    if (event.key === "ArrowRight") next = tabs[(before + (this.isEnabled(current) ? 1 : 0)) % tabs.length];
    else if (event.key === "ArrowLeft") next = tabs[(before - 1 + tabs.length) % tabs.length];
    else if (event.key === "Home") next = tabs[0];
    else if (event.key === "End") next = tabs[tabs.length - 1];
    if (!next) return;

    event.preventDefault();
    next.focus();
    (next as ArkTab).select?.();
  };

  // --- Foco ---

  private readonly handleFocusIn = (event: FocusEvent): void => {
    const tab = (event.target as HTMLElement).closest<HTMLElement>("ark-tab");
    this.focusedTab = tab?.closest("ark-tabs") === this ? tab : null;
  };

  // Remover o elemento com o foco também dispara `focusout` no Chromium: só esquece a aba que continua na faixa.
  private readonly handleFocusOut = (): void => {
    queueMicrotask(() => {
      const tab = this.focusedTab;
      if (tab && this.contains(tab) && !tab.matches(":focus-within")) this.focusedTab = null;
    });
  };

  /** A aba com o foco saiu da página (fechada): ele vai para a aba ativa, a menos que já esteja em outro lugar. */
  private keepFocus(): void {
    const closed = this.focusedTab;
    if (!closed || this.contains(closed)) return;
    this.focusedTab = null;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    // Quem fecha com o ponteiro uma aba que não é a ativa não quer que a faixa role até a ativa.
    const preventScroll = !closed.hasAttribute("selected");
    this.getTabs()
      .find((tab) => tab.getAttribute("tabindex") === "0")
      ?.focus({ preventScroll });
  }

  // --- Seleção ---

  /**
   * Reflete o `value` do grupo em cada aba e garante uma parada de Tab quando nenhuma está ativa, ou quando a ativa está
   * desabilitada.
   */
  private applyValue(): void {
    const value = this.value;
    const tabs = this.getTabs();
    const active = value ? tabs.filter((tab) => tab.getAttribute("value") === value) : [];
    if (active.length > 0) {
      this.lastSelectedIndex = tabs.indexOf(active[active.length - 1]);
      this.ownedValue = value;
    }
    const reserve = active.some((tab) => this.isEnabled(tab)) ? null : tabs.find((tab) => this.isEnabled(tab));

    // `toggleAttribute` com o mesmo estado não escreve: a aba só se redesenha quando algo dela muda.
    for (const tab of tabs) {
      tab.toggleAttribute("selected", active.includes(tab));
      tab.toggleAttribute("data-ark-tabstop", tab === reserve);
    }
    this.currentInView.sync(active[0] ?? null, "x");
    syncTabPanels(this);
  }

  private readonly handleParsed = (): void => {
    if (this.isConnected) this.syncTabs();
  };

  /**
   * Propaga variant/size/intent/theme/idioma às abas e resolve a seleção depois de mudanças nos filhos. `settled` diz
   * que o código em curso terminou: uma aba que ainda não tem `value` não vai mais ganhar um.
   */
  private syncTabs(settled = false): void {
    const tabs = this.getTabs();
    this.tracked.sync(tabs);

    const actions = this.getActionsEl();
    if (actions) applyTestHooks(this, "tabs", actions, "actions");

    if (tabs.length === 0) return;

    const value = this.value;
    const enabled = tabs.filter((tab) => this.isEnabled(tab));
    if (value && tabs.some((tab) => tab.getAttribute("value") === value)) {
      this.applyValue();
      return;
    }

    // O Angular grava os atributos das abas do template depois dos da faixa, no mesmo código: escolher outra aba agora
    // perderia a do `value`, com um `change` que ninguém pediu.
    if (!settled && tabs.some((tab) => !tab.hasAttribute("value"))) {
      this.applyValue();
      if (!this.settling) {
        this.settling = true;
        queueMicrotask(() => {
          this.settling = false;
          if (this.isConnected) this.syncTabs(true);
        });
      }
      return;
    }

    if (!value) {
      // Sem `value` inicial: a primeira aba habilitada fica ativa, em silêncio (não houve interação).
      const first = enabled[0];
      if (!first) return;
      this.syncingValue = true;
      this.setAttribute("value", first.getAttribute("value") || "");
      this.syncingValue = false;
      this.applyValue();
      return;
    }

    // Um `value` que ainda não foi de nenhuma aba não é uma aba fechada. Com o HTML ainda sendo lido, a dele pode ser a
    // próxima; gravado pelo app depois da montagem, a faixa fica sem aba ativa até a dele chegar.
    if (value !== this.ownedValue) {
      const parsing = document.readyState === "loading";
      if (parsing) document.addEventListener("DOMContentLoaded", this.handleParsed, { once: true });
      if (parsing || this.ownedValue !== null) {
        this.applyValue();
        return;
      }
    }

    // A aba ativa saiu do DOM (fechada): a vizinha assume e o app é avisado.
    const neighbour = enabled[Math.min(this.lastSelectedIndex, enabled.length - 1)];
    if (neighbour) this.commitValue(neighbour.getAttribute("value") || "");
    else this.applyValue();
  }

  private applyOwnClasses(next: string[]): void {
    this.syncingClass = true;
    for (const cls of this.ownClasses) {
      if (!next.includes(cls)) this.classList.remove(cls);
    }
    for (const cls of next) {
      if (!this.classList.contains(cls)) this.classList.add(cls);
    }
    this.ownClasses = next;
    this.syncingClass = false;
  }

  private updateAppearance(): void {
    this.setAttribute("role", "tablist");

    this.written.set("aria-label", this.getAttribute("label") || null);

    // A linha de base da faixa é um box-shadow interno: não ocupa layout e a aba ativa a cobre com a própria
    // borda (underline) ou fundo (editor), sem margens negativas que o overflow-x cortaria.
    const baseline = "ark:shadow-[inset_0_-1px_0_0_var(--ark-color-border)]";
    const variants: Record<ArkTabsVariant, string> = {
      underline: `ark:flex ark:items-end ark:gap-1 ark:overflow-x-auto ${baseline}`,
      chips: "ark:flex ark:items-center ark:gap-1 ark:overflow-x-auto",
      editor: `ark:flex ark:items-stretch ark:overflow-x-auto ark:bg-surface-muted ${baseline}`
    };
    this.applyOwnClasses(variants[this.getVariant()].split(/\s+/));

    applyTestHooks(this, "tabs", this);
  }
}

export default ArkTabs;
