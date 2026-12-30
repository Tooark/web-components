import { type ArkAnchorRect, coerceBooleanAttr, positionAnchored } from "@tooark/core";
import type { ArkElementClass } from "../register-elements";
import { ArkMenuGroup } from "./ark-menu-group";
import { ArkMenuItem } from "./ark-menu-item";
import { forTarget, isForTarget, nameByTrigger, watchForTarget } from "./for-target";
import { HTMLElementBase } from "./html-element-base";
import { noteReturn } from "./return-focus";
import { applyTestHooks } from "./test-hooks";
import { TrackedChildren } from "./tracked-children";
import { Typeahead } from "./typeahead";
import { upgradeProperties } from "./upgrade-properties";

/** Atributos do menu propagados a cada item e a cada grupo. */
const PROPAGATED_ATTRS = ["size", "theme"];

/** Contador para ids gerados (do menu, para `aria-controls`; do gatilho, para `aria-labelledby`). */
let menuSeq = 0;

/** O texto que se lê num item: sem o que vai ao fim (`slot="trailing"`) nem o que é só desenho (`aria-hidden`). */
function readableText(node: Node): string {
  if (node instanceof Text) return node.data;
  if (node instanceof Element) {
    if (node.getAttribute("aria-hidden") === "true" || node.getAttribute("slot") === "trailing") return "";
  }
  return Array.from(node.childNodes, readableText).join("");
}

/**
 * Menu suspenso ou de contexto. O PRÓPRIO host é o painel (`role="menu"`),
 * aberto como `popover="auto"` (top layer, light dismiss e Esc nativos, sem
 * portal nem z-index): os itens `ark-menu-item` do usuário ficam onde estão,
 * soltos ou dentro de um `ark-menu-group` com rótulo, que as setas atravessam.
 * O gatilho é referenciado por `for="<id>"`: o componente só escreve `aria-*`
 * nele (haspopup, expanded, controls), escuta clique e setas, e nomeia o menu
 * por ele. `openAt(x, y)` abre num ponto (menu de contexto). Digitar as
 * primeiras letras de um item leva o foco a ele; `disabled-focusable` põe os
 * itens desabilitados no caminho do teclado.
 *
 * Posicionado por JS (`positionAnchored` de core) a partir do
 * `getBoundingClientRect()` do gatilho, com flip quando não cabe. A entrada e
 * a saída são transições CSS em components.css, porque o light dismiss de um
 * popover auto não pode ser interceptado por JS para animar antes de esconder.
 */
export class ArkMenu extends HTMLElementBase {
  static readonly tagName = "ark-menu";
  /** Elementos que este componente cria por dentro ou coordena, definidos antes dele por registerTooarkElements. */
  static readonly dependencies: readonly ArkElementClass[] = [ArkMenuItem, ArkMenuGroup];

  private ownClasses: string[] = [];
  private syncingClass = false;
  private childObserver: MutationObserver | null = null;
  /** Para de esperar o gatilho de `for`, que pode montar depois ou ser refeito pelo app. */
  private unwatchTrigger: (() => void) | null = null;
  /** Gatilho com o `aria-*` e os listeners do componente, para limpar ao trocar ou desconectar. */
  private trigger: HTMLElement | null = null;
  /** Estado real do popover; `open` é refletido a partir dele. */
  private isOpen = false;
  private syncingOpen = false;
  private disposePosition: (() => void) | null = null;
  /** Ponto de `openAt`, usado como âncora no lugar do gatilho enquanto aberto. */
  private pointAnchor: ArkAnchorRect | null = null;
  /** Quem tinha o foco no `openAt`: sem gatilho, é a ele que o foco volta (um popover `manual` não o devolve). */
  private returnFocus: HTMLElement | null = null;
  /** Com o menu aberto, o pointerdown no gatilho já fecha por light dismiss; o click que segue não deve reabrir. */
  private suppressTriggerClick = false;
  private readonly typeahead = new Typeahead();

  static get observedAttributes(): string[] {
    return [
      "for",
      "open",
      "align",
      "direction",
      "disabled-focusable",
      "size",
      "theme",
      "aria-label",
      "class",
      "testid"
    ];
  }

  constructor() {
    super();
    this.addEventListener("keydown", this.handleKeydown);
    this.addEventListener("ark-select", this.handleItemSelect);
    this.addEventListener("beforetoggle", this.handleBeforeToggle);
    this.addEventListener("toggle", this.handleToggle);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.id) this.id = `ark-menu-${++menuSeq}`;
    if (!this.childObserver) {
      this.childObserver = new MutationObserver(() => this.syncItems());
      this.childObserver.observe(this, { childList: true, subtree: true });
    }
    this.updateAppearance();
    this.syncItems();
    this.resolveTrigger();
    if (this.hasAttribute("open")) this.show();
  }

  disconnectedCallback(): void {
    const wasOpen = this.isOpen;
    this.isOpen = false;
    this.typeahead.stop();
    this.childObserver?.disconnect();
    this.childObserver = null;
    this.unwatchTrigger?.();
    this.unwatchTrigger = null;
    this.wireTrigger(null);
    // Fora do DOM o navegador já escondeu o popover, sem eventos.
    this.disposePosition?.();
    this.disposePosition = null;
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.pointAnchor = null;
    this.returnFocus = null;
    if (!wasOpen) return;
    // Quem só mudou de lugar já voltou no microtask, e segue aberto. Quem saiu da página (a tela que um roteador guarda)
    // fecha: com o `open` nele, reabriria sozinho na volta e tomaria o foco.
    queueMicrotask(() => {
      if (this.isConnected) return;
      this.removeAttribute("open");
      this.dispatchEvent(new CustomEvent("ark-close", { bubbles: true, composed: true }));
    });
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (!this.isConnected) return;

    if (name === "for") {
      this.resolveTrigger();
      return;
    }
    if (name === "aria-label") {
      nameByTrigger(this, this.trigger);
      return;
    }
    if (name === "open") {
      // Sem o observer o connectedCallback ainda não rodou (upgrade de uma tag já no DOM): quem abre é ele.
      if (this.syncingOpen || !this.childObserver) return;
      if (this.hasAttribute("open")) {
        this.show();
      } else {
        this.hide();
      }
      return;
    }

    this.updateAppearance();
    this.syncItems();
    if (this.isOpen && (name === "align" || name === "direction")) this.place();
  }

  /** Aberto (atributo `open`, refletido do estado do popover). */
  get open(): boolean {
    return this.isOpen;
  }

  set open(value: boolean | string | null | undefined) {
    const next = coerceBooleanAttr(value);
    // Antes do connectedCallback (React 19 e Vue gravam a prop antes de inserir o nó; o upgrade de uma tag já no DOM
    // a reaplica ao conectar): só reflete, e o connectedCallback abre.
    if (!this.isConnected || !this.childObserver) {
      this.toggleAttribute("open", next);
      return;
    }
    if (next) {
      this.show();
    } else {
      this.hide();
    }
  }

  /** O teclado para também nos itens desabilitados, que seguem sem acionar. Padrão: passa direto por eles. */
  get disabledFocusable(): boolean {
    return this.hasAttribute("disabled-focusable");
  }

  set disabledFocusable(value: boolean | string | null | undefined) {
    this.toggleAttribute("disabled-focusable", coerceBooleanAttr(value));
  }

  /** Abre ancorado ao gatilho (`for`). */
  show(): void {
    if (!this.isConnected || (this.isOpen && this.isPopoverOpen())) return;
    // O navegador fecha o menu no clique fora e só avisa (`toggle`) depois do `click`: quem pede para abrir nesse meio
    // tempo, de outro botão, o quer aberto ali. Para o app ele não fechou: nem `ark-close` nem outro `ark-open`.
    const dismissed = this.isOpen;
    this.pointAnchor = null;
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.setPopoverMode("auto");
    this.showNow();
    if (!dismissed) return;
    this.place();
    this.focusItem(this.reachableItems()[0]);
    this.keepFocus();
  }

  /** Fecha; o foco volta ao gatilho (ou, depois de um `openAt`, a quem o tinha) se estava no menu. */
  hide(): void {
    if (!this.isOpen && !this.isPopoverOpen()) return;
    try {
      this.hidePopover();
    } catch {
      // Já escondido (light dismiss): só sincroniza o estado.
    }
    this.syncOpenState(false);
  }

  /**
   * Abre num ponto da viewport (menu de contexto), reposicionando para caber. Enquanto aberto assim o popover é
   * `manual`, com o fechamento por clique fora feito pelo componente: no Mac o `contextmenu` dispara no
   * mousedown e o pointerup seguinte faria o light dismiss fechar o menu na hora.
   */
  openAt(x: number, y: number): void {
    if (!this.isConnected) return;
    // Aberto pelo gatilho ele é `auto`, e o clique que pediu o ponto o fecha por fora: fecha antes e reabre no ponto.
    if (this.isOpen && !(this.pointAnchor && this.isPopoverOpen())) this.hide();
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !this.contains(active)) this.returnFocus = active;
    this.pointAnchor = { x, y, width: 0, height: 0 };
    if (this.isOpen) {
      this.place();
      return;
    }
    this.setPopoverMode("manual");
    document.addEventListener("pointerdown", this.handleOutsidePointer, true);
    this.showNow();
  }

  // --- Estado do popover ---

  private setPopoverMode(mode: "auto" | "manual"): void {
    if (this.getAttribute("popover") !== mode) this.setAttribute("popover", mode);
  }

  private showNow(): void {
    try {
      // Sem a Popover API, num DOM simulado de teste, seguem o estado, o foco e os eventos.
      this.showPopover?.();
    } catch {
      return;
    }
    this.syncOpenState(true);
  }

  /** Único ponto que muda o estado: chamado por show/hide e pelo `toggle` (light dismiss, popovertarget). */
  private syncOpenState(open: boolean): void {
    // Aberto e fechado pelo navegador antes de avisar, o menu já foi posicionado sem nunca contar como aberto.
    if (!open) {
      this.disposePosition?.();
      this.disposePosition = null;
    }
    if (open === this.isOpen) return;
    this.isOpen = open;
    this.syncingOpen = true;
    this.toggleAttribute("open", open);
    this.syncingOpen = false;
    this.trigger?.setAttribute("aria-expanded", open ? "true" : "false");

    if (open) {
      noteReturn(this, this.trigger);
      this.place();
      this.focusItem(this.reachableItems()[0]);
      const focused = document.activeElement;
      this.dispatchEvent(new CustomEvent("ark-open", { bubbles: true, composed: true }));
      // Quem levou o foco para fora do menu no `ark-open` fica com ele.
      if (document.activeElement === focused || this.contains(document.activeElement)) this.keepFocus();
      return;
    }

    this.typeahead.stop();
    this.pointAnchor = null;
    document.removeEventListener("pointerdown", this.handleOutsidePointer, true);
    this.setPopoverMode("auto");

    // Foco de volta a quem abriu quando estava no menu (ou em lugar nenhum), como o Esc nativo faria.
    const active = document.activeElement;
    const opener = this.trigger?.isConnected ? this.trigger : this.returnFocus;
    this.returnFocus = null;
    if (!active || active === document.body || this.contains(active)) opener?.focus();
    this.dispatchEvent(new CustomEvent("ark-close", { bubbles: true, composed: true }));
  }

  /**
   * Confere no microtask seguinte se o foco ficou no menu. Ao terminar a atualização que o abriu pela prop, o React
   * devolve o foco a quem o tinha; e num menu que entra na página já aberto, os itens ainda não aceitavam foco.
   */
  private keepFocus(): void {
    const chosen = document.activeElement;
    queueMicrotask(() => {
      if (!this.isPopoverOpen() || this.contains(document.activeElement)) return;
      this.focusItem(chosen instanceof HTMLElement && this.contains(chosen) ? chosen : this.reachableItems()[0]);
    });
  }

  // Posiciona antes da primeira pintura também quando quem abre é o navegador, e não show(). Com showPopover() o popover
  // já está visível no microtask seguinte ao beforetoggle; com um botão popovertarget o microtask roda antes de o
  // navegador o mostrar, e o quadro seguinte é o primeiro a encontrá-lo.
  private readonly handleBeforeToggle = (event: Event): void => {
    if ((event as ToggleEvent).newState !== "open") return;
    queueMicrotask(() => {
      if (this.isPopoverOpen()) {
        this.place();
        return;
      }
      requestAnimationFrame(() => {
        if (this.isPopoverOpen()) this.place();
      });
    });
  };

  // O aviso de que abriu pode chegar depois de o menu sair da página, onde ele já não está aberto.
  private readonly handleToggle = (event: Event): void => {
    this.syncOpenState((event as ToggleEvent).newState === "open" && this.isPopoverOpen());
  };

  private isPopoverOpen(): boolean {
    try {
      return this.matches(":popover-open");
    } catch {
      return false;
    }
  }

  private place(): void {
    this.disposePosition?.();
    this.disposePosition = null;
    const anchor = this.pointAnchor ?? this.trigger;
    if (!anchor) return;

    const side = (this.getAttribute("direction") || "").toLowerCase() === "up" ? "top" : "bottom";
    const align = (this.getAttribute("align") || "").toLowerCase() === "end" ? "end" : "start";
    this.disposePosition = positionAnchored(this, anchor, { side, align, offset: this.pointAnchor ? 0 : 4 });
  }

  // Só no modo manual (openAt): clique fora fecha, como o light dismiss faria.
  private readonly handleOutsidePointer = (event: Event): void => {
    const target = event.target;
    if (target instanceof Node && this.contains(target)) return;
    this.hide();
  };

  // --- Gatilho ---

  private resolveTrigger(): void {
    const id = this.getAttribute("for");
    const found = id ? forTarget(this, id) : null;
    this.wireTrigger(found instanceof HTMLElement ? found : null);

    // O gatilho pode montar depois do menu (frameworks), e o wrapper do Angular entra na página antes do `ark-*` dele. E
    // o app pode refazê-lo, com o mesmo id, a cada vez que redesenha a tela: enquanto houver `for`, segue conferindo.
    if (id) {
      this.unwatchTrigger ??= watchForTarget(this, this.checkTrigger);
    } else {
      this.unwatchTrigger?.();
      this.unwatchTrigger = null;
    }
  }

  private readonly checkTrigger = (): void => {
    if (!isForTarget(this.trigger, this.getAttribute("for"))) this.resolveTrigger();
  };

  private wireTrigger(next: HTMLElement | null): void {
    const current = this.trigger;
    if (next === current) return;

    if (current) {
      current.removeEventListener("click", this.handleTriggerClick);
      current.removeEventListener("keydown", this.handleTriggerKeydown);
      current.removeEventListener("pointerdown", this.handleTriggerPointerdown);
      current.removeAttribute("aria-haspopup");
      current.removeAttribute("aria-expanded");
      current.removeAttribute("aria-controls");
      if (this.getAttribute("aria-labelledby") === current.id) this.removeAttribute("aria-labelledby");
    }

    this.trigger = next;
    // Aberto, o menu segue ao lado do gatilho novo; sem nenhum, fica onde estava.
    if (this.isOpen) this.place();
    if (!next) return;

    // Exceção ARIA das regras transversais: só aria-* (e um id quando faltar) no gatilho do usuário.
    if (!next.id) next.id = `ark-menu-${++menuSeq}-trigger`;
    next.setAttribute("aria-haspopup", "menu");
    next.setAttribute("aria-expanded", this.isOpen ? "true" : "false");
    next.setAttribute("aria-controls", this.id);
    nameByTrigger(this, next);
    if (this.isOpen) noteReturn(this, next);
    next.addEventListener("click", this.handleTriggerClick);
    next.addEventListener("keydown", this.handleTriggerKeydown);
    next.addEventListener("pointerdown", this.handleTriggerPointerdown);
  }

  private readonly handleTriggerPointerdown = (): void => {
    this.suppressTriggerClick = this.isOpen;
  };

  private readonly handleTriggerClick = (): void => {
    const suppress = this.suppressTriggerClick;
    this.suppressTriggerClick = false;
    if (this.isOpen) {
      this.hide();
      return;
    }
    if (suppress) return;
    this.show();
  };

  // Setas no gatilho abrem já com o foco no primeiro (ou último) item.
  private readonly handleTriggerKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    if (!this.isOpen) this.show();
    const items = this.reachableItems();
    this.focusItem(event.key === "ArrowUp" ? items[items.length - 1] : items[0]);
  };

  // --- Itens ---

  private getItems(): HTMLElement[] {
    return Array.from(this.querySelectorAll<HTMLElement>("ark-menu-item")).filter(
      (item) => item.closest("ark-menu") === this
    );
  }

  /** Os itens por onde o teclado anda: os habilitados e, com `disabled-focusable`, também os desabilitados. */
  private reachableItems(): HTMLElement[] {
    return this.getItems().filter(
      (item) =>
        (this.disabledFocusable || !item.hasAttribute("disabled")) &&
        !item.hasAttribute("divider") &&
        !item.hasAttribute("static")
    );
  }

  private focusItem(item: HTMLElement | null | undefined): void {
    item?.focus();
  }

  private readonly tracked = new TrackedChildren(this, PROPAGATED_ATTRS);

  /** Propaga size/theme aos itens e aos grupos depois de mudanças nos filhos ou nos atributos. */
  private syncItems(): void {
    const groups = Array.from(this.querySelectorAll<HTMLElement>("ark-menu-group")).filter(
      (group) => group.closest("ark-menu") === this
    );
    this.tracked.sync([...this.getItems(), ...groups]);
  }

  // O ark-select do item não vaza: o menu consolida, publica o próprio e fecha em seguida. Imediata porque
  // quem escuta no próprio host (wrappers) foi registrado depois deste listener e ainda receberia o do item.
  private readonly handleItemSelect = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    if (!target || target === this || target.tagName.toLowerCase() !== "ark-menu-item") return;
    event.stopImmediatePropagation();

    const value = (target as ArkMenuItem).value ?? target.getAttribute("value") ?? "";
    this.dispatchEvent(new CustomEvent("ark-select", { detail: { value }, bubbles: true, composed: true }));
    this.hide();
  };

  // Setas com ciclo, Home e End entre os itens, e uma busca pelas letras digitadas; Esc fecha; Tab fecha e segue do
  // gatilho.
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.hide();
      return;
    }
    if (event.key === "Tab") {
      this.hide();
      return;
    }

    const items = this.reachableItems();
    if (items.length === 0) return;
    const current = (event.target as HTMLElement | null)?.closest<HTMLElement>("ark-menu-item") ?? null;
    const index = current ? items.indexOf(current) : -1;
    // Num item desabilitado o Espaço não aciona nada, e sem isto rolaria a página.
    if (event.key === " " && event.target === current) event.preventDefault();

    let next: HTMLElement | null | undefined;
    if (event.key === "ArrowDown") next = index < 0 ? items[0] : items[(index + 1) % items.length];
    else if (event.key === "ArrowUp")
      next = index < 0 ? items[items.length - 1] : items[(index - 1 + items.length) % items.length];
    else if (event.key === "Home") next = items[0];
    else if (event.key === "End") next = items[items.length - 1];
    // Só com o foco no menu ou num item dele, e se o app não usou a tecla: um campo dentro do menu recebe as letras.
    else if (!event.defaultPrevented && (event.target === this || (index >= 0 && event.target === current)))
      next = this.typeahead.find(event, items, current, readableText);
    if (next === undefined) return;

    event.preventDefault();
    this.focusItem(next);
  };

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

  private updateAppearance(): void {
    if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
    this.setAttribute("role", "menu");
    // Focável por script; os itens é que recebem o foco.
    if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "-1");

    // Redefine o que o UA dá a [popover] (inset, margin, border, padding, overflow, color, background); left/top
    // vêm inline do posicionamento e o display, com as transições, do components.css.
    // text-start: o Chromium trata o atributo `align` de qualquer elemento HTML como dica de apresentação
    // (text-align), e align="end" alinhava à direita o rótulo dos grupos e o conteúdo livre do menu.
    this.applyOwnClasses(
      "ark:fixed ark:inset-auto ark:m-0 ark:w-max ark:min-w-40 ark:max-w-[min(20rem,calc(100vw-1rem))] ark:max-h-[calc(100dvh-1rem)] ark:overflow-y-auto ark:overscroll-contain ark:rounded-lg ark:border ark:border-border ark:bg-surface ark:p-1 ark:text-start ark:text-fg ark:shadow-lg ark:outline-none".split(
        " "
      )
    );

    applyTestHooks(this, "menu", this);
  }
}

export default ArkMenu;
