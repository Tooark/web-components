import { type ArkTreeIcons, type ArkTreeSelection, coerceBooleanAttr } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkTreeItem } from "./ark-tree-item";
import { HTMLElementBase } from "./html-element-base";
import { normalizeIntent } from "./intent-colors";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { TrackedChildren } from "./tracked-children";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

/** Atributos da árvore propagados a cada item. */
const PROPAGATED_ATTRS = ["size", "theme"];

/** Pausa que encerra uma busca por digitação. */
const TYPEAHEAD_MS = 500;

/** Controles do usuário dentro de um item (no `slot="trailing"`) que ficam com o próprio clique e teclado. */
const OWN_CONTROLS = "a[href], button, input, select, textarea, [contenteditable], [role='button'], [role='link']";

/** As peças que o item desenha (linha, chevron, caixa, ícone e rótulo). */
const OWN_PIECES = "ark-tree-item > [data-ark-chrome]";

/**
 * Árvore de itens (`role="tree"`). O PRÓPRIO host é a árvore: os
 * `ark-tree-item` do usuário ficam onde estão, aninhados como ele os declarou,
 * e a linha de cada um é o treeitem (árvore plana para a acessibilidade, com
 * nível e posição explícitos). A árvore calcula a estrutura, coordena foco (um
 * tab stop só), teclado do padrão WAI-ARIA, seleção e caixas, e publica os
 * eventos consolidados: `ark-toggle`, `ark-selection-change` e `ark-activate`.
 * Simples por padrão: sem `selection` só navega, expande e ativa, e sem
 * `icons` o único ícone de um nó é o `slot="icon"` que o app puser.
 */
export class ArkTree extends HTMLElementBase {
  static readonly tagName = "ark-tree";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkTreeItem];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private observer: MutationObserver | null = null;
  /** Item com o tab stop (roving tabindex). */
  private tabStop: ArkTreeItem | null = null;
  /** Escrevendo `value` a partir da seleção: o attributeChangedCallback não relê. */
  private syncingValue = false;
  /** O `value` do app tem um valor ainda sem item: ele não é reescrito até os itens chegarem. */
  private awaitingItems = false;
  /** Itens já vistos, para um filho que chega depois (carga de um `lazy`) herdar a caixa marcada do pai. */
  private known = new WeakSet<ArkTreeItem>();
  private typeahead = "";
  private typeaheadTimer: number | null = null;
  /** Cor que o `icon-color` gravou em `--ark-tree-icon-color` no host ("" quando não gravou nada). */
  private iconColorSet = "";
  private readonly ownAttrs = new WrittenAttrs(this);

  static get observedAttributes(): string[] {
    return [
      "selection",
      "checkboxes",
      "propagate",
      "value",
      "label",
      // Observado: um framework que o tira (o [attr.aria-label] vazio do Angular) recebe o nome de volta.
      "aria-label",
      "icons",
      "icon-color",
      "size",
      "theme",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("click", this.handleClick);
    this.addEventListener("contextmenu", this.handleContextMenu, true);
    this.addEventListener("keydown", this.handleKeydown);
    this.addEventListener("focusin", this.handleFocusIn);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    // Inserida como texto (`innerHTML`), a árvore vira componente antes dos itens dela, que aqui já precisam responder.
    customElements.upgrade(this);
    if (!this.observer) {
      this.observer = new MutationObserver(this.handleMutations);
      this.observer.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["expanded", "checked"]
      });
    }
    this.updateAppearance();
    this.syncItems();
    // O `value` declarado vence o estado dos itens; sem ele, o estado dos itens escreve o `value`.
    if (this.hasAttribute("value")) {
      this.applyValue();
    } else {
      this.syncValue();
    }
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (this.typeaheadTimer !== null) window.clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = null;
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    // No upgrade os atributos chegam antes do connectedCallback, que lê todos com os itens prontos.
    if (!this.isConnected || !this.observer) return;
    if (name === "value") {
      if (!this.syncingValue) this.applyValue();
      return;
    }
    this.updateAppearance();
    if (name !== "aria-label") this.syncItems();
  }

  /** none (só navega, expande e ativa), single ou multiple. Padrão: "none". */
  get selection(): ArkTreeSelection {
    const value = (this.getAttribute("selection") || "").toLowerCase();
    return value === "single" || value === "multiple" ? value : "none";
  }

  set selection(value: string | null | undefined) {
    reflectAttr(this, "selection", value || null);
  }

  /** Com `multiple`: uma caixa por nó, que marca em vez de selecionar a linha. */
  get checkboxes(): boolean {
    return this.hasAttribute("checkboxes");
  }

  set checkboxes(value: boolean | string | null | undefined) {
    this.toggleAttribute("checkboxes", coerceBooleanAttr(value));
  }

  /** Com `checkboxes`: marcar um pai marca os descendentes, e o pai fica `mixed` com parte marcada. */
  get propagate(): boolean {
    return this.hasAttribute("propagate");
  }

  set propagate(value: boolean | string | null | undefined) {
    this.toggleAttribute("propagate", coerceBooleanAttr(value));
  }

  /**
   * Ícones dos nós: sem o atributo cada nó mostra só o `slot="icon"` que o app puser; `files` desenha o ícone próprio
   * de pasta (ramos) ou de arquivo (folhas) nos nós sem `slot="icon"`; `none` esconde todos, os do app inclusive.
   */
  get icons(): ArkTreeIcons | "" {
    const value = (this.getAttribute("icons") || "").toLowerCase();
    return value === "files" || value === "none" ? value : "";
  }

  set icons(value: string | null | undefined) {
    reflectAttr(this, "icons", value || null);
  }

  /**
   * Cor dos ícones: um intent (o token da marca), `current` (a cor do texto da árvore) ou uma cor CSS. Vale para os
   * ícones próprios e, só com o atributo, também para o `slot="icon"` do app. Padrão: o token `fg-muted`.
   */
  get iconColor(): string {
    return this.getAttribute("icon-color") || "";
  }

  set iconColor(value: string | null | undefined) {
    reflectAttr(this, "icon-color", value || null);
  }

  /**
   * Valores selecionados (ou marcados, com `checkboxes`): um valor em `single`, lista JSON em `multiple`. O
   * componente o reescreve a cada mudança; atribuir seleciona os itens desses valores.
   */
  get value(): string {
    return this.getAttribute("value") || "";
  }

  set value(value: string | null | undefined) {
    reflectAttr(this, "value", value || null);
  }

  /** Valores selecionados ou marcados, como lista. Atribuir seleciona os itens desses valores. */
  get values(): string[] {
    return this.chosenItems().map((item) => item.value);
  }

  set values(next: string[] | string | null | undefined) {
    const list = typeof next === "string" ? parseValues(next) : (next ?? []);
    this.value = this.selection === "single" ? (list[0] ?? null) : list.length ? JSON.stringify(list) : null;
  }

  /** Todos os itens desta árvore, em ordem de documento. */
  get items(): ArkTreeItem[] {
    return Array.from(this.querySelectorAll<ArkTreeItem>("ark-tree-item")).filter(
      (item) => item.closest("ark-tree") === this
    );
  }

  /** Itens visíveis (nenhum ancestral recolhido), na ordem da tela. */
  get visibleItems(): ArkTreeItem[] {
    return this.items.filter((item) => this.isVisible(item));
  }

  /** Expande ou recolhe um item e publica `ark-toggle` (o `lazy` carrega os filhos ao receber `expanded: true`). */
  toggleItem(item: ArkTreeItem, expanded = !item.expanded): void {
    if (!item.isBranch || item.expanded === expanded) return;
    item.expanded = expanded;
    if (!expanded) this.leaveHiddenItems();
    this.dispatchEvent(
      new CustomEvent("ark-toggle", { detail: { value: item.value, expanded, item }, bubbles: true, composed: true })
    );
  }

  /** Leva o foco (e o tab stop) à linha de um item. */
  focusItem(item: ArkTreeItem): void {
    this.setTabStop(item);
    item.rowElement?.focus();
  }

  // --- Estrutura ---

  private isVisible(item: ArkTreeItem): boolean {
    for (let parent = item.parentItem; parent; parent = parent.parentItem) {
      if (!parent.expanded) return false;
    }
    return true;
  }

  private checkMode(): boolean {
    return this.checkboxes && this.selection === "multiple";
  }

  // Itens, ícones e trailings que entram ou saem (frameworks, carga de um `lazy`) refazem a estrutura. O que o item
  // redesenha nas próprias peças (o rótulo, a caixa, a pasta que abre) não mexe nela, e refazê-la a cada uma dessas
  // mudanças trava uma árvore grande. Um `checked` gravado direto no item pelo app muda a caixa dos pais, e um
  // `expanded` (um "Recolher tudo") pode ter escondido a linha com o foco ou com o tab stop.
  private readonly handleMutations = (records: MutationRecord[]): void => {
    if (records.some(({ type, target }) => type === "childList" && !(target as Element).closest(OWN_PIECES))) {
      this.syncItems();
    } else if (records.some((record) => record.attributeName === "checked") && this.checkMode() && this.propagate) {
      this.recomputeParents();
    }
    this.leaveHiddenItems();
  };

  // Com o foco (ou o tab stop) numa linha que ficou dentro de um ramo recolhido, os dois sobem ao ancestral visível:
  // senão o foco cairia no body e o Tab não acharia mais a árvore.
  private leaveHiddenItems(): void {
    const focused = (document.activeElement as Element | null)?.closest<ArkTreeItem>("ark-tree-item");
    if (focused?.closest("ark-tree") === this && !this.isVisible(focused)) {
      this.tabStop = focused;
      this.syncTabStop();
      this.tabStop?.rowElement?.focus();
    } else if (this.tabStop && !this.isVisible(this.tabStop)) {
      this.syncTabStop();
    }
  }

  private readonly tracked = new TrackedChildren(this, PROPAGATED_ATTRS);

  /** Recalcula a estrutura: nível, posição, atributos propagados, caixas herdadas e o tab stop. */
  private syncItems(): void {
    const items = this.items;
    this.tracked.sync(items);
    const checkMode = this.checkMode();
    const selectMode = this.selection !== "none" && !checkMode;
    const icons = this.icons || null;
    const iconColor = this.iconColorSet ? "" : null;
    // Os irmãos saem de uma leitura só: refeitos a cada item, o trabalho cresceria com o quadrado deles.
    const children = childrenByParent(items);
    const placed = new Map<ArkTreeItem | null, number>();
    let inherited = false;
    for (const item of items) {
      const parent = item.parentItem;
      const position = (placed.get(parent) ?? 0) + 1;
      placed.set(parent, position);
      let level = 1;
      for (let p = parent; p; p = p.parentItem) level += 1;
      // Árvore plana para a acessibilidade: nível, tamanho do conjunto e posição vão explícitos na linha.
      const row = item.rowElement;
      if (row) {
        setAttr(row, "aria-level", String(level));
        setAttr(row, "aria-setsize", String(children.get(parent)?.length));
        setAttr(row, "aria-posinset", String(position));
      }
      if (item.style.getPropertyValue("--ark-tree-depth") !== String(level - 1)) {
        item.style.setProperty("--ark-tree-depth", String(level - 1));
      }
      setAttr(item, "data-ark-select", selectMode ? "" : null);
      setAttr(item, "data-ark-checkboxes", checkMode ? "" : null);
      setAttr(item, "data-ark-icons", icons);
      setAttr(item, "data-ark-icon-color", iconColor);
      // Um filho que chega depois sob um pai todo marcado (a carga de um `lazy`) chega marcado, com `propagate`.
      if (!this.known.has(item)) {
        this.known.add(item);
        if (checkMode && this.propagate && parent?.checked === "true" && !item.disabled && item.checked !== "true") {
          item.checked = true;
          inherited = true;
        }
      }
      item.syncStructure();
    }
    if (checkMode && this.propagate) this.recomputeParents(items, children);
    if (this.awaitingItems) {
      this.applyValue();
    } else if (inherited) {
      this.syncValue();
    }
    this.syncTabStop(items);
  }

  // Um tab stop só: o que já o tinha, se visível; se ficou escondido, o ancestral visível mais próximo; senão o
  // primeiro selecionado visível, senão o primeiro visível.
  private syncTabStop(items = this.items): void {
    const visible = items.filter((item) => this.isVisible(item));
    let stop: ArkTreeItem | null = null;
    if (this.tabStop && items.includes(this.tabStop)) {
      stop = this.tabStop;
      while (stop && !visible.includes(stop)) stop = stop.parentItem;
    }
    stop ??= this.firstChosen(items) ?? visible[0] ?? null;
    this.setTabStop(stop, items);
  }

  /** O primeiro escolhido à vista, por onde o Tab entra. */
  private firstChosen(items = this.items): ArkTreeItem | null {
    return items.find((item) => (item.selected || item.checked === "true") && this.isVisible(item)) ?? null;
  }

  private setTabStop(stop: ArkTreeItem | null, items = this.items): void {
    this.tabStop = stop;
    for (const item of items) {
      if (item.rowElement) setAttr(item.rowElement, "tabindex", item === stop ? "0" : "-1");
    }
  }

  // --- Seleção ---

  /** Itens escolhidos: selecionados, ou marcados por inteiro com `checkboxes`. */
  private chosenItems(items = this.items): ArkTreeItem[] {
    if (this.selection === "none") return [];
    return this.checkMode() ? items.filter((item) => item.checked === "true") : items.filter((item) => item.selected);
  }

  /** Reescreve o `value` a partir do estado dos itens (sem reler pelo attributeChangedCallback). */
  private syncValue(): void {
    this.awaitingItems = false;
    const values = this.chosenItems().map((item) => item.value);
    const next =
      this.selection === "none"
        ? null
        : this.selection === "single"
          ? (values[0] ?? null)
          : values.length
            ? JSON.stringify(values)
            : null;
    this.syncingValue = true;
    if (next === null) {
      if (this.hasAttribute("value")) this.removeAttribute("value");
    } else if (this.getAttribute("value") !== next) {
      this.setAttribute("value", next);
    }
    this.syncingValue = false;
  }

  // Aplica o `value` (atribuído pelo app) aos itens. Um valor sem item pode só ter chegado antes dele: o Angular grava
  // os atributos da árvore antes dos atributos dos itens. Quem decide é a conferência no fim do código em andamento.
  private applyValue(): void {
    if (this.selection === "none") return;
    if (this.chooseWanted()) {
      this.syncValue();
    } else {
      this.awaitingItems = true;
      queueMicrotask(this.settleValue);
    }
  }

  // O valor que continua sem item sai do `value`, salvo se os itens ainda vão entrar: a árvore está vazia, ou o HTML da
  // página ainda está sendo lido. Nesses casos o observer aplica o `value` de novo a cada item que chega.
  private readonly settleValue = (): void => {
    if (!this.awaitingItems || !this.isConnected) return;
    if (!this.chooseWanted() && (this.items.length === 0 || document.readyState === "loading")) return;
    this.syncValue();
  };

  /** Deixa escolhidos só os itens do `value`; devolve se todo valor pedido tem item. */
  private chooseWanted(): boolean {
    const wanted = new Set(this.selection === "single" ? [this.value].filter(Boolean) : parseValues(this.value));
    const items = this.items;
    const before = new Set(this.chosenItems(items));
    if (this.checkMode()) {
      for (const item of items) item.checked = wanted.has(item.value);
      if (this.propagate) {
        // Marcar um pai pelo value marca os descendentes, como o clique.
        for (const item of items) if (item.checked === "true") this.setSubtree(item, true);
        this.recomputeParents();
      }
    } else {
      for (const item of items) item.selected = wanted.has(item.value);
    }
    // O Tab entra no escolhido também quando quem escolhe é o app; com a pessoa dentro da árvore, a parada é dela.
    if (this.chosenItems(items).some((item) => !before.has(item)) && !this.contains(document.activeElement)) {
      this.setTabStop(this.firstChosen() ?? this.tabStop);
    }
    for (const item of items) wanted.delete(item.value);
    return wanted.size === 0;
  }

  private emitSelection(): void {
    this.syncValue();
    const values = this.chosenItems().map((item) => item.value);
    this.dispatchEvent(
      new CustomEvent("ark-selection-change", {
        detail: { values, value: this.selection === "single" ? (values[0] ?? null) : undefined },
        bubbles: true,
        composed: true
      })
    );
  }

  private select(item: ArkTreeItem): void {
    if (item.disabled) return;
    if (this.selection === "single") {
      if (item.selected && this.chosenItems().length === 1) return;
      for (const other of this.items) other.selected = other === item;
      this.emitSelection();
    } else if (this.selection === "multiple" && !this.checkMode()) {
      item.selected = !item.selected;
      this.emitSelection();
    }
  }

  private toggleCheck(item: ArkTreeItem): void {
    if (item.disabled || !this.checkMode()) return;
    const next = item.checked !== "true";
    item.checked = next;
    if (this.propagate) {
      this.setSubtree(item, next);
      this.recomputeParents();
    }
    this.emitSelection();
  }

  // Descendentes habilitados seguem o pai; um desabilitado fica como está (e conta no estado do pai).
  private setSubtree(item: ArkTreeItem, checked: boolean): void {
    for (const child of item.childItems) {
      if (!child.disabled) child.checked = checked;
      this.setSubtree(child, checked);
    }
  }

  // De baixo para cima: todos marcados, pai marcado; nenhum, pai desmarcado; parte (ou algum mixed), mixed.
  private recomputeParents(items = this.items, children = childrenByParent(items)): void {
    for (let index = items.length - 1; index >= 0; index -= 1) {
      const item = items[index];
      const states = children.get(item)?.map((child) => child.checked);
      if (!states) continue;
      const next = states.every((state) => state === "true")
        ? "true"
        : states.every((state) => state === "false")
          ? "false"
          : "mixed";
      if (item.checked !== next) item.checked = next === "true" ? true : next === "false" ? false : "mixed";
    }
  }

  private activate(item: ArkTreeItem): void {
    if (item.disabled) return;
    this.dispatchEvent(
      new CustomEvent("ark-activate", { detail: { value: item.value, item }, bubbles: true, composed: true })
    );
  }

  // --- Interação ---

  /** O item desta árvore dono do evento, ou `null` se veio de um controle do usuário dentro do item. */
  private itemFromEvent(event: Event): { item: ArkTreeItem; target: Element } | null {
    const target = event.target as Element | null;
    const item = target?.closest<ArkTreeItem>("ark-tree-item");
    if (!target || !item || item.closest("ark-tree") !== this) return null;
    const control = target.closest(OWN_CONTROLS);
    if (control && item.contains(control) && control.closest("ark-tree-item") === item) return null;
    return { item, target };
  }

  private readonly handleFocusIn = (event: FocusEvent): void => {
    const target = event.target as Element | null;
    const item = target?.closest<ArkTreeItem>("ark-tree-item");
    if (item && item.closest("ark-tree") === this && target === item.rowElement) this.setTabStop(item);
  };

  // Chevron expande; caixa marca; o resto da linha foca e, conforme o modo, seleciona e ativa. Em `single` o clique
  // seleciona e ativa (abrir o arquivo, como num explorador); em `multiple` sem caixas alterna a seleção.
  private readonly handleClick = (event: MouseEvent): void => {
    const hit = this.itemFromEvent(event);
    if (!hit) return;
    const { item, target } = hit;
    // O clique tira o foco de onde estava (o chevron não é focável): o item clicado fica com ele, como num explorador.
    this.focusItem(item);
    // Numa folha o lugar do chevron está vazio e conta como a linha.
    if (item.isBranch && item.toggleElement?.contains(target)) {
      this.toggleItem(item);
      return;
    }
    if (item.checkElement?.contains(target) && this.checkMode()) {
      this.toggleCheck(item);
      return;
    }
    if (this.selection === "multiple" && !this.checkMode()) {
      this.select(item);
      return;
    }
    if (this.selection === "single") this.select(item);
    this.activate(item);
  };

  // O botão direito também leva o foco à linha, e na captura, antes de o app abrir o menu de contexto dele: é a quem tem
  // o foco nessa hora que o menu o devolve ao fechar.
  private readonly handleContextMenu = (event: Event): void => {
    const hit = this.itemFromEvent(event);
    if (hit) this.focusItem(hit.item);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const hit = this.itemFromEvent(event);
    if (!hit || hit.target !== hit.item.rowElement) return;
    // Atalhos com Alt, Ctrl ou Meta ficam com o navegador e o sistema (Alt+← volta a página); Shift segue valendo para
    // a busca por letra maiúscula.
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { item } = hit;
    const visible = this.visibleItems;
    const index = visible.indexOf(item);
    let handled = true;

    switch (event.key) {
      case "ArrowDown":
        if (visible[index + 1]) this.focusItem(visible[index + 1]);
        break;
      case "ArrowUp":
        if (index > 0) this.focusItem(visible[index - 1]);
        break;
      case "ArrowRight":
        if (item.isBranch && !item.expanded) {
          this.toggleItem(item, true);
        } else if (item.expanded && item.childItems[0]) {
          this.focusItem(item.childItems[0]);
        }
        break;
      case "ArrowLeft":
        if (item.expanded && item.isBranch) {
          this.toggleItem(item, false);
        } else if (item.parentItem) {
          this.focusItem(item.parentItem);
        }
        break;
      case "Home":
        if (visible[0]) this.focusItem(visible[0]);
        break;
      case "End":
        if (visible.length) this.focusItem(visible[visible.length - 1]);
        break;
      case "Enter":
        this.activate(item);
        break;
      case " ":
        if (this.checkMode()) {
          this.toggleCheck(item);
        } else {
          this.select(item);
        }
        break;
      case "*": {
        const siblings = item.parentItem ? item.parentItem.childItems : this.items.filter((other) => !other.parentItem);
        for (const sibling of siblings) this.toggleItem(sibling, true);
        break;
      }
      default:
        handled = this.handleTypeahead(event, item);
    }
    if (handled) event.preventDefault();
  };

  // Letras levam ao próximo item visível cujo rótulo começa com o que foi digitado; a mesma letra repetida percorre
  // os que começam com ela.
  private handleTypeahead(event: KeyboardEvent, current: ArkTreeItem): boolean {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || !event.key.trim()) return false;
    if (this.typeaheadTimer !== null) window.clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = window.setTimeout(() => {
      this.typeahead = "";
      this.typeaheadTimer = null;
    }, TYPEAHEAD_MS);
    const key = event.key.toLocaleLowerCase();
    this.typeahead = this.typeahead === key ? key : this.typeahead + key;
    const repeated = this.typeahead.length === 1;
    const visible = this.visibleItems;
    const start = visible.indexOf(current);
    const ordered = [...visible.slice(start + (repeated ? 1 : 0)), ...visible.slice(0, start + (repeated ? 1 : 0))];
    const match = ordered.find((item) => item.label.toLocaleLowerCase().startsWith(this.typeahead));
    if (match) this.focusItem(match);
    return true;
  }

  // --- Aparência ---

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

  // `icon-color` vira o valor de --ark-tree-icon-color no host: intent aponta para o token, `current` para a cor do
  // texto, e o resto só entra se for uma cor CSS. Sem o atributo o host fica sem a propriedade (a do app, se houver,
  // continua valendo), e só a que o componente gravou é removida.
  private syncIconColor(): void {
    const raw = this.iconColor.trim();
    const lower = raw.toLowerCase();
    let color = "";
    if (lower === "current") {
      color = "currentColor";
    } else if (raw && normalizeIntent(lower, "primary") === lower) {
      color = `var(--ark-color-${lower})`;
    } else if (raw && typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("color", raw)) {
      color = raw;
    }
    if (color === this.iconColorSet) return;
    if (color) {
      this.style.setProperty("--ark-tree-icon-color", color);
    } else {
      this.style.removeProperty("--ark-tree-icon-color");
    }
    this.iconColorSet = color;
  }

  private updateAppearance(): void {
    this.setAttribute("role", "tree");
    this.syncIconColor();
    setAttr(this, "aria-multiselectable", this.selection === "multiple" ? "true" : null);
    const label = this.hasAttribute("aria-labelledby") ? null : this.getAttribute("label");
    this.ownAttrs.set("aria-label", label || null);
    this.applyOwnClasses("ark:flex ark:flex-col ark:gap-px ark:text-fg".split(" "));
    applyTestHooks(this, "tree", this);
  }
}

/** Lista de valores do atributo `value` em `multiple`: JSON; um texto que não é JSON vale como um valor só. */
function parseValues(raw: string): string[] {
  if (!raw.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
  } catch {
    return [raw];
  }
}

/** Os filhos de cada item, em ordem de documento; os do primeiro nível ficam em `null`. */
function childrenByParent(items: ArkTreeItem[]): Map<ArkTreeItem | null, ArkTreeItem[]> {
  const children = new Map<ArkTreeItem | null, ArkTreeItem[]>();
  for (const item of items) {
    const siblings = children.get(item.parentItem);
    if (siblings) {
      siblings.push(item);
    } else {
      children.set(item.parentItem, [item]);
    }
  }
  return children;
}

/** Escreve um atributo só quando muda (os observados reentrariam no attributeChangedCallback). */
function setAttr(el: Element, name: string, value: string | null): void {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) {
    el.setAttribute(name, value);
  }
}

export default ArkTree;
