import { type ArkAnchorSide, isPopoverOpen, openPopover, positionAnchored } from "@tooark/core";
import { applyTestHooks } from "./test-hooks";

// O nome do item ao lado do ícone, com o ark-nav recolhido em ícones (`rail-labels`). O `title` do item só aparece com
// o ponteiro parado sobre ele: quem anda pelo teclado via uma coluna de ícones sem nome. O balão vai para o top layer,
// porque a barra recorta o que passa da largura dela, e fica fora da árvore de acessibilidade: o nome do link já é
// esse.

/** Balão com o nome do controle em foco, no lugar do rótulo que o trilho esconde. */
export class RailLabel {
  private node: HTMLSpanElement | null = null;
  /** Para de acompanhar o item; existe só com o balão aberto. */
  private release: (() => void) | null = null;

  constructor(
    private readonly host: HTMLElement,
    private readonly component: string
  ) {}

  /** O nó próprio, criado no primeiro uso, para o OwnNodes do host devolvê-lo. */
  get own(): HTMLElement | null {
    return this.node;
  }

  /** Mostra `text` ao lado de `anchor`; de um item para outro, o balão só muda de lugar. */
  show(anchor: Element, text: string, side: ArkAnchorSide): void {
    if (!this.node) {
      const node = document.createElement("span");
      node.setAttribute("data-ark-chrome", "rail-label");
      node.setAttribute("popover", "manual");
      node.setAttribute("aria-hidden", "true");
      this.host.appendChild(node);
      this.node = node;
    }
    applyTestHooks(this.host, this.component, this.node, "rail-label");
    this.node.textContent = text;
    if (!isPopoverOpen(this.node)) void openPopover(this.node, "fade", { duration: "quick" });
    this.release?.();
    this.release = positionAnchored(this.node, anchor, {
      side,
      align: "center",
      offset: 6,
      onAnchorHidden: () => this.hide()
    });
    document.addEventListener("keydown", this.handleKeydown, true);
  }

  /** Esconde na hora. */
  hide(): void {
    if (!this.release) return;
    this.release();
    this.release = null;
    document.removeEventListener("keydown", this.handleKeydown, true);
    if (this.node && isPopoverOpen(this.node)) this.node.hidePopover();
  }

  // O Esc dispensa o nome antes de chegar a quem mais escuta (a gaveta em volta da barra, por exemplo), como no
  // ark-tooltip.
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    this.hide();
  };
}
