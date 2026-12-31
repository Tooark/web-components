import {
  type ArkPopoverSide,
  type ArkPopoverTrigger,
  coerceBooleanAttr,
  focusableElements,
  isPopoverOpen,
  positionAnchored
} from "@tooark/core";
import { AfterClose } from "./after-close";
import { forTarget, isForTarget, nameByTrigger, watchForTarget } from "./for-target";
import { HTMLElementBase } from "./html-element-base";
import { isComposingKey } from "./key-press";
import { noteReturn } from "./return-focus";
import { applyTestHooks } from "./test-hooks";
import { upgradeProperties } from "./upgrade-properties";
import { WrittenAttrs } from "./written-attrs";

let popoverSeq = 0;

// Atraso do modo hover para abrir e para fechar (o ponteiro atravessa o vão entre o gatilho e o painel).
const HOVER_OPEN_MS = 300;
const HOVER_CLOSE_MS = 200;

/**
 * Painel ancorado de conteúdo livre (um verbete de glossário com link, uma ficha): o PRÓPRIO host é o painel, aberto
 * como `popover="auto"` (top layer, light dismiss e Esc nativos, sem portal), e os filhos do usuário são o conteúdo.
 * O gatilho é o elemento de id `for`, que ganha `aria-expanded`/`aria-controls`/`aria-haspopup="dialog"`; o painel é
 * um `role="dialog"` não modal, nomeado por `label` (ou pelo gatilho). Ao abrir, o foco vai para o primeiro focável
 * do conteúdo (ou para o painel) e, ao fechar, volta ao gatilho. `trigger="hover"` abre também com o ponteiro.
 * Diferente do ark-tooltip, o conteúdo recebe foco; diferente do ark-menu, não é uma lista de itens. `ark-close` sai
 * quando o fechamento começa, e `ark-after-close`, quando a animação de saída acaba.
 */
export class ArkPopover extends HTMLElementBase {
  static readonly tagName = "ark-popover";

  private ownClasses: string[] = [];
  private syncingClass = false;
  /** Para de esperar o gatilho de `for`, que pode montar depois ou ser refeito pelo app. */
  private unwatchTrigger: (() => void) | null = null;
  /** Gatilho com o `aria-*` e os listeners do componente. */
  private triggerEl: HTMLElement | null = null;
  /** Estado real do popover; `open` é refletido a partir dele. */
  private isOpen = false;
  private syncingOpen = false;
  private connectedOnce = false;
  private disposePosition: (() => void) | null = null;
  /** Com o painel aberto, o pointerdown no gatilho já fecha por light dismiss; o click que segue não reabre. */
  private suppressTriggerClick = false;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;
  /** Aberto pelo ponteiro (modo hover): o foco fica onde estava, e fechar não o leva ao gatilho. */
  private hoverOpened = false;
  private readonly ownAttrs = new WrittenAttrs(this);
  private readonly afterClose = new AfterClose(this);

  static get observedAttributes(): string[] {
    // aria-label observado: um framework que o grava ou tira depois (o [attr.aria-label] do Angular) refaz o nome.
    return ["for", "open", "side", "trigger", "label", "theme", "aria-label", "class", "testid"];
  }

  constructor() {
    super();
    this.addEventListener("beforetoggle", this.handleBeforeToggle);
    this.addEventListener("toggle", this.handleToggle);
    this.addEventListener("pointerenter", this.handlePanelEnter);
    this.addEventListener("pointerleave", this.handlePointerLeave);
    this.addEventListener("keydown", this.handleKeydown);
  }

  connectedCallback(): void {
    upgradeProperties(this);
    if (!this.id) this.id = `ark-popover-${++popoverSeq}`;
    this.connectedOnce = true;
    this.updateAppearance();
    this.resolveTrigger();
    if (this.hasAttribute("open")) this.show();
  }

  disconnectedCallback(): void {
    const wasOpen = this.isOpen;
    this.isOpen = false;
    this.unwatchTrigger?.();
    this.unwatchTrigger = null;
    this.wireTrigger(null);
    this.clearHoverTimer();
    // Fora do DOM o navegador já escondeu o popover, sem eventos.
    this.disposePosition?.();
    this.disposePosition = null;
    this.connectedOnce = false;
    this.afterClose.cancel();
    if (!wasOpen) return;
    // Quem só mudou de lugar já voltou no microtask, e segue aberto. Quem saiu da página (a tela que um roteador guarda)
    // fecha: com o `open` nele, reabriria sozinho na volta e tomaria o foco.
    queueMicrotask(() => {
      if (this.isConnected) return;
      this.hoverOpened = false;
      this.removeAttribute("open");
      this.dispatchEvent(new CustomEvent("ark-close", { bubbles: true, composed: true }));
    });
  }

  attributeChangedCallback(name: string): void {
    if (name === "class") {
      if (!this.syncingClass) this.applyOwnClasses(this.ownClasses);
      return;
    }
    if (this.ownAttrs.isOwnChange(name)) return;
    if (!this.isConnected) return;
    if (name === "for") {
      this.resolveTrigger();
      return;
    }
    if (name === "open") {
      // Antes do connectedCallback (upgrade de uma tag já no DOM), quem abre é ele.
      if (this.syncingOpen || !this.connectedOnce) return;
      if (this.hasAttribute("open")) {
        this.show();
      } else {
        this.hide();
      }
      return;
    }
    this.updateAppearance();
    if (name === "side" && this.isOpen) this.place();
  }

  /** Aberto (atributo `open`, refletido do estado do popover). */
  get open(): boolean {
    return this.isOpen;
  }

  set open(value: boolean | string | null | undefined) {
    const next = coerceBooleanAttr(value);
    if (!this.isConnected || !this.connectedOnce) {
      this.toggleAttribute("open", next);
      return;
    }
    if (next) {
      this.show();
    } else {
      this.hide();
    }
  }

  /** Lado preferido em relação ao gatilho; troca para o oposto quando não cabe. Padrão: "bottom". */
  get side(): ArkPopoverSide {
    const side = (this.getAttribute("side") || "").toLowerCase();
    return side === "top" || side === "left" || side === "right" ? side : "bottom";
  }

  set side(value: string | null | undefined) {
    if (value) this.setAttribute("side", value);
    else this.removeAttribute("side");
  }

  /** Como abre: `click` (padrão) ou `hover` (também com o ponteiro, além do clique). */
  get trigger(): ArkPopoverTrigger {
    return (this.getAttribute("trigger") || "").toLowerCase() === "hover" ? "hover" : "click";
  }

  set trigger(value: string | null | undefined) {
    if (value) this.setAttribute("trigger", value);
    else this.removeAttribute("trigger");
  }

  /** Abre ancorado ao gatilho. */
  show(): void {
    if (!this.isConnected || (this.isOpen && isPopoverOpen(this))) return;
    // O navegador fecha o painel no clique fora e só avisa (`toggle`) depois do `click`: quem pede para abrir nesse meio
    // tempo, de outro botão, o quer aberto ali. Para o app ele não fechou: nem `ark-close` nem outro `ark-open`.
    const dismissed = this.isOpen;
    try {
      this.showPopover?.();
    } catch {
      return;
    }
    this.syncOpenState(true);
    if (!dismissed) return;
    this.hoverOpened = false;
    this.place();
    this.enter();
  }

  /** Fecha. */
  hide(): void {
    if (!this.isOpen && !isPopoverOpen(this)) return;
    try {
      this.hidePopover();
    } catch {
      // Já escondido: o toggle não vem, e o estado se acerta aqui.
    }
    this.syncOpenState(false);
  }

  /** Abre ou fecha. */
  toggle(): void {
    if (this.isOpen) this.hide();
    else this.show();
  }

  /** Único ponto que muda o estado: chamado por show/hide e pelo `toggle` (light dismiss, Esc). */
  private syncOpenState(open: boolean): void {
    // Aberto e fechado pelo navegador antes de avisar, o painel já foi posicionado sem nunca contar como aberto.
    if (!open) {
      this.disposePosition?.();
      this.disposePosition = null;
    }
    if (open === this.isOpen) return;
    this.isOpen = open;
    this.syncingOpen = true;
    this.toggleAttribute("open", open);
    this.syncingOpen = false;
    this.triggerEl?.setAttribute("aria-expanded", open ? "true" : "false");
    this.afterClose.cancel();

    if (open) {
      noteReturn(this, this.triggerEl);
      this.place();
      this.dispatchEvent(new CustomEvent("ark-open", { bubbles: true, composed: true }));
      this.enter();
      return;
    }

    // Foco de volta ao gatilho quando estava no painel (ou em lugar nenhum, depois de uma abertura que o moveu), como o
    // Esc nativo faria num menu. Um painel aberto pelo ponteiro e fechado sem que a pessoa entrasse nele deixa o foco.
    const active = document.activeElement;
    const inside = active !== null && this.contains(active);
    const lost = (!active || active === document.body) && !this.hoverOpened;
    if ((inside || lost) && this.triggerEl?.isConnected) {
      this.triggerEl.focus({ preventScroll: true });
    }
    this.hoverOpened = false;
    // Antes do evento: o app que reabre o painel ao ouvi-lo cancela o aviso do fim da saída.
    this.afterClose.wait();
    this.dispatchEvent(new CustomEvent("ark-close", { bubbles: true, composed: true }));
  }

  /**
   * Leva o foco para o conteúdo depois que o navegador termina de abrir (o clique no gatilho ainda está em curso). Aberto
   * pelo ponteiro, não: passar o mouse sobre um termo não pode tirar o foco de quem está digitando em outro lugar.
   */
  private enter(): void {
    // O que o app focou no `ark-open`: ao terminar a atualização que abriu o painel pela prop, o React devolve o foco a
    // quem o tinha, e a escolha se perderia.
    const chosen = document.activeElement;
    queueMicrotask(() => {
      if (isPopoverOpen(this) && !this.hoverOpened) this.focusInside(chosen);
    });
  }

  /** O foco fica onde o app o pôs dentro do painel; senão vai para o primeiro focável ou, sem nenhum, para o painel. */
  private focusInside(chosen: Element | null = null): void {
    const inside = (el: Element | null): el is HTMLElement =>
      el instanceof HTMLElement && el !== this && this.contains(el);
    if (inside(document.activeElement)) return;
    // O `:disabled` tira os controles de um <fieldset disabled>, que a lista do core ainda traz.
    const target = inside(chosen) ? chosen : focusableElements(this).find((el) => !el.matches(":disabled"));
    (target ?? this).focus({ preventScroll: true });
  }

  // Esc fecha e é consumido: o navegador já fecha um popover auto, mas o evento ainda subiria até um dialog em volta,
  // que fecharia junto (e um Esc sem foco no painel não chega aqui, fica com o light dismiss nativo).
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || isComposingKey(event) || !this.isOpen) return;
    event.preventDefault();
    event.stopPropagation();
    this.hide();
  };

  // Posiciona antes da primeira pintura também quando quem abre é o navegador, e não show(). Com showPopover() o popover
  // já está visível no microtask seguinte ao beforetoggle; com um botão popovertarget o microtask roda antes de o
  // navegador o mostrar, e o quadro seguinte é o primeiro a encontrá-lo.
  private readonly handleBeforeToggle = (event: Event): void => {
    if ((event as ToggleEvent).newState !== "open") return;
    queueMicrotask(() => {
      if (isPopoverOpen(this)) {
        this.place();
        return;
      }
      requestAnimationFrame(() => {
        if (isPopoverOpen(this)) this.place();
      });
    });
  };

  // O aviso de que abriu pode chegar depois de o painel sair da página, onde ele já não está aberto.
  private readonly handleToggle = (event: Event): void => {
    this.syncOpenState((event as ToggleEvent).newState === "open" && isPopoverOpen(this));
  };

  private place(): void {
    this.disposePosition?.();
    this.disposePosition = null;
    if (!this.triggerEl) return;
    this.disposePosition = positionAnchored(this, this.triggerEl, { side: this.side, align: "start", offset: 6 });
  }

  // --- Gatilho ---

  private resolveTrigger(): void {
    const id = this.getAttribute("for");
    const found = id ? forTarget(this, id) : null;
    this.wireTrigger(found instanceof HTMLElement ? found : null);

    // O gatilho pode montar depois do painel (frameworks), e o wrapper do Angular entra na página antes do `ark-*` dele.
    // E o app pode refazê-lo, com o mesmo id, a cada vez que redesenha a tela: enquanto houver `for`, segue conferindo.
    if (id) {
      this.unwatchTrigger ??= watchForTarget(this, this.checkTrigger);
    } else {
      this.unwatchTrigger?.();
      this.unwatchTrigger = null;
    }
  }

  private readonly checkTrigger = (): void => {
    if (!isForTarget(this.triggerEl, this.getAttribute("for"))) this.resolveTrigger();
  };

  private wireTrigger(next: HTMLElement | null): void {
    const current = this.triggerEl;
    if (next === current) return;

    if (current) {
      current.removeEventListener("click", this.handleTriggerClick);
      current.removeEventListener("pointerdown", this.handleTriggerPointerdown);
      current.removeEventListener("pointerenter", this.handleTriggerEnter);
      current.removeEventListener("pointerleave", this.handlePointerLeave);
      current.removeAttribute("aria-haspopup");
      current.removeAttribute("aria-expanded");
      current.removeAttribute("aria-controls");
      if (this.getAttribute("aria-labelledby") === current.id) this.removeAttribute("aria-labelledby");
    }

    this.triggerEl = next;
    // Aberto, o painel segue ao lado do gatilho novo; sem nenhum, fica onde estava.
    if (this.isOpen) this.place();
    if (!next) return;

    // Exceção ARIA das regras transversais: só aria-* (e um id quando faltar) no gatilho do usuário.
    if (!next.id) next.id = `ark-popover-${++popoverSeq}-trigger`;
    next.setAttribute("aria-haspopup", "dialog");
    next.setAttribute("aria-expanded", this.isOpen ? "true" : "false");
    next.setAttribute("aria-controls", this.id);
    this.syncName();
    if (this.isOpen) noteReturn(this, next);
    next.addEventListener("click", this.handleTriggerClick);
    next.addEventListener("pointerdown", this.handleTriggerPointerdown);
    next.addEventListener("pointerenter", this.handleTriggerEnter);
    next.addEventListener("pointerleave", this.handlePointerLeave);
  }

  private readonly handleTriggerPointerdown = (): void => {
    this.suppressTriggerClick = this.isOpen;
  };

  private readonly handleTriggerClick = (): void => {
    this.clearHoverTimer();
    // Um clique num painel aberto pelo ponteiro o torna um painel aberto de propósito: o foco entra nele. O clique do
    // mouse já fez o navegador fechá-lo, por ser fora dele, e show() o reabre.
    if (this.isOpen && this.hoverOpened) {
      this.hoverOpened = false;
      this.suppressTriggerClick = false;
      this.show();
      this.focusInside();
      return;
    }
    const suppress = this.suppressTriggerClick;
    this.suppressTriggerClick = false;
    if (this.isOpen) {
      this.hide();
      return;
    }
    if (suppress) return;
    this.show();
  };

  // --- Modo hover ---

  private clearHoverTimer(): void {
    if (this.hoverTimer !== null) clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
  }

  private readonly handleTriggerEnter = (event: PointerEvent): void => {
    if (this.trigger !== "hover" || event.pointerType === "touch") return;
    this.clearHoverTimer();
    if (this.isOpen) return;
    this.hoverTimer = setTimeout(() => {
      this.hoverTimer = null;
      this.hoverOpened = true;
      this.show();
      if (!this.isOpen) this.hoverOpened = false;
    }, HOVER_OPEN_MS);
  };

  private readonly handlePanelEnter = (): void => {
    if (this.trigger === "hover") this.clearHoverTimer();
  };

  // Sair do gatilho ou do painel fecha depois de uma pausa, cancelada se o ponteiro entra no outro.
  private readonly handlePointerLeave = (event: PointerEvent): void => {
    if (this.trigger !== "hover" || event.pointerType === "touch") return;
    this.clearHoverTimer();
    if (!this.isOpen) return;
    this.hoverTimer = setTimeout(() => {
      this.hoverTimer = null;
      // Com o foco dentro do painel (a pessoa tabulou para o link), o hover não fecha.
      if (!this.contains(document.activeElement) || document.activeElement === this) this.hide();
    }, HOVER_CLOSE_MS);
  };

  // --- Aparência ---

  // Nome: `label`, senão o que o app deu (aria-label ou aria-labelledby), senão o gatilho.
  private syncName(): void {
    this.ownAttrs.set("aria-label", this.getAttribute("label") || null);
    nameByTrigger(this, this.triggerEl);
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
    if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
    if (this.getAttribute("role") !== "dialog") this.setAttribute("role", "dialog");
    // Focável por script, para receber o foco quando o conteúdo não tem nada focável.
    if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "-1");
    this.syncName();

    // Redefine o que o UA dá a [popover]; left/top vêm do posicionamento e o display, com as transições, do
    // components.css.
    this.applyOwnClasses(
      "ark:fixed ark:inset-auto ark:m-0 ark:w-max ark:max-w-[min(20rem,calc(100vw-1rem))] ark:max-h-[calc(100dvh-1rem)] ark:overflow-y-auto ark:overscroll-contain ark:rounded-lg ark:border ark:border-border ark:bg-surface ark:p-3 ark:text-start ark:text-sm ark:break-words ark:text-fg ark:shadow-lg ark:outline-none ark:focus-visible:ring-2 ark:focus-visible:ring-ring".split(
        " "
      )
    );
    applyTestHooks(this, "popover", this);
  }
}

export default ArkPopover;
