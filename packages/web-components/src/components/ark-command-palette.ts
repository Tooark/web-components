import {
  type ArkLocale,
  announce,
  closePopover,
  coerceBooleanAttr,
  hasPopoverAbove,
  markPopoversBelow,
  openPopover,
  resolveLocale,
  trapFocus,
  unlockScroll
} from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkCommandItem } from "./ark-command-item";
import { ArkInput } from "./ark-input";
import { CloseOnBack } from "./close-on-back";
import { HTMLElementBase } from "./html-element-base";
import { isComposingKey } from "./key-press";
import { followArkLocale, unfollowArkLocale } from "./locale-sync";
import { OwnNodes } from "./own-nodes";
import { warnUnnamedPanel } from "./panel-name";
import { reflectAttr } from "./reflect-attr";
import { applyTestHooks } from "./test-hooks";
import { timerDelay } from "./timer-delay";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

let paletteSeq = 0;

type ArkPaletteState = "closed" | "open" | "closing";

/** Pausa na digitação antes de anunciar o resultado, a mesma do ark-combobox. */
const ANNOUNCE_DELAY_MS = 400;

const TEXT_FIELDS = "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

/** Texto comparável no filtro: minúsculas, sem acentos. */
function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/**
 * Paleta de comandos. O PRÓPRIO host é o painel (`popover="manual"`,
 * `role="dialog"`, scrim, trap de foco, Esc), centrado no topo. Os filhos
 * `ark-command-item` do usuário ficam onde estão; o componente põe o próprio
 * chrome nas pontas: o campo de busca (um ark-input, `role="combobox"`,
 * sticky) no início, com um botão de fechar só para o leitor de tela (no
 * celular ele não tem o Esc), e, ao fim, um cabeçalho por `group`, a mensagem
 * de vazio e um listbox oculto que é dono das opções visíveis por
 * `aria-owns`. Itens e cabeçalhos se ordenam por `order` no CSS, então nada é
 * inserido entre os filhos; setas e leitor de tela seguem a ordem da tela.
 * Com `filter` o texto filtra localmente pelo `label` dos itens; em
 * qualquer caso `ark-query` sai com debounce para busca assíncrona. Sem opções
 * visíveis a mensagem é `noResults`; `hint` a troca enquanto o campo está
 * vazio e `busy` (busca em andamento) a troca por `searching`. O foco
 * fica sempre no campo; setas movem a opção ativa (`aria-activedescendant`),
 * Enter seleciona, Esc fecha; `hotkey` abre de qualquer lugar da página. Uma
 * pausa na digitação anuncia quantas opções sobraram, ou a mensagem que está
 * na tela. A página para de rolar enquanto aberta, salvo com `no-scroll-lock`.
 * Com `close-on-back`, o Voltar do Android fecha a paleta em vez de sair da
 * página.
 */
export class ArkCommandPalette extends HTMLElementBase {
  static readonly tagName = "ark-command-palette";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkInput, ArkCommandItem];

  private inputEl: ArkInput | null = null;
  private closeEl: HTMLButtonElement | null = null;
  private listEl: HTMLDivElement | null = null;
  private emptyEl: HTMLParagraphElement | null = null;
  private groupEls: HTMLDivElement[] = [];
  /** O campo e o resto do painel voltam ao lugar quando o app troca os itens de uma vez, a cada busca. */
  private readonly ownNodes = new OwnNodes(this, () => ({
    start: [this.inputEl, this.closeEl],
    end: [this.listEl, this.emptyEl, ...this.groupEls]
  }));
  private observer: MutationObserver | null = null;
  private ownClasses: string[] = [];
  private syncingClass = false;
  private readonly ownAttrs = new WrittenAttrs(this);
  /** O Voltar do aparelho, com `close-on-back`. */
  private readonly back = new CloseOnBack(this, () => this.close());
  private state: ArkPaletteState = "closed";
  /** Abriu e o microtask do trap e do `ark-open` ainda não rodou. */
  private settling = false;
  /** Conta as aberturas: o microtask de uma abertura que já foi fechada e refeita não roda. */
  private openSeq = 0;
  /** Quem tinha o foco quando `open` mudou: é para onde ele volta ao fechar. */
  private opener: HTMLElement | null = null;
  private releaseTrap: (() => void) | null = null;
  private queryTimer: number | null = null;
  private announceTimer: number | null = null;
  /** O último texto anunciado nesta busca; `null` antes da primeira tecla: abrir a paleta não anuncia nada. */
  private announced: string | null = null;
  /** O atalho que abriu ou fechou ainda está apertado: as repetições dele não alternam nem viram texto. */
  private hotkeyHeld = false;
  private activeId: string | null = null;
  private warned = false;
  private readonly seq = ++paletteSeq;
  private itemSeq = 0;

  static get observedAttributes(): string[] {
    return [
      "open",
      "placeholder",
      "hotkey",
      "filter",
      "query-delay",
      "label",
      // Observado: um framework que o tira (o [attr.aria-label] vazio do Angular) recebe o nome de volta.
      "aria-label",
      "hint",
      "busy",
      "close-on-back",
      "theme",
      "lang",
      "locale-json",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    // Setas, Home, End e Enter são da lista só com o foco na busca: num botão ou campo do app dentro da paleta, são
    // dele. O Esc vale no painel todo.
    this.addEventListener("keydown", (event) => {
      const own = event.target === this || this.inputEl?.contains(event.target as Node);
      if (own || event.key === "Escape") this.handleKeydown(event);
    });
    this.addEventListener("pointerover", this.handlePointerOver);
    this.addEventListener("ark-select", this.handleItemSelect as EventListener);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    followArkLocale(this);
    this.ownNodes.connect();
    if (!this.inputEl) this.render();
    if (!this.observer) {
      // Itens que entram ou saem (busca assíncrona, frameworks) reordenam a lista.
      this.observer = new MutationObserver(() => this.syncItems());
      // subtree: o item de um wrapper de framework entra dentro do wrapper, não como filho da paleta.
      this.observer.observe(this, { childList: true, subtree: true });
    }
    document.addEventListener("keydown", this.handleHotkey);
    this.updateAppearance();
    if (this.hasAttribute("open")) this.openNow();
  }

  disconnectedCallback(): void {
    this.ownNodes.disconnect();
    unfollowArkLocale(this);
    this.observer?.disconnect();
    this.observer = null;
    document.removeEventListener("keydown", this.handleHotkey);
    if (this.queryTimer !== null) window.clearTimeout(this.queryTimer);
    this.queryTimer = null;
    this.stopAnnouncing();
    this.settling = false;
    this.releaseTrap?.();
    this.releaseTrap = null;
    unlockScroll(this);
    this.state = "closed";
    this.removeAttribute("data-ark-state");
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    if (!this.isConnected) return;

    if (name === "open") {
      // Sem o observer o connectedCallback ainda não rodou (upgrade de uma tag já no DOM, hidratação de SSR, prop
      // reaplicada ao conectar): quem abre é ele, com o ark-open no microtask.
      if (!this.observer) return;
      if (this.hasAttribute("open")) {
        this.openNow();
      } else {
        this.closeNow();
      }
      return;
    }
    this.updateAppearance();
    if (name === "filter") this.syncItems();
    if (name === "busy") this.announceResults();
  }

  /** Aberta (atributo `open`). */
  get open(): boolean {
    return this.hasAttribute("open");
  }

  set open(value: boolean | string | null | undefined) {
    const next = coerceBooleanAttr(value);
    if (next) {
      this.show();
    } else {
      this.close();
    }
  }

  /** O Voltar do Android fecha a paleta em vez de sair da página (atributo `close-on-back`). */
  get closeOnBack(): boolean {
    return this.hasAttribute("close-on-back");
  }

  set closeOnBack(value: boolean | string | null | undefined) {
    this.toggleAttribute("close-on-back", coerceBooleanAttr(value));
  }

  /** A página continua rolando com a paleta aberta (atributo `no-scroll-lock`). */
  get noScrollLock(): boolean {
    return this.hasAttribute("no-scroll-lock");
  }

  set noScrollLock(value: boolean | string | null | undefined) {
    this.toggleAttribute("no-scroll-lock", coerceBooleanAttr(value));
  }

  /** Busca assíncrona em andamento (atributo `busy`): o listbox fica `aria-busy` e, sem opções, aparece `searching`. */
  get busy(): boolean {
    return this.hasAttribute("busy");
  }

  set busy(value: boolean | string | null | undefined) {
    this.toggleAttribute("busy", coerceBooleanAttr(value));
  }

  /** Texto atual do campo de busca. */
  get query(): string {
    return this.inputEl?.value ?? "";
  }

  set query(value: string) {
    if (this.inputEl) {
      this.inputEl.value = value;
      this.syncItems();
    }
  }

  /** Debounce de `ark-query` em ms. Padrão: 150. */
  get queryDelay(): number {
    const raw = Number(this.getAttribute("query-delay") || "150");
    return Number.isFinite(raw) && raw >= 0 ? raw : 150;
  }

  set queryDelay(value: number | string | null | undefined) {
    reflectAttr(this, "query-delay", value);
  }

  show(): void {
    if (!this.open) this.setAttribute("open", "");
  }

  close(): void {
    if (this.open) this.removeAttribute("open");
  }

  // --- Itens ---

  /**
   * Os ark-command-item desta paleta, na ordem do DOM. Descendentes, não só filhos: um wrapper de framework (o
   * `<ark-command-item-wrapper>` do Angular) fica entre a paleta e o item. Itens de uma paleta aninhada são dela.
   */
  private items(): ArkCommandItem[] {
    return Array.from(this.querySelectorAll("ark-command-item")).filter(
      (el): el is ArkCommandItem => el instanceof ArkCommandItem && el.closest("ark-command-palette") === this
    );
  }

  /** Os visíveis na ordem da tela, que é a do `order` dado pelo syncItems, e não a do DOM. */
  private visibleItems(): ArkCommandItem[] {
    return this.items()
      .filter((item) => !item.hidden)
      .sort((a, b) => Number(a.style.order) - Number(b.style.order));
  }

  private getLocale(): ArkLocale {
    return resolveLocale(this.getAttribute("lang"), this.getAttribute("locale-json") || undefined);
  }

  // Filtra, agrupa e ordena: os sem grupo no topo e depois cada grupo, com o cabeçalho antes dos seus itens. O `order` é
  // uma sequência só, o listbox oculto segue a mesma ordem e a ativa é revalidada.
  private syncItems(): void {
    if (!this.listEl || !this.emptyEl) return;
    const query = normalize(this.query);
    const filter = this.hasAttribute("filter");
    const items = this.items();
    // "" é a seção dos itens sem grupo: a primeira, e a única sem cabeçalho.
    const sections = new Map<string, ArkCommandItem[]>([["", []]]);

    items.forEach((item) => {
      // Um contador, e não a posição: um item que chega não pode repetir o `id` de um que ficou.
      if (!item.id) item.id = `ark-command-palette-${this.seq}-item-${++this.itemSeq}`;
      const match = !filter || !query || normalize(item.label).includes(query);
      item.hidden = !match;
      if (!match) return;
      const section = sections.get(item.group);
      if (section) section.push(item);
      else sections.set(item.group, [item]);
    });
    const groups = Array.from(sections.keys()).slice(1);
    const visible = Array.from(sections.values()).flat();
    this.syncListbox(this.listEl, sections);

    // Um cabeçalho por grupo com itens visíveis, ao fim do host, ordenado antes dos próprios itens.
    while (this.groupEls.length > groups.length) this.groupEls.pop()?.remove();
    while (this.groupEls.length < groups.length) {
      const header = document.createElement("div");
      header.setAttribute("data-ark-chrome", "group");
      header.setAttribute("aria-hidden", "true");
      this.appendChild(header);
      this.groupEls.push(header);
    }
    let order = 0;
    for (const [group, section] of sections) {
      const header = this.groupEls[groups.indexOf(group)];
      if (header) {
        // Só escreve o que mudou: o observer (subtree) veria a troca do nó de texto e sincronizaria em laço.
        if (header.textContent !== group) header.textContent = group;
        header.style.order = String(++order);
        applyTestHooks(this, "command-palette", header, "group");
      }
      for (const item of section) item.style.order = String(++order);
    }

    this.syncEmpty(visible.length);

    const enabled = visible.filter((item) => !item.disabled);
    if (!enabled.some((item) => item.id === this.activeId)) this.activeId = enabled[0]?.id ?? null;
    this.applyActive(items);
    this.announceResults();
  }

  // A lista que o leitor de tela percorre: as opções sem grupo e depois uma seção por grupo, com o nome dele (o cabeçalho
  // da tela é só visual), cada uma dona das próprias opções. As seções são filhas da lista e mesmo assim vão no
  // `aria-owns` dela: sem isso viriam antes das opções que ela só referencia.
  private syncListbox(list: HTMLElement, sections: Map<string, ArkCommandItem[]>): void {
    const owned: string[] = [];
    let used = 0;
    for (const [group, items] of sections) {
      const ids = items.map((item) => item.id);
      if (!group) {
        owned.push(...ids);
        continue;
      }
      let section = list.children[used];
      if (!section) {
        section = document.createElement("div");
        section.id = `${list.id}-group-${used}`;
        section.setAttribute("role", "group");
        list.append(section);
      }
      section.setAttribute("aria-label", group);
      section.setAttribute("aria-owns", ids.join(" "));
      owned.push(section.id);
      used++;
    }
    while (list.children.length > used) list.lastElementChild?.remove();
    list.setAttribute("aria-owns", owned.join(" "));
  }

  // Quem não vê a tela só percebe a busca pelo anúncio: quantas opções sobraram, ou a mensagem que apareceu no lugar
  // delas. Sai depois de uma pausa (uma fala por tecla seria ruído) e de novo quando a lista muda sozinha; durante o
  // `busy` a contagem ainda é a da busca anterior, e só "Buscando…" é dito.
  private announceResults(): void {
    if (this.announced === null || this.state !== "open") return;
    if (this.announceTimer !== null) window.clearTimeout(this.announceTimer);
    this.announceTimer = window.setTimeout(() => {
      this.announceTimer = null;
      if (!this.emptyEl) return;
      const locale = this.getLocale();
      const count = this.visibleItems().length;
      const found = count > 0 ? locale.resultCount.replace("{count}", String(count)) : (this.emptyEl.textContent ?? "");
      const text = this.busy ? locale.searching : found;
      if (text === this.announced) return;
      this.announced = text;
      announce(text);
    }, ANNOUNCE_DELAY_MS);
  }

  private stopAnnouncing(): void {
    if (this.announceTimer !== null) window.clearTimeout(this.announceTimer);
    this.announceTimer = null;
    this.announced = null;
  }

  // Mensagem sem opções visíveis: `searching` com `busy`, o `hint` do app com o campo vazio, senão `noResults`.
  private syncEmpty(visible: number): void {
    if (!this.listEl || !this.emptyEl) return;
    const locale = this.getLocale();
    const busy = this.busy;
    const hint = this.getAttribute("hint");
    const text = busy ? locale.searching : hint && this.query.trim() === "" ? hint : locale.noResults;
    this.emptyEl.hidden = visible > 0;
    // Só escreve o que mudou: o observer (subtree) veria a troca do nó de texto e sincronizaria em laço.
    if (this.emptyEl.textContent !== text) this.emptyEl.textContent = text;
    if (busy) {
      this.listEl.setAttribute("aria-busy", "true");
    } else {
      this.listEl.removeAttribute("aria-busy");
    }
  }

  private applyActive(items: ArkCommandItem[]): void {
    for (const item of items) {
      const active = item.id === this.activeId;
      item.setAttribute("aria-selected", active ? "true" : "false");
      item.toggleAttribute("data-ark-active", active);
    }
    const field = this.inputEl?.inputElement;
    if (!field) return;
    if (this.activeId) {
      field.setAttribute("aria-activedescendant", this.activeId);
    } else {
      field.removeAttribute("aria-activedescendant");
    }
  }

  private setActive(item: ArkCommandItem | null, scroll = false): void {
    this.activeId = item?.id ?? null;
    this.applyActive(this.items());
    if (scroll && item) item.scrollIntoView?.({ block: "nearest" });
  }

  private moveActive(step: number, edge?: "start" | "end"): void {
    const enabled = this.visibleItems().filter((item) => !item.disabled);
    if (enabled.length === 0) return;
    let next: number;
    if (edge === "start") {
      next = 0;
    } else if (edge === "end") {
      next = enabled.length - 1;
    } else {
      const current = enabled.findIndex((item) => item.id === this.activeId);
      next = current < 0 ? (step > 0 ? 0 : enabled.length - 1) : (current + step + enabled.length) % enabled.length;
    }
    this.setActive(enabled[next], true);
  }

  // --- Interação ---

  private readonly handleInput = (): void => {
    // Tecla nova: o mesmo número de opções é dito de novo.
    this.announced = "";
    this.syncItems();
    if (this.queryTimer !== null) window.clearTimeout(this.queryTimer);
    const query = this.query;
    this.queryTimer = window.setTimeout(() => {
      this.queryTimer = null;
      this.dispatchEvent(new CustomEvent("ark-query", { detail: { query }, bubbles: true, composed: true }));
    }, timerDelay(this.queryDelay));
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (this.state !== "open" || isComposingKey(event)) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        this.moveActive(-1);
        break;
      case "Home":
        event.preventDefault();
        this.moveActive(0, "start");
        break;
      case "End":
        event.preventDefault();
        this.moveActive(0, "end");
        break;
      case "Enter": {
        event.preventDefault();
        // Um Enter segurado no botão que abriu a paleta não escolhe a primeira opção. O clique, e não o `select()`
        // direto, para um `onClick` do app valer também pelo teclado.
        if (event.repeat) break;
        const active = this.visibleItems().find((item) => item.id === this.activeId);
        active?.click();
        break;
      }
      case "Escape":
        // Nem o Esc que um controle do app na paleta já usou, nem o de um popover por cima, que o navegador fecha.
        if (event.defaultPrevented || hasPopoverAbove(this)) break;
        event.preventDefault();
        event.stopPropagation();
        this.close();
        break;
    }
  };

  private readonly handlePointerOver = (event: PointerEvent): void => {
    const item = (event.target as Element | null)?.closest("ark-command-item");
    if (item instanceof ArkCommandItem && !item.disabled && !item.hidden && item.id !== this.activeId) {
      this.setActive(item);
    }
  };

  // O ark-select do item não vaza: a paleta consolida, publica o próprio e fecha.
  private readonly handleItemSelect = (event: CustomEvent<{ value: string }>): void => {
    if (event.target === this) return;
    event.stopImmediatePropagation();
    const value = event.detail?.value ?? "";
    this.dispatchEvent(new CustomEvent("ark-select", { detail: { value }, bubbles: true, composed: true }));
    this.close();
  };

  // Atalho global ("mod+k", "ctrl+shift+p", "/"); ignorado com o foco num campo de texto enquanto fechada.
  private readonly handleHotkey = (event: KeyboardEvent): void => {
    // Só a última tecla apertada se repete: qualquer outra quer dizer que o atalho foi solto.
    if (!event.repeat) this.hotkeyHeld = false;
    const hotkey = (this.getAttribute("hotkey") || "").trim().toLowerCase();
    if (!hotkey || event.defaultPrevented) return;
    const parts = hotkey.split("+").map((part) => part.trim());
    const key = parts.pop() || "";
    const wantMod = parts.includes("mod");
    const wantCtrl = parts.includes("ctrl") || parts.includes("control");
    const wantMeta = parts.includes("meta") || parts.includes("cmd");
    const wantAlt = parts.includes("alt");
    const wantShift = parts.includes("shift");
    const modOk = wantMod ? event.ctrlKey || event.metaKey : true;
    if (!modOk) return;
    if (wantCtrl !== event.ctrlKey && !wantMod) return;
    if (wantMeta !== event.metaKey && !wantMod) return;
    if (wantAlt !== event.altKey) return;
    if (event.key.toLowerCase() !== key) return;
    // O Shift só conta numa letra ou numa tecla com nome (`enter`, `f2`). Num sinal o caractere já diz se ele foi preciso:
    // o "?" pede Shift em quase todo teclado, e o "/", no espanhol, no alemão e no francês.
    if ((key.length > 1 || key !== key.toUpperCase()) && wantShift !== event.shiftKey) return;

    // Sem Ctrl, Cmd nem Alt a tecla é texto: num campo ela é digitada, também na busca da própria paleta aberta. O alvo
    // vem do caminho do evento, que enxerga um campo dentro do shadow root de outra biblioteca.
    const origin = event.composedPath()[0];
    const typing = origin instanceof Element && origin.closest(TEXT_FIELDS) !== null;
    const chord = event.ctrlKey || event.metaKey || event.altKey;
    if (typing && !this.hotkeyHeld && (this.state !== "open" || !chord)) return;
    event.preventDefault();
    if (event.repeat) return;
    this.hotkeyHeld = true;
    if (this.state === "open") {
      this.close();
    } else {
      this.show();
    }
  };

  // --- Abertura e fechamento ---

  private openNow(): void {
    if (this.state === "open") return;
    this.state = "open";
    this.setAttribute("data-ark-state", "open");
    this.updateAppearance();
    this.warnWithoutName();
    this.syncItems();

    // Quem abriu é quem tem o foco agora, antes de o navegador mostrar o painel: um campo do app com `autofocus` leva o
    // foco nessa hora. Reaberta com o foco ainda dentro (na saída), vale quem abriu da primeira vez.
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && !this.contains(focused)) this.opener = focused;
    markPopoversBelow(this);

    void openPopover(this, "scale", { lockScroll: !this.noScrollLock });
    this.inputEl?.inputElement?.setAttribute("aria-expanded", "true");

    // O trap, o foco no campo e o ark-open esperam um microtask, sempre, como no ark-dialog. Um framework que grava
    // `open` dentro da própria atualização ainda mexe no foco antes de terminar (o React refoca, ao fim do commit, o
    // elemento focado antes dele). Aberta já ao conectar, é também o que faz o ark-open chegar a quem se inscreve no
    // mesmo ciclo em que o nó entrou (os wrappers React e Angular ligam os listeners dos overlays durante a
    // montagem).
    const seq = ++this.openSeq;
    this.settling = true;
    queueMicrotask(() => {
      if (seq !== this.openSeq || !this.settling) return;
      this.settling = false;
      const field = this.inputEl?.inputElement ?? null;
      // O foco que já está no painel (o app focou um campo seu logo depois de abrir) não é movido, como no ark-dialog.
      const current = document.activeElement;
      const chosen = current instanceof HTMLElement && current !== this && this.contains(current) ? current : field;
      this.releaseTrap?.();
      this.releaseTrap = trapFocus(this, {
        initial: chosen ?? this,
        returnTo: this.opener,
        onOutsidePointer: () => this.close(),
        onActiveChange: (active) => this.back.setOnTop(active)
      });
      if (chosen === field) field?.select();
      this.dispatchEvent(new CustomEvent("ark-open", { bubbles: true, composed: true }));
    });
  }

  private closeNow(): void {
    if (this.state !== "open") return;
    // Fechada antes do microtask da abertura: o ark-open pendente sai agora, para o par não ficar pela metade.
    if (this.settling) {
      this.settling = false;
      this.dispatchEvent(new CustomEvent("ark-open", { bubbles: true, composed: true }));
    }
    this.state = "closing";
    this.setAttribute("data-ark-state", "closing");
    this.releaseTrap?.();
    this.releaseTrap = null;
    this.inputEl?.inputElement?.setAttribute("aria-expanded", "false");
    this.stopAnnouncing();

    this.dispatchEvent(new CustomEvent("ark-close", { bubbles: true, composed: true }));
    // Quem ouviu o evento pode ter chamado `show()`: a saída, daqui em diante, esconderia a paleta já reaberta.
    if (this.state !== "closing") return;

    void closePopover(this, "fade").then(() => {
      if (this.state !== "closing") return;
      this.state = "closed";
      this.removeAttribute("data-ark-state");
    });
  }

  // Numa microtarefa: no Angular o `open` chega antes do `label`, e a conferência na hora acusaria um nome que já vem.
  private warnWithoutName(): void {
    queueMicrotask(() => {
      if (!this.warned && this.state === "open") this.warned = warnUnnamedPanel(this, "palette");
    });
  }

  // --- Aparência ---

  private render(): void {
    const listId = `ark-command-palette-${this.seq}-list`;

    // Campo de busca: um ark-input próprio no início do host; o <input> interno vira o combobox.
    const input = document.createElement("ark-input") as ArkInput;
    input.setAttribute("data-ark-chrome", "input");
    input.setAttribute("type", "search");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("spellcheck", "false");
    input.addEventListener("input", this.handleInput);
    this.prepend(input);
    const field = input.inputElement;
    if (field) {
      field.setAttribute("role", "combobox");
      field.setAttribute("aria-autocomplete", "list");
      field.setAttribute("aria-controls", listId);
      field.setAttribute("aria-expanded", "false");
    }

    // No celular o leitor de tela não tem o Esc nem alcança o fundo: esta é a saída dele. Fora da tela e da ordem do Tab.
    const close = document.createElement("button");
    close.type = "button";
    close.tabIndex = -1;
    close.className = "ark:sr-only";
    close.setAttribute("data-ark-chrome", "close");
    close.addEventListener("click", () => this.close());
    input.after(close);

    const list = document.createElement("div");
    list.id = listId;
    list.setAttribute("role", "listbox");
    list.setAttribute("data-ark-chrome", "list");

    const empty = document.createElement("p");
    empty.setAttribute("data-ark-chrome", "empty");
    empty.hidden = true;

    this.append(list, empty);
    this.inputEl = input;
    this.closeEl = close;
    this.listEl = list;
    this.emptyEl = empty;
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
    if (!this.inputEl || !this.closeEl || !this.listEl || !this.emptyEl) return;
    const locale = this.getLocale();

    this.setAttribute("popover", "manual");
    this.setAttribute("role", "dialog");
    this.setAttribute("aria-modal", "true");
    if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "-1");
    const label = this.getAttribute("label");
    this.ownAttrs.set("aria-label", label || null);
    // A lista tem o nome da paleta: o leitor de tela a cita ao entrar nas opções.
    this.listEl.setAttribute("aria-label", this.getAttribute("aria-label") || locale.search);

    // Redefine o UA de [popover]; o display vem do components.css. Painel centrado no topo, rolável.
    this.applyOwnClasses(
      "ark:fixed ark:inset-x-0 ark:top-[15dvh] ark:bottom-auto ark:mx-auto ark:my-0 ark:w-[min(40rem,calc(100%-2rem))] ark:max-h-[min(60dvh,32rem)] ark:overflow-y-auto ark:overscroll-contain ark:rounded-xl ark:border ark:border-border ark:bg-surface ark:p-0 ark:pb-2 ark:text-fg ark:shadow-xl ark:outline-none".split(
        " "
      )
    );

    this.inputEl.setAttribute("placeholder", this.getAttribute("placeholder") || locale.search);
    this.inputEl.setAttribute("aria-label", this.getAttribute("placeholder") || locale.search);
    for (const attr of ["theme", "lang", "locale-json"]) {
      const value = this.getAttribute(attr);
      if (value) {
        this.inputEl.setAttribute(attr, value);
      } else {
        this.inputEl.removeAttribute(attr);
      }
    }
    if (this.closeEl.textContent !== locale.close) this.closeEl.textContent = locale.close;
    this.back.want(this.closeOnBack);
    this.syncEmpty(this.visibleItems().length);

    applyTestHooks(this, "command-palette", this);
    applyTestHooks(this, "command-palette", this.inputEl, "input");
    applyTestHooks(this, "command-palette", this.closeEl, "close");
    applyTestHooks(this, "command-palette", this.listEl, "list");
    applyTestHooks(this, "command-palette", this.emptyEl, "empty");
  }
}

export default ArkCommandPalette;
