import type { ArkTabsVariant } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkTab } from "./ark-tab";
import { CurrentInView } from "./current-in-view";
import { HTMLElementBase } from "./html-element-base";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { reflectAttr } from "./reflect-attr";
import { StripEdges } from "./strip-edges";
import { syncTabPanels, tabId } from "./tab-panels";
import { applyTestHooks } from "./test-hooks";
import { TrackedChildren } from "./tracked-children";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

/** Atributos do grupo propagados a cada aba. */
const PROPAGATED_ATTRS = ["variant", "size", "intent", "rounded", "fill", "theme", "lang", "locale-json"];

/**
 * Faixa de abas. O PRÓPRIO host é o `role="tablist"` (classes, roving
 * tabindex, teclado): as abas `ark-tab` do usuário ficam onde estão, e um
 * filho `slot="actions"` vai para o fim da faixa. Os painéis são do app (o
 * grupo publica `change` com o `value` da aba ativa), ou, opt-in, elementos
 * `ark-tab-panel` depois da faixa, que ela mostra e liga às abas. Três variantes:
 * `underline` (padrão), `chips` e `editor` (abas fecháveis, como um editor).
 *
 * Opções, todas desligadas: `activation="manual"` (a seta só move o foco),
 * `overflow` (aviso de que há mais abas ao lado) e `separate-actions`, em que o
 * `role="tablist"` passa do host para um nó próprio que aponta para as abas por
 * `aria-owns`: o `slot="actions"` sai da lista de abas, que só pode conter abas.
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
  /** O `role="tablist"` próprio, só com `separate-actions`. */
  private listEl: HTMLSpanElement | null = null;
  /** Aviso de que há mais abas ao lado, só com `overflow`. */
  private readonly edges = new StripEdges(this, "tabs");
  /** A lista própria e as pontas voltam ao lugar quando o app troca as abas de uma vez. */
  private readonly ownNodes = new OwnNodes(this, () => ({ start: [this.listEl], end: this.edges.own }));
  /** Posição da última aba ativa, para eleger a vizinha quando ela é removida. */
  private lastSelectedIndex = 0;
  /** Último `value` que era de uma aba da faixa: outra só assume o lugar quando essa sai. */
  private ownedValue: string | null = null;
  /** Há uma escolha de aba esperando o fim do código em curso. */
  private settling = false;
  /** Aba que está com o foco, para ele não cair no `body` quando ela sai da página. */
  private focusedTab: HTMLElement | null = null;
  /** Lugar da aba com o foco, na ativação manual: fechada ela, o foco segue dali. */
  private rovingIndex = 0;

  static get observedAttributes(): string[] {
    return [
      "value",
      "variant",
      "size",
      "intent",
      "rounded",
      "fill",
      "activation",
      "overflow",
      "separate-actions",
      "theme",
      "label",
      "aria-label",
      "aria-labelledby",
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
    this.ownNodes.connect();
    if (!this.observer) {
      this.observer = new MutationObserver(() => {
        this.syncTabs();
        this.keepFocus();
      });
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["disabled", "id"]
      });
    }
    this.updateAppearance();
    this.syncTabs();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    this.focusedTab = null;
    this.currentInView.disconnect();
    this.edges.disconnect();
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.written.isOwnChange(name) || !this.isConnected) return;

    this.updateAppearance();
    if (this.syncingValue || name === "aria-label" || name === "aria-labelledby") return;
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

  private getVariant(): ArkTabsVariant {
    const variant = (this.getAttribute("variant") || "").toLowerCase();
    return variant === "chips" || variant === "editor" ? variant : "underline";
  }

  /** `activation="manual"`: a seta só move o foco, e Enter, Espaço ou o clique trocam a aba. */
  private isManual(): boolean {
    return (this.getAttribute("activation") || "").toLowerCase() === "manual";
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

  // Setas, Home e End movem o foco entre abas habilitadas e já selecionam (ativação automática), menos na manual.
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
    if (!this.isManual()) (next as ArkTab).select?.();
  };

  // --- Foco ---

  private readonly handleFocusIn = (event: FocusEvent): void => {
    const tab = (event.target as HTMLElement).closest<HTMLElement>("ark-tab");
    this.focusedTab = tab?.closest("ark-tabs") === this ? tab : null;
    if (this.isManual()) this.syncTabStop();
  };

  // Remover o elemento com o foco também dispara `focusout` no Chromium: só esquece a aba que continua na faixa.
  private readonly handleFocusOut = (): void => {
    queueMicrotask(() => {
      const tab = this.focusedTab;
      if (!tab || !this.contains(tab) || tab.matches(":focus-within")) return;
      this.focusedTab = null;
      if (this.isManual()) this.syncTabStop();
    });
  };

  /**
   * A aba com o foco saiu da página (fechada): ele vai para a aba ativa, ou, na ativação manual, para a que ficou no
   * lugar da fechada, a menos que já esteja em outro lugar.
   */
  private keepFocus(): void {
    const closed = this.focusedTab;
    if (!closed || this.contains(closed)) return;
    this.focusedTab = null;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    const tabs = this.getTabs();
    if (this.isManual()) {
      const enabled = tabs.filter((tab) => this.isEnabled(tab));
      const after = enabled.find((tab) => tabs.indexOf(tab) >= this.rovingIndex);
      (after ?? enabled[enabled.length - 1])?.focus();
      return;
    }
    // Quem fecha com o ponteiro uma aba que não é a ativa não quer que a faixa role até a ativa.
    const preventScroll = !closed.hasAttribute("selected");
    tabs.find((tab) => tab.getAttribute("tabindex") === "0")?.focus({ preventScroll });
  }

  // --- Seleção ---

  /** Reflete o `value` do grupo em cada aba. */
  private applyValue(): void {
    const value = this.value;
    const tabs = this.getTabs();
    const active = value ? tabs.filter((tab) => tab.getAttribute("value") === value) : [];
    if (active.length > 0) {
      this.lastSelectedIndex = tabs.indexOf(active[active.length - 1]);
      this.ownedValue = value;
    }
    // `toggleAttribute` com o mesmo estado não escreve: a aba só se redesenha quando algo dela muda.
    for (const tab of tabs) tab.toggleAttribute("selected", active.includes(tab));
    this.syncTabStop();
    this.currentInView.sync(active[0] ?? null, "x");
    syncTabPanels(this);
  }

  /**
   * A parada de Tab da faixa é a aba ativa, que a própria aba resolve. Aqui ficam os outros casos: sem aba ativa, ou
   * com ela desabilitada, a primeira habilitada; na ativação manual, a aba em que o foco está, enquanto ele está na
   * faixa. Com duas paradas o Tab ia dela para a ativa, e não para fora. Ao sair, a parada volta à ativa, como pede a
   * WAI-ARIA.
   */
  private syncTabStop(): void {
    const tabs = this.getTabs();
    const enabled = tabs.filter((tab) => this.isEnabled(tab));
    const roving = this.isManual() ? enabled.find((tab) => tab === this.focusedTab) : undefined;
    if (roving) this.rovingIndex = tabs.indexOf(roving);
    const stop = roving ?? (enabled.some((tab) => tab.hasAttribute("selected")) ? undefined : enabled[0]);
    for (const tab of tabs) {
      const mark = tab === stop ? "" : roving && tab.hasAttribute("selected") ? "false" : null;
      if (tab.getAttribute("data-ark-tabstop") !== mark) reflectAttr(tab, "data-ark-tabstop", mark);
    }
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
    if (this.listEl) reflectAttr(this.listEl, "aria-owns", tabs.map(tabId).join(" ") || null);
    this.edges.sync(tabs);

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

  /**
   * O `role="tablist"` e o nome da faixa: no host ou, com `separate-actions`, num nó próprio e vazio. As abas não saem
   * do lugar: o nó diz que são dele por `aria-owns` (gravado em `syncTabs`), e o que mais há no host fica fora da
   * lista.
   */
  private syncList(): void {
    const label = this.getAttribute("label") || null;
    if (!this.hasAttribute("separate-actions")) {
      this.listEl?.remove();
      this.listEl = null;
      this.setAttribute("role", "tablist");
      this.written.set("aria-label", label);
      return;
    }

    if (this.getAttribute("role") === "tablist") this.removeAttribute("role");
    // O nome que o app deu ao host continua nele, e a lista o repete.
    this.written.set("aria-label", null);
    if (!this.listEl) {
      const list = document.createElement("span");
      list.setAttribute("data-ark-chrome", "list");
      list.setAttribute("role", "tablist");
      // Fora da vista, e não com `display: none`: escondida, ela sairia da árvore de acessibilidade com as abas.
      list.className = "ark:sr-only";
      this.prepend(list);
      this.listEl = list;
    }
    reflectAttr(this.listEl, "aria-label", label ?? this.getAttribute("aria-label"));
    reflectAttr(this.listEl, "aria-labelledby", label ? null : this.getAttribute("aria-labelledby"));
    applyTestHooks(this, "tabs", this.listEl, "list");
  }

  private updateAppearance(): void {
    this.syncList();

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
